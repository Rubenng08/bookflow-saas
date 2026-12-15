#!/usr/bin/env bash
# BookFlow end-to-end API smoke test (run against a seeded dev server).
# Usage: npm run smoke   (expects the dev server on http://localhost:3000)
set -euo pipefail

BASE="${BASE_URL:-http://localhost:3000}"
JAR_CLIENT="$(mktemp)"
JAR_ADMIN="$(mktemp)"
JAR_OTHER="$(mktemp)"
PASS=0
FAIL=0

# Find tomorrow's date (YYYY-MM-DD) and a far-enough weekday.
TOMORROW=$(date -d "+1 day" +%F 2>/dev/null || date -v+1d +%F)

check() { # name expected actual
  if [ "$2" = "$3" ]; then PASS=$((PASS+1)); echo "  ok    $1";
  else FAIL=$((FAIL+1)); echo "  FAIL  $1 (expected $2, got $3)"; fi
}

code() { # method url jar [data]
  local method="$1" url="$2" jar="$3" data="${4:-}"
  if [ -n "$data" ]; then
    curl -s -o /tmp/smoke-body.json -w "%{http_code}" -X "$method" "$BASE$url" \
      -H "Content-Type: application/json" -d "$data" -b "$jar" -c "$jar" --max-time 30
  else
    curl -s -o /tmp/smoke-body.json -w "%{http_code}" -X "$method" "$BASE$url" -b "$jar" -c "$jar" --max-time 30
  fi
}

j() { jq -r "$1" /tmp/smoke-body.json; }

echo "== 1. Health & public catalogue =="
check "GET /api/health"            "200" "$(code GET /api/health "$JAR_CLIENT")"
check "health db is up"            "up"  "$(j .db)"
check "GET /api/services"          "200" "$(code GET /api/services "$JAR_CLIENT")"
check "services seeded (>=6)"      "true" "$( [ "$(j '.services | length')" -ge 6 ] && echo true )"
check "GET /api/staff"             "200" "$(code GET /api/staff "$JAR_CLIENT")"

echo "== 2. Availability engine =="
SVC_ID=$(curl -s "$BASE/api/services" | jq -r '.services[] | select(.paymentPolicy=="DEPOSIT") | .id' | head -1)
SVC_NONE_ID=$(curl -s "$BASE/api/services" | jq -r '.services[] | select(.paymentPolicy=="NONE") | .id' | head -1)
check "GET /api/availability"      "200" "$(code GET "/api/availability?serviceId=$SVC_ID&date=$TOMORROW" "$JAR_CLIENT")"
SLOT=$(j '.slots[0].startsAt // empty')
check "slots exist for tomorrow"   "true" "$( [ -n "$SLOT" ] && echo true )"
check "slot carries staff list"    "true" "$( [ "$(j '.slots[0].staff | length')" -ge 1 ] && echo true )"

echo "== 3. Auth =="
EMAIL="smoke_$(date +%s)@test.local"
check "register new client"        "201" "$(code POST /api/auth/register "$JAR_CLIENT" "{\"name\":\"Smoke Tester\",\"email\":\"$EMAIL\",\"password\":\"Test#12345\"}")"
check "register duplicate email"   "409" "$(code POST /api/auth/register "$(mktemp)" "{\"name\":\"Dup\",\"email\":\"$EMAIL\",\"password\":\"Test#12345\"}")"
check "login bad password"         "401" "$(code POST /api/auth/login "$(mktemp)" '{"email":"laura@cliente.test","password":"wrong"}')"
check "login admin"                "200" "$(code POST /api/auth/login "$JAR_ADMIN" '{"email":"admin@vitalis.test","password":"Admin#2026"}')"
check "login client"               "200" "$(code POST /api/auth/login "$JAR_OTHER" '{"email":"laura@cliente.test","password":"Cliente#2026"}')"

echo "== 4. Booking creation & conflicts =="
check "create booking"             "201" "$(code POST /api/bookings "$JAR_CLIENT" "{\"serviceId\":\"$SVC_ID\",\"startsAt\":\"$SLOT\",\"notes\":\"smoke test\"}")"
BOOKING_ID=$(j .booking.id)
PAYMENT_ID=$(j .paymentId)
STAFF_ID=$(j .booking.staff.id)
# Same instant AND same professional -> guaranteed SLOT_UNAVAILABLE (409).
# (Without staffId the engine may seat the second client with a different free
# professional, which is correct behaviour for merged slots.)
check "same slot+staff again -> 409" "409" "$(code POST /api/bookings "$JAR_OTHER" "{\"serviceId\":\"$SVC_ID\",\"startsAt\":\"$SLOT\",\"staffId\":\"$STAFF_ID\"}")"
# concurrent double booking on a far free slot (true 409 race is covered by vitest)
AVAIL2=$(curl -s "$BASE/api/availability?serviceId=$SVC_NONE_ID&date=$(date -d '+3 days' +%F 2>/dev/null || date -v+3d +%F)")
SLOT2=$(echo "$AVAIL2" | jq -r '.slots[-1].startsAt // empty')
SLOT2_STAFF=$(echo "$AVAIL2" | jq -r '.slots[-1].staff[0].id // empty')
if [ -n "$SLOT2" ] && [ -n "$SLOT2_STAFF" ]; then
  cp "$JAR_CLIENT" /tmp/smoke-jar-a; cp "$JAR_OTHER" /tmp/smoke-jar-b
  curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/api/bookings" -H "Content-Type: application/json" \
    -d "{\"serviceId\":\"$SVC_NONE_ID\",\"startsAt\":\"$SLOT2\",\"staffId\":\"$SLOT2_STAFF\"}" -b /tmp/smoke-jar-a -c /tmp/smoke-jar-a --max-time 30 > /tmp/smoke-r1 &
  curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/api/bookings" -H "Content-Type: application/json" \
    -d "{\"serviceId\":\"$SVC_NONE_ID\",\"startsAt\":\"$SLOT2\",\"staffId\":\"$SLOT2_STAFF\"}" -b /tmp/smoke-jar-b -c /tmp/smoke-jar-b --max-time 30 > /tmp/smoke-r2 &
  wait
  R1=$(cat /tmp/smoke-r1); R2=$(cat /tmp/smoke-r2)
  check "concurrent: one 201 + one 409" "true" "$( if { [ "$R1" = "201" ] && [ "$R2" = "409" ]; } || { [ "$R1" = "409" ] && [ "$R2" = "201" ]; }; then echo true; fi )"
fi
check "booking in my list"         "200" "$(code GET "/api/bookings?scope=upcoming" "$JAR_CLIENT")"
check "booking visible to owner"   "200" "$(code GET "/api/bookings/$BOOKING_ID" "$JAR_CLIENT")"
OTHER_BOOKING=$(curl -s -b "$JAR_OTHER" "$BASE/api/bookings?scope=upcoming" | jq -r '.bookings[0].id // empty')
if [ -n "$OTHER_BOOKING" ] && [ "$OTHER_BOOKING" != "$BOOKING_ID" ]; then
  check "foreign booking -> 403"   "403" "$(code GET "/api/bookings/$OTHER_BOOKING" "$JAR_CLIENT")"
fi

echo "== 5. RBAC =="
check "client hits admin API -> 403" "403" "$(code GET /api/admin/metrics "$JAR_CLIENT")"
check "anonymous hits admin API -> 401" "401" "$(code GET /api/admin/metrics "$(mktemp)")"
check "admin metrics"              "200" "$(code GET /api/admin/metrics "$JAR_ADMIN")"
check "admin appointments"         "200" "$(code GET "/api/admin/appointments?from=$TOMORROW&to=$TOMORROW" "$JAR_ADMIN")"

echo "== 6. Payments (test mode) =="
check "initiate checkout"          "200" "$(code POST "/api/bookings/$BOOKING_ID/pay" "$JAR_CLIENT")"
check "checkout returns /pay URL" "true" "$( j .checkoutUrl | grep -q "^/pay/" && echo true )"
check "mock pay success"           "200" "$(code POST /api/payments/mock/complete "$JAR_CLIENT" "{\"paymentId\":\"$PAYMENT_ID\",\"outcome\":\"success\"}")"
check "webhook idempotency (retry)" "409" "$(code POST /api/payments/mock/complete "$JAR_CLIENT" "{\"paymentId\":\"$PAYMENT_ID\",\"outcome\":\"success\"}")"
GET_CODE=$(code GET "/api/bookings/$BOOKING_ID" "$JAR_CLIENT")
BOOKING_STATUS=$(j .booking.status)
check "booking still fetchable"     "200" "$GET_CODE"
check "booking auto-confirmed"     "CONFIRMED" "$BOOKING_STATUS"

echo "== 7. Webhook signature =="
BAD=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/api/payments/webhook" \
  -H "Content-Type: application/json" -H "x-bookflow-provider: TEST" -H "x-bookflow-signature: deadbeef" \
  -d '{"id":"evt_x1","type":"checkout.session.completed","data":{"object":{"metadata":{"paymentId":"none"}}}}')
check "webhook bad signature -> 401" "401" "$BAD"

echo "== 8. Notifications worker =="
check "run jobs as admin"          "200" "$(code POST /api/jobs/run "$JAR_ADMIN")"
check "jobs without auth -> 401"   "401" "$(code POST /api/jobs/run "$(mktemp)")"

echo "== 9. Cancel with notice rules =="
# Booking created on tomorrow's slot: cancelling should respect the 12h policy.
SLOT3=$(curl -s "$BASE/api/availability?serviceId=$SVC_NONE_ID&date=$(date -d '+8 days' +%F 2>/dev/null || date -v+8d +%F)" | jq -r '.slots[1].startsAt // .slots[0].startsAt // empty')
if [ -n "$SLOT3" ]; then
  code POST /api/bookings "$JAR_CLIENT" "{\"serviceId\":\"$SVC_NONE_ID\",\"startsAt\":\"$SLOT3\"}" > /dev/null
  BK=$(j .booking.id)
  check "cancel far booking"       "200" "$(code POST "/api/bookings/$BK/cancel" "$JAR_CLIENT" '{"reason":"smoke"}')"
  check "cancel again -> 409"      "409" "$(code POST "/api/bookings/$BK/cancel" "$JAR_CLIENT")"
fi

echo ""
echo "================================="
echo "SMOKE RESULT: $PASS passed, $FAIL failed"
[ "$FAIL" = "0" ] && exit 0 || exit 1

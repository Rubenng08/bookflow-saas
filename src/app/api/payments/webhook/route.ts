import { NextResponse } from "next/server";
import { badRequest, unauthorized } from "@/server/http/errors";
import { withApi, ok } from "@/server/http/api";
import { processProviderEvent, verifyWebhookSignature, type ProviderEvent } from "@/server/services/payment.service";

/**
 * POST /api/payments/webhook — signed payment events.
 *
 *  - STRIPE mode: Stripe calls this endpoint (stripe-signature header,
 *    HMAC-SHA256 over "timestamp.rawBody", 5-minute tolerance).
 *  - TEST mode: send header `x-bookflow-provider: TEST` and signature in
 *    `x-bookflow-signature` (hex HMAC-SHA256 of the raw body).
 *
 * Processing is idempotent: event ids are stored in the WebhookEvent table.
 */
export const POST = withApi(async (req) => {
  const rawBody = await req.text();
  const provider = req.headers.get("x-bookflow-provider") === "TEST" ? "TEST" : "STRIPE";

  if (!verifyWebhookSignature(provider, rawBody, req.headers)) {
    throw unauthorized("Firma de webhook no válida.");
  }

  let event: ProviderEvent;
  try {
    event = JSON.parse(rawBody);
  } catch {
    throw badRequest("INVALID_JSON", "El cuerpo del webhook no es un JSON válido.");
  }
  if (!event?.id || typeof event.type !== "string") {
    throw badRequest("INVALID_EVENT", "El evento no tiene id o type.");
  }

  const { duplicate, result } = await processProviderEvent(provider, event);
  return ok({ received: true, duplicate, result }, { status: duplicate ? 200 : 200 }) as NextResponse;
});

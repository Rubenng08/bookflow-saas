import { NextResponse } from "next/server";
import { withApi, ok } from "@/server/http/api";
import { endSession } from "@/server/auth/session";

/** POST /api/auth/logout */
export const POST = withApi(async () => {
  const res = ok({ success: true });
  await endSession(res as NextResponse);
  return res;
});

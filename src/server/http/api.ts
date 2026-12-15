/**
 * REST plumbing: JSON body parsing with zod + central error mapping.
 * Every route handler is wrapped with `withApi` so the client always receives
 * a consistent envelope: { error: { code, message, details? } }.
 */
import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { ZodError, type ZodType } from "zod";
import { ApiError } from "./errors";

export type RouteCtx = { params: Promise<Record<string, string>> };

export function ok<T>(data: T, init?: ResponseInit): NextResponse {
  return NextResponse.json(data, init);
}

export async function parseBody<T>(req: NextRequest, schema: ZodType<T>): Promise<T> {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    throw new ApiError(400, "INVALID_JSON", "El cuerpo de la petición no es un JSON válido.");
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    throw new ApiError(400, "VALIDATION_ERROR", "Datos inválidos.", zodIssues(parsed.error));
  }
  return parsed.data;
}

function zodIssues(error: ZodError): { path: string; message: string }[] {
  return error.issues.map((i) => ({ path: i.path.join("."), message: i.message }));
}

/** Wraps a route handler with central error -> HTTP status mapping. */
export function withApi<Ctx = unknown>(handler: (req: NextRequest, ctx: Ctx) => Promise<Response>) {
  return async (req: NextRequest, ctx: Ctx): Promise<Response> => {
    try {
      return await handler(req, ctx);
    } catch (err) {
      return toErrorResponse(err);
    }
  };
}

export function toErrorResponse(err: unknown): NextResponse {
  if (err instanceof ApiError) {
    return NextResponse.json({ error: { code: err.code, message: err.message, details: err.details } }, { status: err.status });
  }
  if (err instanceof ZodError) {
    return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Datos inválidos.", details: zodIssues(err) } }, { status: 400 });
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      return NextResponse.json({ error: { code: "CONFLICT", message: "Ya existe un registro con esos datos." } }, { status: 409 });
    }
    if (err.code === "P2025") {
      return NextResponse.json({ error: { code: "NOT_FOUND", message: "Recurso no encontrado." } }, { status: 404 });
    }
    if (err.code === "P2034") {
      return NextResponse.json({ error: { code: "WRITE_CONFLICT", message: "Conflicto de escritura, reintenta la operación." } }, { status: 409 });
    }
  }
  console.error("[api] unhandled error:", err);
  return NextResponse.json({ error: { code: "INTERNAL", message: "Error interno del servidor." } }, { status: 500 });
}

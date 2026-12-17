/** Typed HTTP error with machine-readable code. Central error envelope. */

export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const badRequest = (code: string, message: string, details?: unknown) => new ApiError(400, code, message, details);
export const unauthorized = (message = "Debes iniciar sesión.") => new ApiError(401, "UNAUTHORIZED", message);
export const forbidden = (message = "No tienes permisos para esta acción.") => new ApiError(403, "FORBIDDEN", message);
export const notFound = (message = "Recurso no encontrado.") => new ApiError(404, "NOT_FOUND", message);
export const conflict = (code: string, message: string, details?: unknown) => new ApiError(409, code, message, details);
export const tooMany = (message = "Demasiadas peticiones. Inténtalo de nuevo en unos minutos.") => new ApiError(429, "RATE_LIMITED", message);

import { ZodError } from "zod";
import { log } from "../log";
import { fail } from "./response";

const statuses = {
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  VALIDATION: 422,
  RATE_LIMITED: 429,
  UNAVAILABLE: 503,
} as const;

export class HttpError extends Error {
  constructor(
    readonly code: keyof typeof statuses,
    message: string,
    readonly retryAfter?: number,
  ) {
    super(message);
  }
}

export function handle<Args extends unknown[]>(run: (request: Request, ...args: Args) => Promise<Response>) {
  return async (request: Request, ...args: Args) => {
    const suppliedId = request.headers.get("x-correlation-id");
    const correlationId = suppliedId && /^[a-zA-Z0-9._-]{1,128}$/.test(suppliedId)
      ? suppliedId
      : crypto.randomUUID();
    let response: Response;
    try {
      response = await run(request, ...args);
    } catch (error) {
      if (error instanceof ZodError) {
        response = fail(422, "VALIDATION", "Invalid input.", error.issues);
      } else if (error instanceof HttpError) {
        response = fail(statuses[error.code], error.code, error.message);
        if (error.retryAfter !== undefined) response.headers.set("Retry-After", String(error.retryAfter));
      } else {
        log.error("API request failed", { correlationId, error });
        response = fail(500, "INTERNAL", "Internal server error.");
      }
    }
    response.headers.set("x-correlation-id", correlationId);
    log.info("API request completed", { correlationId, method: request.method, status: response.status });
    return response;
  };
}

export async function readJson(request: Request) {
  try {
    return await request.json() as unknown;
  } catch {
    throw new HttpError("VALIDATION", "Invalid JSON body.");
  }
}

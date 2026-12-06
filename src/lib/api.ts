import { NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";
import { getSessionUser, type SessionUser } from "./auth";

// Error type that carries an HTTP status code. THROWN ANYWHERE INSIDE A HANDLER// 
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}


 //Wraps a route handler so every error becomes a clean JSON response
  
 
export function handler<C>(fn: (req: Request, ctx: C) => Promise<Response>) {
  return async (req: Request, ctx: C) => {
    try {
      return await fn(req, ctx);
    } catch (err) {
      if (err instanceof ApiError) {
        return json({ error: err.message, ...(err.details ? { details: err.details } : {}) }, err.status);
      }
      if (err instanceof ZodError) {
        return json(
          {
            error: "Validation failed",
            details: err.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
          },
          400,
        );
      }
      const pgCode = (err as { code?: string })?.code;
      if(pgCode === "23505") return json({ error: "This record already exists" }, 409);
      if(pgCode === "23P01" ) return json({ error: "This time slot is already booked" }, 409);
      if (pgCode === "23503") return json({ error: "This record is linked to other data and cannot be removed" }, 409);
      if (pgCode === "23514") return json({ error: "A value is outside the allowed range" }, 400);
      console.error(err);
      return json({ error: "Internal server error" }, 500);
    }
  };
}

// Parses and validates a JSON body with a zod schema. //
export async function parseBody<T>(req: Request, schema: ZodType<T>): Promise<T> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new ApiError(400, "Request body must be valid JSON");
  }
  return schema.parse(body);
}

//For PUT/PATCH- validates only the fields the client actually sent,
 
export async function parsePartialBody<T extends Record<string, unknown>>(req: Request, schema: ZodType<T>): Promise<Partial<T>> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new ApiError(400, "Request body must be valid JSON");
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new ApiError(400, "Request body must be a JSON object");
  const sent = Object.keys(body);
  if (sent.length === 0) throw new ApiError(400, "Nothing to update");
  const parsed = schema.parse(body) as Record<string, unknown>;
  return Object.fromEntries(Object.entries(parsed).filter(([k]) => sent.includes(k))) as Partial<T>;
}

// Validates a numeric route id like /api/services/12 //
export function parseId(raw: string): number {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) throw new ApiError(400, "Invalid id");
  return id;
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) throw new ApiError(401, "Please log in to continue");
  return user;
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== "ADMIN") throw new ApiError(403, "Admin access only");
  return user;
}

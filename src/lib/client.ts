// SMall fetch wrapper for the browser- returns data ORR throws an Error with the API's message.

export type FieldErrors = Record<string, string>;

export class RequestError extends Error {
  constructor(
    message: string,
    public status: number,
    public fields: FieldErrors = {},
  ) {
    super(message);
  }
}

export async function api<T = unknown>(url: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const res = await fetch(url, {
    method: options.method ?? "GET",
    headers: options.body ? { "Content-Type": "application/json" } : undefined,
    body: options.body ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const fields: FieldErrors = {};
    for (const d of (data.details ?? []) as { field: string; message: string }[]) {
      if (d.field && !fields[d.field]) fields[d.field] = d.message;
    }
    throw new RequestError(data.error ?? "Something went wrong", res.status, fields);
  }
  return data as T;
}

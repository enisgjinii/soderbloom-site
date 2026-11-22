import "server-only";

/**
 * Lead delivery. Nothing is ever claimed as delivered unless a real endpoint accepted it.
 *
 *   LEAD_WEBHOOK_URL   (server env) — an HTTPS endpoint you control (Zapier, Make, a CRM, a serverless fn…).
 *                      Receives JSON: { kind, receivedAt, reference, contact, message, quote? }.
 *
 * Without it the API runs in DEMO mode: the request is validated, priced server-side, and acknowledged as
 * "not delivered". Demo submissions are never forwarded to Soderbloom's.
 */
export type DeliveryStatus = "delivered" | "demo" | "failed";

export async function deliver(payload: Record<string, unknown>): Promise<DeliveryStatus> {
  const url = process.env.LEAD_WEBHOOK_URL;
  if (!url) return "demo";
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    });
    return res.ok ? "delivered" : "failed";
  } catch {
    return "failed";
  }
}

/** Best-effort in-memory limiter (per server instance). Replace with a shared store in production. */
const hits = new Map<string, number[]>();
export function rateLimited(key: string, max = Number(process.env.RATE_LIMIT_MAX ?? 8), windowMs = 10 * 60_000): boolean {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) hits.clear();
  return list.length > max;
}

export function clientKey(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

export function refFor(prefix: string): string {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 1296).toString(36).toUpperCase().padStart(2, "0")}`;
}

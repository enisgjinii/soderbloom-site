import { NextResponse } from "next/server";
import { quoteSchema, type ApiResult } from "@/lib/forms";
import { clientKey, deliver, rateLimited, refFor } from "@/lib/delivery";
import { decodeConfig, configReference } from "@/lib/dock/serialize";
import { priceConfig } from "@/lib/dock/pricing";

/**
 * The client only sends a configuration *code* + contact details. We decode and re-validate the layout
 * and re-price it here from the central catalog: any total computed in the browser is ignored.
 */
export async function POST(req: Request) {
  if (rateLimited(clientKey(req))) {
    return NextResponse.json<ApiResult>({ status: "rate-limited", message: "Too many requests. Please wait a few minutes and try again." }, { status: 429 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json<ApiResult>({ status: "invalid", message: "That request couldn't be read." }, { status: 400 });
  }
  const parsed = quoteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json<ApiResult>({ status: "invalid", message: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]> }, { status: 422 });
  }
  const { code, website: _hp, ...contact } = parsed.data;
  void _hp;
  const decoded = decodeConfig(code);
  if (!decoded.ok) {
    return NextResponse.json<ApiResult>({ status: "invalid", message: decoded.error }, { status: 422 });
  }
  const quote = priceConfig(decoded.config);
  if (!quote.valid) {
    return NextResponse.json<ApiResult>({ status: "invalid", message: "That layout isn't valid." }, { status: 422 });
  }
  const reference = refFor("QR");
  const summary = { subtotal: quote.subtotal, pendingCount: quote.pendingCount, lineCount: quote.lines.length };
  const status = await deliver({
    kind: "dock-quote",
    receivedAt: new Date().toISOString(),
    reference,
    configReference: configReference(decoded.config),
    configCode: code,
    contact: { ...contact, message: undefined },
    message: contact.message,
    quote: { priceBook: quote.priceBookVersion, series: quote.seriesName, currency: quote.currency, lines: quote.lines, subtotalCents: quote.subtotal, pendingCount: quote.pendingCount },
  });
  if (status === "failed") {
    return NextResponse.json<ApiResult>({ status, reference, message: "We couldn't deliver your request right now. Please call (218) 644-3392 or email sales@soderbloom.com.", quote: summary }, { status: 502 });
  }
  return NextResponse.json<ApiResult>({
    status,
    reference,
    quote: summary,
    message: status === "delivered" ? "Your quote request was delivered." : "Demo mode: your request was validated and re-priced on the server, but NOT sent to anyone.",
  });
}

import { NextResponse } from "next/server";
import { contactSchema, type ApiResult } from "@/lib/forms";
import { clientKey, deliver, rateLimited, refFor } from "@/lib/delivery";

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
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json<ApiResult>({ status: "invalid", message: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]> }, { status: 422 });
  }
  const { website: _hp, ...contact } = parsed.data;
  void _hp;
  const reference = refFor("MSG");
  const status = await deliver({ kind: "contact", receivedAt: new Date().toISOString(), reference, contact: { ...contact, message: undefined }, message: contact.message });
  if (status === "failed") {
    return NextResponse.json<ApiResult>({ status, reference, message: "We couldn't deliver your message right now. Please call (218) 644-3392 or email sales@soderbloom.com." }, { status: 502 });
  }
  return NextResponse.json<ApiResult>({
    status,
    reference,
    message: status === "delivered" ? "Your message was delivered." : "Demo mode: your message was validated but NOT sent to anyone.",
  });
}

import { NextResponse } from "next/server";
import { activateMembership, verifyWebhookSignature } from "@/lib/razorpay";

/** Razorpay webhook: activates membership even if the student closes the page. */
export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("x-razorpay-signature") || "";
  if (!verifyWebhookSignature(body, signature))
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  const event = JSON.parse(body);
  if (event.event === "payment.captured") {
    const payment = event.payload?.payment?.entity;
    const userId = payment?.notes?.user_id;
    if (userId && payment?.id) await activateMembership(userId, payment.id);
  }
  return NextResponse.json({ ok: true });
}

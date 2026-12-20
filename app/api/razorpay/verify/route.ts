import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { activateMembership, verifyPaymentSignature } from "@/lib/razorpay";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await req
    .json()
    .catch(() => ({}));
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature)
    return NextResponse.json({ error: "Missing payment details." }, { status: 400 });
  if (!verifyPaymentSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature))
    return NextResponse.json({ error: "Payment verification failed." }, { status: 400 });
  await activateMembership(user.id, razorpay_payment_id);
  return NextResponse.json({ ok: true });
}

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createRazorpayOrder, razorpayConfigured, razorpayKeyId } from "@/lib/razorpay";
import { MEMBERSHIP_PRICE_INR } from "@/lib/lessons";

export async function POST() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  if (!razorpayConfigured)
    return NextResponse.json({ error: "Online payment is not configured yet." }, { status: 503 });
  try {
    const order = await createRazorpayOrder(user.id);
    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: razorpayKeyId,
      price: MEMBERSHIP_PRICE_INR,
      email: user.email ?? "",
    });
  } catch (e) {
    console.error("razorpay order error", e);
    return NextResponse.json({ error: "Could not start payment. Please try again." }, { status: 500 });
  }
}

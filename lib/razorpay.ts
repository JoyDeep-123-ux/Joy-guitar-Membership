import crypto from "crypto";
import { createAdminClient } from "@/lib/supabase/server";
import { addOneCalendarMonth } from "@/lib/membership";
import { MEMBERSHIP_PRICE_INR } from "@/lib/lessons";

export const razorpayKeyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "";
const razorpaySecret = process.env.RAZORPAY_KEY_SECRET || "";
export const razorpayConfigured = Boolean(razorpayKeyId && razorpaySecret);

export async function createRazorpayOrder(userId: string) {
  const auth = Buffer.from(`${razorpayKeyId}:${razorpaySecret}`).toString("base64");
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      amount: MEMBERSHIP_PRICE_INR * 100,
      currency: "INR",
      receipt: `membership_${userId.slice(0, 8)}_${Date.now()}`,
      notes: { user_id: userId, purpose: "Joy's Guitar Lessons membership - 1 month" },
    }),
  });
  if (!res.ok) throw new Error(`Razorpay order failed: ${res.status}`);
  return res.json() as Promise<{ id: string; amount: number; currency: string }>;
}

export function verifyPaymentSignature(orderId: string, paymentId: string, signature: string) {
  const expected = crypto
    .createHmac("sha256", razorpaySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

export function verifyWebhookSignature(body: string, signature: string) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET || "";
  if (!secret) return false;
  const expected = crypto.createHmac("sha256", secret).update(body).digest("hex");
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

/** Activate/extend membership for one month after a verified Razorpay payment. */
export async function activateMembership(userId: string, paymentId: string) {
  const admin = createAdminClient();
  if (!admin) throw new Error("Supabase admin not configured");

  // Idempotency: skip if this payment was already processed.
  const { data: existing } = await admin
    .from("payment_requests")
    .select("id")
    .eq("utr", paymentId)
    .eq("status", "approved")
    .maybeSingle();
  if (existing) return;

  const { data: current } = await admin
    .from("memberships")
    .select("expires_at,status")
    .eq("user_id", userId)
    .maybeSingle();
  const now = new Date();
  const base =
    current?.status === "active" && current.expires_at && new Date(current.expires_at) > now
      ? new Date(current.expires_at)
      : now;
  const expires = addOneCalendarMonth(base);

  await admin.from("memberships").upsert(
    {
      user_id: userId,
      status: "active",
      starts_at: now.toISOString(),
      expires_at: expires.toISOString(),
      updated_at: now.toISOString(),
    },
    { onConflict: "user_id" },
  );
  await admin.from("payment_requests").insert({
    user_id: userId,
    amount_paise: MEMBERSHIP_PRICE_INR * 100,
    utr: paymentId,
    note: "Razorpay automatic payment",
    status: "approved",
    reviewed_at: now.toISOString(),
  });
}

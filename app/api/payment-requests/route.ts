import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";

const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);

/** Creates a pending membership request. Auth + validation enforced server-side. */
export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

  const admin = createAdminClient();
  if (!admin) return NextResponse.json({ error: "Payments are not configured yet." }, { status: 503 });

  const form = await request.formData();
  const sessionId = String(form.get("sessionId") || "");
  if (!sessionId) {
    return NextResponse.json({ error: "Start a fresh 5-minute payment session first." }, { status: 400 });
  }
  const { data: session } = await admin
    .from("payment_sessions")
    .select("id,user_id,started_at,expires_at,status")
    .eq("id", sessionId)
    .maybeSingle();
  if (!session || session.user_id !== user.id) {
    return NextResponse.json({ error: "Payment session not found. Start again." }, { status: 400 });
  }
  const submittedAt = new Date();
  const withinWindow = submittedAt.getTime() <= new Date(session.expires_at).getTime();
  if (!withinWindow) {
    await admin.from("payment_sessions").update({ status: "expired" }).eq("id", sessionId);
    return NextResponse.json(
      { error: "Your 5-minute QR time ended. Start a fresh payment session, or message Joy on WhatsApp if you already paid." },
      { status: 410 },
    );
  }
  const utr = String(form.get("utr") || "").trim().slice(0, 40);
  const note = String(form.get("note") || "").trim().slice(0, 300);
  const proof = form.get("proof");

  if (utr && !/^[A-Za-z0-9-]+$/.test(utr)) {
    return NextResponse.json({ error: "Transaction ID looks invalid." }, { status: 400 });
  }

  let proofPath: string | null = null;
  if (proof instanceof File && proof.size > 0) {
    if (!ALLOWED_TYPES.has(proof.type)) {
      return NextResponse.json({ error: "Screenshot must be PNG, JPG or WebP." }, { status: 400 });
    }
    if (proof.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "Screenshot must be under 5 MB." }, { status: 400 });
    }
    const ext = proof.type === "image/png" ? "png" : proof.type === "image/webp" ? "webp" : "jpg";
    proofPath = `${user.id}/${Date.now()}.${ext}`;
    const { error } = await admin.storage
      .from("payment-proofs")
      .upload(proofPath, proof, { contentType: proof.type, upsert: false });
    if (error) return NextResponse.json({ error: "Screenshot upload failed." }, { status: 500 });
  }

  if (!proofPath && !utr) {
    return NextResponse.json(
      { error: "Upload a screenshot or enter the UPI transaction ID." },
      { status: 400 },
    );
  }

  // Avoid duplicate pending requests piling up from double-taps.
  const { data: existing } = await admin
    .from("payment_requests")
    .select("id")
    .eq("user_id", user.id)
    .eq("status", "pending")
    .maybeSingle();
  if (existing) {
    return NextResponse.json(
      { error: "You already have a payment waiting for Joy's approval." },
      { status: 409 },
    );
  }

  const { error } = await admin.from("payment_requests").insert({
    user_id: user.id,
    amount_paise: 20000,
    utr: utr || null,
    proof_path: proofPath,
    note: note || null,
    status: "pending",
    session_id: sessionId,
    submitted_at: submittedAt.toISOString(),
    submitted_within_window: withinWindow,
  });
  if (error) return NextResponse.json({ error: "Could not save your request." }, { status: 500 });
  await admin.from("payment_sessions").update({ status: "submitted" }).eq("id", sessionId);

  return NextResponse.json({ ok: true });
}

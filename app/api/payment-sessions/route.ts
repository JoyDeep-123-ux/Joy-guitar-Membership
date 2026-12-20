import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";

export const QR_WINDOW_SECONDS = 5 * 60;

/** Starts a 5-minute QR payment session for the signed-in student. */
export async function POST() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  const admin = createAdminClient();
  if (!admin) return NextResponse.json({ error: "Payments are not configured yet." }, { status: 503 });

  const startedAt = new Date();
  const expiresAt = new Date(startedAt.getTime() + QR_WINDOW_SECONDS * 1000);
  const { data, error } = await admin
    .from("payment_sessions")
    .insert({
      user_id: user.id,
      started_at: startedAt.toISOString(),
      expires_at: expiresAt.toISOString(),
      status: "active",
    })
    .select("id,started_at,expires_at")
    .single();
  if (error) return NextResponse.json({ error: "Could not start payment session." }, { status: 500 });

  return NextResponse.json({
    session: { id: data.id, startedAt: data.started_at, expiresAt: data.expires_at },
  });
}

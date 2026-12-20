"use server";

import { revalidatePath } from "next/cache";
import { audit, requireAdmin } from "@/lib/auth";
import { addOneCalendarMonth } from "@/lib/membership";
import { createAdminClient } from "@/lib/supabase/server";

function adminOrThrow() {
  const admin = createAdminClient();
  if (!admin) throw new Error("Supabase service key is not configured.");
  return admin;
}

/** Approve a pending payment: membership runs one calendar month from now. */
export async function approveRequest(formData: FormData) {
  const { user } = await requireAdmin();
  const requestId = String(formData.get("requestId") || "");
  const admin = adminOrThrow();

  const { data: request } = await admin
    .from("payment_requests")
    .select("id,user_id,status")
    .eq("id", requestId)
    .maybeSingle();
  if (!request || request.status !== "pending") return;

  const now = new Date();
  const expires = addOneCalendarMonth(now);
  await admin.from("memberships").upsert(
    {
      user_id: request.user_id,
      status: "active",
      starts_at: now.toISOString(),
      expires_at: expires.toISOString(),
      approved_by: user.id,
      updated_at: now.toISOString(),
    },
    { onConflict: "user_id" },
  );
  await admin
    .from("payment_requests")
    .update({ status: "approved", reviewed_by: user.id, reviewed_at: now.toISOString() })
    .eq("id", requestId);
  await audit(user.id, "payment.approved", request.user_id, {
    requestId,
    expiresAt: expires.toISOString(),
  });
  revalidatePath("/admin");
}

export async function rejectRequest(formData: FormData) {
  const { user } = await requireAdmin();
  const requestId = String(formData.get("requestId") || "");
  const admin = adminOrThrow();
  const { data: request } = await admin
    .from("payment_requests")
    .select("id,user_id,status")
    .eq("id", requestId)
    .maybeSingle();
  if (!request || request.status !== "pending") return;
  await admin
    .from("payment_requests")
    .update({ status: "rejected", reviewed_by: user.id, reviewed_at: new Date().toISOString() })
    .eq("id", requestId);
  await audit(user.id, "payment.rejected", request.user_id, { requestId });
  revalidatePath("/admin");
}

/** Extend by one month from the later of now / current expiry. */
export async function extendMembership(formData: FormData) {
  const { user } = await requireAdmin();
  const targetUserId = String(formData.get("userId") || "");
  const admin = adminOrThrow();
  const { data: current } = await admin
    .from("memberships")
    .select("expires_at")
    .eq("user_id", targetUserId)
    .maybeSingle();
  const base =
    current?.expires_at && new Date(current.expires_at) > new Date()
      ? new Date(current.expires_at)
      : new Date();
  const expires = addOneCalendarMonth(base);
  await admin.from("memberships").upsert(
    {
      user_id: targetUserId,
      status: "active",
      starts_at: new Date().toISOString(),
      expires_at: expires.toISOString(),
      approved_by: user.id,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );
  await audit(user.id, "membership.extended", targetUserId, { expiresAt: expires.toISOString() });
  revalidatePath("/admin");
}

export async function revokeMembership(formData: FormData) {
  const { user } = await requireAdmin();
  const targetUserId = String(formData.get("userId") || "");
  const admin = adminOrThrow();
  await admin
    .from("memberships")
    .update({ status: "revoked", updated_at: new Date().toISOString() })
    .eq("user_id", targetUserId);
  await audit(user.id, "membership.revoked", targetUserId, {});
  revalidatePath("/admin");
}

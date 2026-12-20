import { redirect } from "next/navigation";
import { isMembershipActive } from "./membership";
import { createAdminClient, createClient } from "./supabase/server";

export type Profile = {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  role: "student" | "admin";
};
export type Membership = {
  user_id: string;
  status: string;
  starts_at: string | null;
  expires_at: string | null;
};

export async function getCurrentUser() {
  const supabase = await createClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function requireUser(nextPath = "/dashboard") {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  return user;
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const admin = createAdminClient();
  if (!admin) return null;
  const { data } = await admin
    .from("profiles")
    .select("id,email,full_name,phone,role")
    .eq("id", userId)
    .maybeSingle();
  return (data as Profile | null) ?? null;
}

export async function getMembership(userId: string): Promise<Membership | null> {
  const admin = createAdminClient();
  if (!admin) return null;
  const { data } = await admin
    .from("memberships")
    .select("user_id,status,starts_at,expires_at")
    .eq("user_id", userId)
    .maybeSingle();
  return (data as Membership | null) ?? null;
}

export async function getMembershipState(userId: string) {
  const membership = await getMembership(userId);
  return { membership, active: isMembershipActive(membership) };
}

/** Throws/redirects unless the signed-in user is an admin. Server-side only. */
export async function requireAdmin() {
  const user = await requireUser("/admin");
  const profile = await getProfile(user.id);
  if (!profile || profile.role !== "admin") redirect("/dashboard?error=admin-only");
  return { user, profile };
}

export async function audit(
  actorId: string,
  action: string,
  targetUserId: string | null,
  details: Record<string, unknown> = {},
) {
  const admin = createAdminClient();
  if (!admin) return;
  await admin.from("audit_log").insert({
    actor_id: actorId,
    action,
    target_user_id: targetUserId,
    details,
  });
}

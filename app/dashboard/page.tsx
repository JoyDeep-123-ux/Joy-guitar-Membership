import Link from "next/link";
import { getMembershipState, getProfile, requireUser } from "@/lib/auth";
import { formatDateIN } from "@/lib/membership";
import { createAdminClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const user = await requireUser("/dashboard");
  const [profile, state, params] = await Promise.all([
    getProfile(user.id),
    getMembershipState(user.id),
    searchParams,
  ]);

  let pending = false;
  const admin = createAdminClient();
  if (admin) {
    const { data } = await admin
      .from("payment_requests")
      .select("id")
      .eq("user_id", user.id)
      .eq("status", "pending")
      .maybeSingle();
    pending = Boolean(data);
  }

  return (
    <>
      <h1>My membership</h1>
      {params.error === "admin-only" && (
        <div className="notice error">That page is only for Joy (admin).</div>
      )}
      <section className="card">
        <p><strong>{profile?.full_name || user.email}</strong></p>
        <p className="muted">{user.email}{profile?.phone ? ` · ${profile.phone}` : ""}</p>
        {state.active ? (
          <>
            <p>✅ Membership active until <strong>{formatDateIN(state.membership?.expires_at ?? null)}</strong>.</p>
            <Link className="btn" href="/lessons">Watch lessons</Link>
          </>
        ) : pending ? (
          <p>⏳ Your payment proof is waiting for Joy&apos;s approval. Videos unlock as soon as Joy approves.</p>
        ) : (
          <>
            <p>🔒 No active membership{state.membership?.expires_at ? ` — it ended on ${formatDateIN(state.membership.expires_at)}` : ""}.</p>
            <Link className="btn" href="/join">Join / renew — ₹200/month</Link>
          </>
        )}
      </section>
    </>
  );
}

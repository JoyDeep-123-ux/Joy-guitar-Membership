import { requireAdmin } from "@/lib/auth";
import { formatDateIN, isMembershipActive } from "@/lib/membership";
import { createAdminClient } from "@/lib/supabase/server";
import { approveRequest, extendMembership, rejectRequest, revokeMembership } from "./actions";

export const dynamic = "force-dynamic";

type Row = Record<string, unknown>;

export default async function AdminPage() {
  await requireAdmin();
  const admin = createAdminClient();
  if (!admin) return <div className="notice error">Supabase service key is not configured.</div>;

  const [{ data: pending }, { data: profiles }, { data: memberships }, { data: auditRows }, { data: supportRows }] =
    await Promise.all([
      admin.from("payment_requests").select("*").eq("status", "pending").order("created_at"),
      admin.from("profiles").select("id,email,full_name,phone,role,created_at").order("created_at"),
      admin.from("memberships").select("*"),
      admin.from("audit_log").select("*").order("created_at", { ascending: false }).limit(20),
      admin.from("support_requests").select("*").order("created_at", { ascending: false }).limit(50),
    ]);

  const { data: sessions } = await admin.from("payment_sessions").select("*");
  const sessionById = new Map((sessions ?? []).map((x: Row) => [x.id as string, x]));
  const profileById = new Map((profiles ?? []).map((p: Row) => [p.id as string, p]));
  const membershipByUser = new Map((memberships ?? []).map((m: Row) => [m.user_id as string, m]));

  // Short-lived signed links so only Joy (admin) can view payment screenshots.
  const proofUrls = new Map<string, string>();
  for (const req of (pending ?? []) as Row[]) {
    if (req.proof_path) {
      const { data } = await admin.storage
        .from("payment-proofs")
        .createSignedUrl(req.proof_path as string, 60 * 10);
      if (data) proofUrls.set(req.id as string, data.signedUrl);
    }
  }

  return (
    <>
      <h1>Admin — Joy</h1>

      <h2>Pending payment approvals ({pending?.length ?? 0})</h2>
      {!pending?.length && <p className="muted">No payments waiting. New student payments will appear here.</p>}
      <div className="table-wrap">
      <table>
        <thead><tr><th>Student</th><th>Payment proof</th><th>Submitted</th><th>Action</th></tr></thead>
        <tbody>
          {((pending ?? []) as Row[]).map((req) => {
            const student = profileById.get(req.user_id as string);
            return (
              <tr key={req.id as string}>
                <td>
                  <strong>{(student?.full_name as string) || "Student"}</strong><br />
                  {student?.email as string}<br />{student?.phone as string}
                </td>
                <td>
                  ₹199{req.utr ? <><br />UTR: {req.utr as string}</> : null}
                  {req.note ? <><br />Note: {req.note as string}</> : null}
                  {(() => { const sess = sessionById.get(req.session_id as string); return sess ? (
                    <><br />QR window: {new Date(sess.started_at as string).toLocaleTimeString("en-IN")}–{new Date(sess.expires_at as string).toLocaleTimeString("en-IN")}
                    <br />{req.submitted_within_window ? "✅ Payment proof submitted" : "Payment proof submitted"}</>
                  ) : null; })()}
                  {proofUrls.has(req.id as string) && (
                    <><br /><a href={proofUrls.get(req.id as string)} target="_blank" rel="noreferrer">View screenshot</a></>
                  )}
                </td>
                <td>{formatDateIN(req.created_at as string)}</td>
                <td>
                  <form action={approveRequest} style={{ display: "inline" }}>
                    <input type="hidden" name="requestId" value={req.id as string} />
                    <button className="btn small" type="submit">Approve 1 month</button>
                  </form>{" "}
                  <form action={rejectRequest} style={{ display: "inline" }}>
                    <input type="hidden" name="requestId" value={req.id as string} />
                    <button className="btn small danger" type="submit">Reject</button>
                  </form>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      </div>

      <h2>Students &amp; memberships</h2>
      <div className="table-wrap">
      <table>
        <thead><tr><th>Student</th><th>Status</th><th>Expires</th><th>Action</th></tr></thead>
        <tbody>
          {((profiles ?? []) as Row[]).map((profile) => {
            const membership = membershipByUser.get(profile.id as string) as
              | { status: string; expires_at: string | null }
              | undefined;
            const active = isMembershipActive(membership ?? null);
            return (
              <tr key={profile.id as string}>
                <td>
                  <strong>{(profile.full_name as string) || "Student"}</strong>
                  {profile.role === "admin" ? " (admin)" : ""}<br />
                  {profile.email as string}<br />{profile.phone as string}
                </td>
                <td>{active ? "✅ Active" : membership ? `🔒 ${membership.status}` : "🔒 No membership"}</td>
                <td>{formatDateIN(membership?.expires_at ?? null)}</td>
                <td>
                  <form action={extendMembership} style={{ display: "inline" }}>
                    <input type="hidden" name="userId" value={profile.id as string} />
                    <button className="btn small secondary" type="submit">Extend 1 month</button>
                  </form>{" "}
                  {active && (
                    <form action={revokeMembership} style={{ display: "inline" }}>
                      <input type="hidden" name="userId" value={profile.id as string} />
                      <button className="btn small danger" type="submit">Revoke</button>
                    </form>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      </div>

            <h2>Help &amp; refund requests</h2>
      {(supportRows ?? []).length === 0 ? <p className="muted">No help or refund requests yet.</p> : (
        <ul>
          {(supportRows as Row[]).map((r) => (
            <li key={r.id as string}>
              <strong>{r.kind === "refund" ? "💸 Refund" : "🆘 Help"}</strong> — {r.name as string} · {r.phone as string}
              {r.email ? <> · {r.email as string}</> : null}<br />
              {r.message as string}<br />
              <span className="muted">{formatDateIN(r.created_at as string)} · {r.status as string}</span>
            </li>
          ))}
        </ul>
      )}
      <h2>Recent admin activity</h2>
      <ul>
        {((auditRows ?? []) as Row[]).map((row) => (
          <li key={row.id as string}>
            {formatDateIN(row.created_at as string)} — {row.action as string}
          </li>
        ))}
      </ul>
    </>
  );
}

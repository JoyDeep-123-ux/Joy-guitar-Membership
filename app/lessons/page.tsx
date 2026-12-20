import Link from "next/link";
import { getCurrentUser, getMembershipState } from "@/lib/auth";
import { LESSONS } from "@/lib/lessons";
import { formatDateIN } from "@/lib/membership";
import { createAdminClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function LessonsPage() {
  const user = await getCurrentUser();
  const state = user ? await getMembershipState(user.id) : { membership: null, active: false };

  // Lesson titles come from the database when available (so Joy can rename
  // lessons / swap video files without a code change), else the seed list.
  let lessons = LESSONS.map((l) => ({ id: l.id, title: l.title, level: l.level, topic: l.topic }));
  const admin = createAdminClient();
  if (admin) {
    const { data } = await admin
      .from("lessons")
      .select("id,title,level,topic")
      .eq("is_published", true)
      .order("sort_order");
    if (data && data.length > 0) lessons = data;
  }

  return (
    <>
      <h1>Lessons</h1>
      <p>
        <a className="btn small" href="#l1">🎸 L1 · Lessons 1–10</a>{" "}
        <a className="btn small secondary" href="#l2">L2 · Lessons 11–20</a>{" "}
        <a className="btn small secondary" href="#l3">L3 · Lessons 21–30</a>
      </p>
      {state.active ? (
        <div className="notice success">
          ✅ Your membership is active until <strong>{formatDateIN(state.membership?.expires_at ?? null)}</strong>.
          All videos below are unlocked.
        </div>
      ) : (
        <div className="notice">
          🔒 Lessons are locked for non-members and after membership expiry.{" "}
          <Link href="/join">Join or renew for ₹199/month</Link> to unlock them.
        </div>
      )}
      {[
        { code: "L1", name: "Level 1 (L1) — Beginner", range: "Lessons 1–10", items: lessons.filter((l) => l.id <= 10) },
        { code: "L2", name: "Level 2 (L2) — Growing Player", range: "Lessons 11–20", items: lessons.filter((l) => l.id > 10 && l.id <= 20) },
        { code: "L3", name: "Level 3 (L3) — Intermediate", range: "Lessons 21–30", items: lessons.filter((l) => l.id > 20) },
      ].map((group) => (
        <section key={group.code} id={group.code.toLowerCase()}>
          <h2>🎸 {group.name}</h2>
          <p className="muted">{group.range} · 10 lessons · 10 minutes each</p>
          <div className="grid">
            {group.items.map((lesson) => (
              <article className={`card ${state.active ? "" : "locked"}`} key={lesson.id}>
                <span className="badge">{group.code} · Lesson {lesson.id}</span>
                <h3>{lesson.title}</h3>
                <p className="muted">{lesson.topic}</p>
                {state.active ? (
                  <Link className="btn small" href={`/lessons/${lesson.id}`}>▶ Watch (10 min)</Link>
                ) : (
                  <Link className="btn small secondary" href="/join">🔒 Locked — join to watch</Link>
                )}
              </article>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

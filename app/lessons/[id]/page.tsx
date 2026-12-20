import Link from "next/link";
import { notFound } from "next/navigation";
import { getMembershipState, getProfile, requireUser } from "@/lib/auth";
import { LESSONS } from "@/lib/lessons";
import { formatDateIN } from "@/lib/membership";
import { createAdminClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/**
 * THE LOCK: the video file lives in a PRIVATE storage bucket. This server
 * component re-checks membership (including expiry vs. now) on every
 * request and only then issues a short-lived signed URL. Locked/expired
 * students never receive a playable URL.
 */
export default async function LessonPlayerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lessonId = Number(id);
  if (!Number.isInteger(lessonId) || lessonId < 1 || lessonId > 30) notFound();

  const user = await requireUser(`/lessons/${lessonId}`);
  const { membership, active: memberActive } = await getMembershipState(user.id);
  const profile = await getProfile(user.id);
  const active = memberActive || profile?.role === "admin"; // Joy (admin) can always watch

  const seed = LESSONS.find((l) => l.id === lessonId);
  let title = seed?.title ?? `Lesson ${lessonId}`;
  let topic = seed?.topic ?? "";
  let videoPath = seed?.videoPath ?? `lesson-${String(lessonId).padStart(2, "0")}.mp4`;

  const admin = createAdminClient();
  if (admin) {
    const { data } = await admin
      .from("lessons")
      .select("title,topic,video_path")
      .eq("id", lessonId)
      .maybeSingle();
    if (data) {
      title = data.title;
      topic = data.topic ?? topic;
      videoPath = data.video_path ?? videoPath;
    }
  }

  if (!active) {
    return (
      <>
        <p><Link href="/lessons">← All lessons</Link></p>
        <h1>🔒 Lesson {lessonId}: {title}</h1>
        <p className="muted">{topic}</p>
        <div className="notice">
          {membership?.expires_at
            ? `Your membership ended on ${formatDateIN(membership.expires_at)}, so this video is locked again.`
            : "This video is for members only."}{" "}
          Pay ₹199 for one month and send your payment proof — Joy will approve
          you and the videos will unlock.
        </div>
        <Link className="btn" href="/join">Join / renew — ₹199/month</Link>
      </>
    );
  }

  let signedUrl: string | null = null;
  let notesUrl: string | null = null;
  let videoError: string | null = null;
  if (admin) {
    const { data, error } = await admin.storage
      .from("lesson-videos")
      .createSignedUrl(videoPath, 60 * 30); // 30-minute signed URL
    if (error) videoError = "This lesson video has not been uploaded yet. Please check back soon.";
    else signedUrl = data.signedUrl;
    const notesPath = `lesson-${String(lessonId).padStart(2, "0")}-notes.pdf`;
    const { data: notesData } = await admin.storage
      .from("lesson-videos")
      .createSignedUrl(notesPath, 60 * 30);
    if (notesData) notesUrl = notesData.signedUrl;
  } else {
    videoError = "Video storage is not configured yet (see README).";
  }

  return (
    <>
      <p><Link href="/lessons">← All lessons</Link></p>
      <h1>Lesson {lessonId}: {title}</h1>
      <p className="muted">{topic} · Membership active until {formatDateIN(membership?.expires_at ?? null)}</p>
      {signedUrl ? (
        // Signed, expiring URL issued only after the membership check above.
        <video controls controlsList="nodownload" disablePictureInPicture playsInline preload="metadata" src={signedUrl} />
      ) : (
        <div className="notice">{videoError}</div>
      )}
      {notesUrl && (
        <section className="card">
          <h2>📄 Lesson {lessonId} PDF Notes</h2>
          <p className="muted">Download the notes for this lesson and practise with them.</p>
          <p>
            <a className="btn" href={notesUrl} target="_blank" rel="noreferrer">Open PDF notes</a>{" "}
            <a className="btn secondary" href={notesUrl} download={`lesson-${String(lessonId).padStart(2, "0")}-notes.pdf`}>Download PDF</a>
          </p>
        </section>
      )}
      <p className="muted">
        Practise slowly with the arrow. {lessonId < 30 && (
          <>Next: <Link href={`/lessons/${lessonId + 1}`}>Lesson {lessonId + 1}</Link></>
        )}
      </p>
    </>
  );
}

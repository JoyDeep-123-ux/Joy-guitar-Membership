import Link from "next/link";
import { LESSONS, MEMBERSHIP_PRICE_INR } from "@/lib/lessons";

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <span className="badge">Beginner to Intermediate · Hindi voiceover · Arrows on every part taught</span>
        <h1>Learn guitar step by step with <span className="gold">Joy</span>.</h1>
        <p>
          30 lessons, 10 minutes each — notes, chords, strumming, barre chords,
          pentatonic scale, blues and fingerpicking, explained slowly in Hindi
          with an arrow pointing to exactly what to play.
        </p>
        <p>
          <Link className="btn" href="/join">Join for ₹{MEMBERSHIP_PRICE_INR}/month</Link>{" "}
          <Link className="btn secondary" href="/lessons">See all 30 lessons</Link>
        </p>
      </section>

      <section>
        <h2>How joining works</h2>
        <div className="steps">
          <div className="card"><h3>1. Create your account</h3><p className="muted">Sign up with your email and password.</p></div>
          <div className="card"><h3>2. Pay ₹{MEMBERSHIP_PRICE_INR} by QR</h3><p className="muted">Scan Joy&apos;s PhonePe QR code on the Join page.</p></div>
          <div className="card"><h3>3. Send payment proof</h3><p className="muted">Upload your screenshot or UPI transaction ID, or send it on WhatsApp.</p></div>
          <div className="card"><h3>4. Joy approves you</h3><p className="muted">Your membership unlocks all 30 lesson videos for one month, then locks automatically until you renew.</p></div>
        </div>
      </section>

      <section>
        <h2>The 30-lesson course</h2>
        <p>
          <a className="btn small" href="#l1">🎸 L1 · Lessons 1–10</a>{" "}
          <a className="btn small secondary" href="#l2">L2 · Lessons 11–20</a>{" "}
          <a className="btn small secondary" href="#l3">L3 · Lessons 21–30</a>
        </p>
        {[
          { code: "L1", name: "Level 1 (L1) — Beginner", range: "Lessons 1–10", items: LESSONS.filter((l) => l.id <= 10) },
          { code: "L2", name: "Level 2 (L2) — Growing Player", range: "Lessons 11–20", items: LESSONS.filter((l) => l.id > 10 && l.id <= 20) },
          { code: "L3", name: "Level 3 (L3) — Intermediate", range: "Lessons 21–30", items: LESSONS.filter((l) => l.id > 20) },
        ].map((group) => (
          <div key={group.code} id={group.code.toLowerCase()}>
            <h3>🎸 {group.name}</h3>
            <p className="muted">{group.range}</p>
            <div className="grid">
              {group.items.map((lesson) => (
                <article className="card" key={lesson.id}>
                  <span className="badge">{group.code} · Lesson {lesson.id}</span>
                  <h3>{lesson.title}</h3>
                  <p className="muted">{lesson.topic}</p>
                  <p>🔒 Members only · 10 minutes</p>
                </article>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="card">
        <p className="price">₹{MEMBERSHIP_PRICE_INR}<span className="muted" style={{ fontSize: 18 }}> / month</span></p>
        <p>Full access to all 30 lesson videos for one month from the day Joy approves your payment.</p>
        <Link className="btn" href="/join">Join now</Link>
      </section>
    </>
  );
}

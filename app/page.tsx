import Link from "next/link";
import { LESSONS, MEMBERSHIP_PRICE_INR } from "@/lib/lessons";
import LevelSlides from "@/components/LevelSlides";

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

      <section className="card">
        <h2>🎁 Free Tutorial — First Chords: Em &amp; Am</h2>
        <p className="muted">Watch free, no membership needed. Learn your first two chords in Hindi, with arrows on every finger.</p>
        <video
          controls
          playsInline
          preload="metadata"
          src="https://uiuwapshkwvvfvswsncm.supabase.co/storage/v1/object/public/free-videos/free-tutorial-em-am-2min-web.mp4"
          style={{ width: "100%", borderRadius: 12 }}
        />
        <p>
          <Link className="btn" href="/join">Join full course — ₹{MEMBERSHIP_PRICE_INR}/month</Link>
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
        <LevelSlides lessons={LESSONS} active={false} />
      </section>

      <section className="card">
        <p className="price">₹{MEMBERSHIP_PRICE_INR}<span className="muted" style={{ fontSize: 18 }}> / month</span></p>
        <p>Full access to all 30 lesson videos for one month from the day Joy approves your payment.</p>
        <Link className="btn" href="/join">Join now</Link>
      </section>
    </>
  );
}

import Link from "next/link";
import QrPaymentSession from "@/components/QrPaymentSession";
import RazorpayCheckout from "@/components/RazorpayCheckout";
import { razorpayConfigured } from "@/lib/razorpay";
import { getCurrentUser, getMembershipState } from "@/lib/auth";
import { MEMBERSHIP_PRICE_INR, WHATSAPP_NUMBER } from "@/lib/lessons";
import { formatDateIN } from "@/lib/membership";

export const dynamic = "force-dynamic";

export default async function JoinPage() {
  const user = await getCurrentUser();
  const state = user ? await getMembershipState(user.id) : { membership: null, active: false };
  const whatsappText = encodeURIComponent(
    "Hello Joy, I have paid ₹10 for one month of Joy's Guitar Lessons. I am sending my payment screenshot for approval.",
  );

  return (
    <>
      <h1>Join Joy&apos;s Guitar Lessons</h1>
      <p className="price">₹{MEMBERSHIP_PRICE_INR}<span className="muted" style={{ fontSize: 18 }}> / month</span></p>
      <p>All 30 lesson videos unlock for one month from the day Joy approves your payment. When the month ends, videos lock automatically until you renew.</p>

      {state.active && (
        <div className="notice success">
          ✅ You are already a member until {formatDateIN(state.membership?.expires_at ?? null)}.{" "}
          <Link href="/lessons">Watch lessons</Link>
        </div>
      )}

      <div className="steps">
        <section className="card">
          <h2>1. Create your account</h2>
          {user ? <p>✅ Logged in as {user.email}</p> : (
            <p><Link className="btn" href="/signup">Sign up</Link>{" "}<Link className="btn secondary" href="/login?next=/join">Log in</Link></p>
          )}
        </section>
        <section className="card">
          <h2>2. Pay ₹{MEMBERSHIP_PRICE_INR}{razorpayConfigured ? " online" : " by QR — 5 minutes only"}</h2>
          {user ? (razorpayConfigured ? <RazorpayCheckout price={MEMBERSHIP_PRICE_INR} /> : <QrPaymentSession price={MEMBERSHIP_PRICE_INR} />) : (
            <p className="muted">Please <Link href="/login?next=/join">log in</Link> first so Joy knows which account to unlock. The QR is then shown for 5 minutes.</p>
          )}
          <p>
            You can also send your screenshot on WhatsApp:{" "}
            <a className="btn secondary" href={`https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappText}`} target="_blank" rel="noreferrer">
              Message Joy on WhatsApp
            </a>
          </p>
          <p className="muted">
            Note: the 5-minute limit is enforced by this website and Joy&apos;s approval
            check. A personal bank QR itself cannot be switched off in the banking system,
            so always check the name and amount in your UPI app before paying.
          </p>
        </section>
        <section className="card">
          <h2>3. Course opens</h2>
          <p className="muted">{razorpayConfigured ? "As soon as payment is done, every video plays for one month." : "After Joy approves, log in and open Lessons — every video plays for one month."}</p>
          <Link className="btn" href="/lessons">Go to lessons</Link>
        </section>
      </div>
    </>
  );
}

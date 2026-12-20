import Link from "next/link";

export default function PolicyPage() {
  return (
    <>
      <h1>Policies</h1>
      <p className="muted">Joy&apos;s Guitar Lessons · Last updated: 20 December 2026</p>

      <h2>Terms of Use</h2>
      <ul>
        <li>Membership costs ₹199 for one month and unlocks all 30 lesson videos.</li>
        <li>Access starts after Joy approves your payment and ends automatically after one month.</li>
        <li>Your account is for you only. Do not share your login with others.</li>
        <li>Lesson videos are for watching online only. Downloading, copying, recording or sharing them is not allowed.</li>
        <li>Joy may remove access if these rules are broken.</li>
      </ul>

      <h2>Privacy Policy</h2>
      <ul>
        <li>We collect your name, WhatsApp number and email to create your account and approve membership.</li>
        <li>Payment screenshots and transaction IDs are used only to verify your payment.</li>
        <li>Your details are never sold or shared with advertisers.</li>
        <li>To delete your account and details, message Joy on WhatsApp 9394906834.</li>
      </ul>

      <h2>Refund Policy</h2>
      <ul>
        <li>If you paid but lessons did not unlock, or paid by mistake, request a refund within 7 days on the <Link href="/refund">Refund page</Link>.</li>
        <li>Joy replies within 24 hours. Approved refunds are sent back to your UPI account and lesson access is removed.</li>
      </ul>

      <h2>Help</h2>
      <p>
        For any problem, visit the <Link href="/help">24 Hours Help Centre</Link> or
        WhatsApp 9394906834.
      </p>
    </>
  );
}

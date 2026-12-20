import Link from "next/link";
import SupportForm from "@/components/SupportForm";
import { WHATSAPP_NUMBER } from "@/lib/lessons";

export default function RefundPage() {
  return (
    <>
      <h1>Refund</h1>
      <p>
        If you paid but your lessons did not unlock, or you paid by mistake, you can
        request a refund of your ₹199 membership here.
      </p>
      <ul>
        <li>Send the request within 7 days of payment.</li>
        <li>Include your payment date and UTR/transaction ID if you have it.</li>
        <li>Joy checks the payment and replies within 24 hours.</li>
        <li>Approved refunds are sent back to your UPI account, and lesson access is removed.</li>
      </ul>
      <SupportForm kind="refund" />
      <p>
        You can also message on WhatsApp:{" "}
        <a className="btn secondary" href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hello Joy, I want a refund for my Joy's Guitar Lessons membership.")}`} target="_blank" rel="noreferrer">
          WhatsApp 9394906834
        </a>
      </p>
      <p className="muted">Other problems? Visit the <Link href="/help">24 Hours Help Centre</Link>.</p>
    </>
  );
}

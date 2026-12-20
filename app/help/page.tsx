import Link from "next/link";
import SupportForm from "@/components/SupportForm";
import { WHATSAPP_NUMBER } from "@/lib/lessons";

export default function HelpPage() {
  return (
    <>
      <h1>24 Hours Help Centre</h1>
      <p>
        Any problem with payment, login or lessons? Message us any time — help is
        available <strong>24 hours</strong>, and Joy replies within 24 hours.
      </p>
      <p>
        <a className="btn" href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hello Joy, I need help with Joy's Guitar Lessons.")}`} target="_blank" rel="noreferrer">
          Chat on WhatsApp — 9394906834
        </a>
      </p>
      <h2>Or send a message here</h2>
      <SupportForm kind="help" />
      <p className="muted">
        Want a refund? Go to the <Link href="/refund">Refund page</Link>.
      </p>
    </>
  );
}

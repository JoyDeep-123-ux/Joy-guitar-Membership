"use client";

import { useState } from "react";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function loadCheckout(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function RazorpayCheckout({ price }: { price: number }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function pay() {
    setBusy(true); setError(null);
    const res = await fetch("/api/razorpay/order", { method: "POST" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setBusy(false); setError(data.error || "Could not start payment."); return; }
    if (!(await loadCheckout()) || !window.Razorpay) {
      setBusy(false); setError("Payment window could not load. Check your internet and try again."); return;
    }
    const rzp = new window.Razorpay({
      key: data.keyId,
      amount: data.amount,
      currency: data.currency,
      name: "Joy's Guitar Lessons",
      description: "Membership - 1 month, all 30 lessons",
      order_id: data.orderId,
      prefill: { email: data.email },
      theme: { color: "#7c3aed" },
      handler: async (response: Record<string, string>) => {
        const verify = await fetch("/api/razorpay/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(response),
        });
        setBusy(false);
        if (verify.ok) { setDone(true); window.location.href = "/lessons"; }
        else setError("Payment received but verification failed. Message Joy on WhatsApp with your payment ID.");
      },
      modal: { ondismiss: () => setBusy(false) },
    });
    rzp.open();
  }

  if (done) return <div className="notice success">✅ Payment done! Your course is open for one month.</div>;
  return (
    <div>
      <p className="muted">Pay ₹{price} by UPI, card or netbanking. The course opens automatically as soon as payment is done — no approval wait.</p>
      {error && <div className="notice error">{error}</div>}
      <button className="btn" onClick={pay} disabled={busy} type="button">
        {busy ? "Opening payment…" : `Pay ₹${price} — open course automatically`}
      </button>
    </div>
  );
}

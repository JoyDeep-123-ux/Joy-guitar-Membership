"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import PaymentProofForm from "./PaymentProofForm";
import QRCode from "qrcode";

// Joy's UPI ID from the PhonePe QR Joy provided. The amount is added so the
// payment app shows the exact membership price after scanning.
const UPI_ID = "9394906834@axl";
const PAYEE_NAME = "JOYDEEP GUWALA";

type Session = { id: string; startedAt: string; expiresAt: string };

export default function QrPaymentSession({ price }: { price: number }) {
  const [session, setSession] = useState<Session | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [qrDataUri, setQrDataUri] = useState<string | null>(null);

  useEffect(() => {
    const upiUrl =
      `upi://pay?pa=${encodeURIComponent(UPI_ID)}` +
      `&pn=${encodeURIComponent(PAYEE_NAME)}` +
      `&am=${price.toFixed(2)}&cu=INR` +
      `&tn=${encodeURIComponent("Joy's Guitar Lessons membership - 1 month")}`;
    QRCode.toDataURL(upiUrl, { width: 680, margin: 2 })
      .then(setQrDataUri)
      .catch(() => setQrDataUri(null));
  }, [price]);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!session) return;
    const tick = () => {
      const left = Math.max(0, Math.floor((new Date(session.expiresAt).getTime() - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left <= 0 && timer.current) clearInterval(timer.current);
    };
    tick();
    timer.current = setInterval(tick, 500);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [session]);

  async function start() {
    setBusy(true); setError(null);
    const res = await fetch("/api/payment-sessions", { method: "POST" });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) { setError(data.error || "Please log in first, then start payment."); return; }
    setSession(data.session);
  }

  const expired = session !== null && secondsLeft <= 0;

  if (!session) {
    return (
      <div>
        <p className="muted">
          Tap below to show the QR code. There is <strong>no time limit</strong> —
          pay ₹{price} whenever you are ready, then submit your payment proof.
        </p>
        {error && <div className="notice error">{error}</div>}
        <button className="btn" onClick={start} disabled={busy} type="button">
          {busy ? "Starting…" : "Start payment — show QR"}
        </button>
      </div>
    );
  }

  if (expired) {
    return (
      <div>
        <div className="notice error">
          This payment session ended. If you already paid, message Joy on
          WhatsApp with your screenshot. Otherwise start a fresh payment session.
        </div>
        <button className="btn" onClick={start} disabled={busy} type="button">
          Start a fresh payment session
        </button>
      </div>
    );
  }

  return (
    <div>
      {qrDataUri ? (
        <Image className="qr" src={qrDataUri} alt={`UPI QR code to pay ₹${price} to ${PAYEE_NAME}`} width={340} height={340} priority unoptimized />
      ) : (
        <p className="muted">Loading QR…</p>
      )}
      <p><strong>Pay exactly ₹{price}</strong> to {PAYEE_NAME}. The amount will show automatically in your payment app after scanning.</p>
      <p className="muted">
        On a laptop: scan with PhonePe, Google Pay, Paytm or any UPI app. On the
        same phone: save/screenshot this QR, then in your UPI app choose
        “Scan QR from gallery”. Check the name your UPI app shows matches the QR
        before paying ₹{price}.
      </p>
      {qrDataUri && <p><a className="btn secondary" href={qrDataUri} download="joy-upi-qr.png">Save QR image</a></p>}
      <h3>Submit your payment proof</h3>
      <PaymentProofForm sessionId={session.id} />
    </div>
  );
}

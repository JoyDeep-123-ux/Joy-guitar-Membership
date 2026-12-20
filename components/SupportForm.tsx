"use client";

import { useState } from "react";

export default function SupportForm({ kind }: { kind: "help" | "refund" }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    const res = await fetch("/api/support", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, name, phone, message }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) { setError(data.error || "Could not send. Please message Joy on WhatsApp."); return; }
    setDone(true);
  }

  if (done)
    return (
      <div className="notice success">
        ✅ Your {kind === "refund" ? "refund request" : "message"} is received. Joy will reply on
        WhatsApp within 24 hours.
      </div>
    );

  return (
    <form className="stack" onSubmit={submit}>
      {error && <div className="notice error">{error}</div>}
      <label>Your name
        <input required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label>WhatsApp number
        <input required maxLength={20} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91…" />
      </label>
      <label>{kind === "refund" ? "Why do you want a refund? (include payment date & UTR if you have it)" : "Your problem / question"}
        <textarea required maxLength={1000} rows={4} value={message} onChange={(e) => setMessage(e.target.value)} />
      </label>
      <button className="btn" disabled={busy} type="submit">
        {busy ? "Sending…" : kind === "refund" ? "Request refund" : "Send to help centre"}
      </button>
    </form>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function PaymentProofForm({ sessionId }: { sessionId: string }) {
  const router = useRouter();
  const [utr, setUtr] = useState("");
  const [note, setNote] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (!file && !utr.trim()) {
      setError("Please upload your payment screenshot or enter the UPI transaction ID (UTR).");
      return;
    }
    if (file && file.size > 5 * 1024 * 1024) {
      setError("Screenshot must be under 5 MB.");
      return;
    }
    setBusy(true);
    const body = new FormData();
    body.set("sessionId", sessionId);
    body.set("utr", utr.trim());
    body.set("note", note.trim());
    if (file) body.set("proof", file);
    const response = await fetch("/api/payment-requests", { method: "POST", body });
    const data = await response.json().catch(() => ({}));
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Could not submit. Please log in and try again.");
      return;
    }
    setDone(true);
    router.refresh();
  }

  if (done) {
    return (
      <div className="notice success">
        ✅ Payment proof submitted. Joy will check it and approve your membership.
        Once approved, all 30 videos unlock for one month.
      </div>
    );
  }

  return (
    <form className="stack" onSubmit={onSubmit}>
      {error && <div className="notice error">{error}</div>}
      <label>
        Payment screenshot
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
      </label>
      <label>
        Or UPI transaction ID (UTR)
        <input value={utr} maxLength={40} onChange={(e) => setUtr(e.target.value)} placeholder="e.g. 435612789012" />
      </label>
      <label>
        Note for Joy (optional)
        <textarea value={note} maxLength={300} rows={3} onChange={(e) => setNote(e.target.value)} />
      </label>
      <button className="btn" disabled={busy} type="submit">
        {busy ? "Submitting…" : "Submit payment proof for approval"}
      </button>
    </form>
  );
}

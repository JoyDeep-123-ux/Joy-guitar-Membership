"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { siteUrl } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";

type Mode = "login" | "signup" | "forgot" | "reset";

export default function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const search = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    const supabase = createClient();
    if (!supabase) {
      setError("Login is not set up yet. The site owner needs to add the Supabase keys (see README).");
      return;
    }
    setBusy(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${siteUrl}/auth/callback?next=/join`,
            data: { full_name: fullName.trim(), phone: phone.trim() },
          },
        });
        if (error) throw error;
        if (data.session) {
          setMessage("Account created. Taking you to join…");
          router.push("/join");
          router.refresh();
        } else {
          setMessage("Account created. Please log in and join.");
        }
      } else if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        router.push(search.get("next") || "/dashboard");
        router.refresh();
      } else if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${siteUrl}/auth/callback?next=/reset-password`,
        });
        if (error) throw error;
        setMessage("Password reset email sent. Check your inbox.");
      } else {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        setMessage("Password updated. Taking you to your membership…");
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err) {
      const raw = err instanceof Error ? err.message : "";
      setError(
        /rate limit/i.test(raw)
          ? "Too many tries right now. Please wait a few minutes and try again, or message Joy on WhatsApp."
          : raw || "Something went wrong. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  const titles = {
    login: "Student log in",
    signup: "Create your student account",
    forgot: "Forgot your password?",
    reset: "Set a new password",
  } as const;

  return (
    <>
      <h1>{titles[mode]}</h1>
      {error && <div className="notice error">{error}</div>}
      {message && <div className="notice success">{message}</div>}
      <form className="stack" onSubmit={onSubmit}>
        {mode === "signup" && (
          <>
            <label>Your name
              <input required maxLength={80} value={fullName} onChange={(e) => setFullName(e.target.value)} autoComplete="name" />
            </label>
            <label>WhatsApp number
              <input required maxLength={20} value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" placeholder="+91…" />
            </label>
          </>
        )}
        {mode !== "reset" && (
          <label>Email
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </label>
        )}
        {mode !== "forgot" && (
          <label>{mode === "reset" ? "New password" : "Password"}
            <input required minLength={8} type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "login" ? "current-password" : "new-password"} />
          </label>
        )}
        <button className="btn" disabled={busy} type="submit">
          {busy ? "Please wait…" : mode === "login" ? "Log in" : mode === "signup" ? "Create account" : mode === "forgot" ? "Send reset email" : "Save new password"}
        </button>
      </form>
      <p className="muted">
        {mode === "login" && <>New student? <Link href="/signup">Create an account</Link> · <Link href="/forgot-password">Forgot password?</Link></>}
        {mode === "signup" && <>Already have an account? <Link href="/login">Log in</Link></>}
        {(mode === "forgot" || mode === "reset") && <Link href="/login">Back to log in</Link>}
      </p>
    </>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { AdminApiError, errorMessage, mutate } from "@/lib/admin/api";
import { ErrorNotice } from "./ui";

export function AuthForm({ mode }: { mode: "login" | "forgot" | "reset" }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const title = mode === "login" ? "Sign in to your account" : mode === "forgot" ? "Recover your account" : "Choose a new password";
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    setBusy(true); setError("");
    try {
      if (mode === "login") {
        await mutate("/auth/login", "POST", { email, password });
        router.replace("/admin/dashboard");
      } else if (mode === "forgot") {
        await mutate("/auth/forgot-password", "POST", { email });
        setSuccess(true);
      } else {
        if (password !== form.get("confirmPassword")) throw new AdminApiError("Passwords do not match.", 400);
        const token = new URLSearchParams(window.location.search).get("token");
        if (!token) throw new AdminApiError("This reset link is missing a token. Request a new link.", 400);
        await mutate("/auth/reset-password", "POST", { token, newPassword: password });
        router.replace("/admin/login");
      }
    } catch (issue) {
      setError(issue instanceof AdminApiError && issue.status === 503 && mode !== "login" ? "Password recovery is temporarily unavailable. Contact your administrator." : issue instanceof AdminApiError && issue.status === 401 && mode === "login" ? "Invalid email or password." : errorMessage(issue));
    } finally { setBusy(false); }
  }
  return <div className="ad-root ad-auth"><div className="ad-auth-side"><div className="ad-brand"><span className="ad-brand-icon"><ShieldCheck size={29} /></span><span>PRASA<span className="ad-brand-sub">Technology</span></span></div><div><h1>Manage your website with confidence.</h1><p>Content, enquiries and website administration in one secure workspace.</p></div><Link href="/">Return to the public website <ArrowRight size={17} /></Link></div><main className="ad-auth-main"><div className="ad-auth-card"><div className="ad-auth-mark"><ShieldCheck size={28} /></div><h2>{title}</h2><p>{mode === "login" ? "Use your administrator credentials to continue." : mode === "forgot" ? "Enter the email address associated with your account." : "Use a strong, unique passphrase of at least 15 characters."}</p>
  {error && <ErrorNotice message={error} />}
  {success ? <div className="ad-success" role="status">If an eligible account exists, recovery instructions will be sent when delivery is available.</div> : <form className="ad-form" onSubmit={submit}>
    {mode !== "reset" && <label>Email address<input name="email" type="email" autoComplete="username" maxLength={254} required placeholder="you@company.com" /></label>}
    {mode !== "forgot" && <label>{mode === "login" ? "Password" : "New password"}<input name="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={mode === "reset" ? 15 : undefined} maxLength={1024} required /></label>}
    {mode === "reset" && <label>Confirm password<input name="confirmPassword" type="password" autoComplete="new-password" minLength={15} maxLength={1024} required /></label>}
    <button className="ad-btn ad-btn-primary" disabled={busy} type="submit">{busy ? "Please wait…" : mode === "login" ? "Sign in" : mode === "forgot" ? "Send recovery request" : "Reset password"} <ArrowRight size={17} /></button>
  </form>}
  <div className="ad-auth-links">{mode === "login" ? <Link href="/admin/forgot-password">Forgot password?</Link> : <Link href="/admin/login">Back to sign in</Link>}</div></div></main></div>;
}

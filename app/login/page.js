"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { isLive, signIn, signUp } from "../../lib/store";

export default function Login() {
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  if (!isLive) {
    return (
      <div className="state">
        <h1>No login needed yet</h1>
        <p>CareTag is running in demo mode, so you can try everything straight away.</p>
        <Link href="/dashboard" className="btn btn-primary">
          Go to my animals
        </Link>
      </div>
    );
  }

  async function submit(event) {
    event.preventDefault();
    const { email, password } = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (creating) {
        const redirect = new URL("../dashboard/", window.location.href).href;
        if (!(await signUp(email, password, redirect))) {
          setMessage("Check your email and open the confirmation link, then sign in here.");
          setCreating(false);
          return;
        }
      } else {
        await signIn(email, password);
      }
      router.push("/dashboard/");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="narrow">
      <form className="card form" onSubmit={submit}>
        <h1>{creating ? "Create your account" : "Welcome back"}</h1>
        <p className="muted">Only caretakers sign in. People who scan a tag never need to.</p>
        <label>
          Email
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            minLength={8}
            autoComplete={creating ? "new-password" : "current-password"}
            required
          />
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {message && (
          <p className="success" role="status">
            {message}
          </p>
        )}
        <button className="btn btn-primary btn-wide" disabled={busy}>
          {busy ? "Please wait…" : creating ? "Create account" : "Sign in"}
        </button>
        <button type="button" className="btn-link" onClick={() => setCreating(!creating)}>
          {creating ? "I already have an account" : "New here? Create an account"}
        </button>
      </form>
    </div>
  );
}

"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Captcha, { captchaOn } from "../../components/Captcha";
import { isLive, requestPasswordReset, signIn, signUp } from "../../lib/store";
import { safeNext } from "../../lib/utils";

const TITLES = {
  signin: ["Welcome back", "Sign in"],
  signup: ["Create your account", "Create account"],
  forgot: ["Forgot password?", "Email me a reset link"],
};

export default function Login() {
  const router = useRouter();
  const [mode, setMode] = useState("signin");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [token, setToken] = useState("");
  const [attempt, setAttempt] = useState(0);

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

  function change(next) {
    setMode(next);
    setError("");
    setMessage("");
  }

  async function submit(event) {
    event.preventDefault();
    const { email, password } = Object.fromEntries(new FormData(event.currentTarget));
    setError("");
    setMessage("");
    if (captchaOn && !token) return setError("Please wait for the security check to finish.");
    setBusy(true);
    const captcha = token || undefined;
    // Relative to this page, so it works on any web address.
    const page = (path) => new URL(path, window.location.href).href;
    try {
      if (mode === "forgot") {
        await requestPasswordReset(email, page("../reset/"), captcha);
        setMessage(
          "If an account exists for that email, a reset link is on its way. Check spam too."
        );
        return;
      }
      if (mode === "signup") {
        if (!(await signUp(email, password, page("../dashboard/"), captcha))) {
          change("signin");
          setMessage("Check your email and open the confirmation link, then sign in here.");
          return;
        }
      } else {
        await signIn(email, password, captcha);
      }
      // Back to the page that asked for sign-in, if it was a page of this site.
      router.push(safeNext(new URLSearchParams(window.location.search).get("next")));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
      setAttempt((n) => n + 1);
    }
  }

  const [heading, action] = TITLES[mode];

  return (
    <div className="narrow">
      <form className="card form" onSubmit={submit}>
        <h1>{heading}</h1>
        <p className="muted">
          {mode === "forgot"
            ? "Enter your account email and we will send a link to set a new password."
            : "You only need an account to add animals, post sightings or write stories. Scanning a tag or reading never needs one."}
        </p>
        <label>
          Email
          <input name="email" type="email" autoComplete="email" required />
        </label>
        {mode !== "forgot" && (
          <label>
            Password
            <input
              key={mode}
              name="password"
              type="password"
              minLength={mode === "signup" ? 8 : undefined}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              required
            />
          </label>
        )}
        {mode === "signup" && (
          <p className="muted">
            By creating an account you accept the <Link href="/terms">terms</Link> and{" "}
            <Link href="/privacy">privacy page</Link>.
          </p>
        )}
        <Captcha key={attempt} onToken={setToken} />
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
          {busy ? "Please wait…" : action}
        </button>
        {mode === "signin" && (
          <button type="button" className="btn-link" onClick={() => change("forgot")}>
            Forgot password?
          </button>
        )}
        <button
          type="button"
          className="btn-link"
          onClick={() => change(mode === "signin" ? "signup" : "signin")}
        >
          {mode === "signin" && "New here? Create an account"}
          {mode === "signup" && "I already have an account"}
          {mode === "forgot" && "Back to sign in"}
        </button>
      </form>
    </div>
  );
}

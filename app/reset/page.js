"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { getUser, isLive, updatePassword } from "../../lib/store";

export default function ResetPassword() {
  // "checking" | "ready" | "nolink" | "done"
  const [status, setStatus] = useState("checking");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // An expired or used link arrives with an error in the address.
    const failed = /error(_code|_description)?=/.test(window.location.hash);
    if (!isLive || failed) return setStatus("nolink");
    getUser()
      .then((user) => setStatus(user ? "ready" : "nolink"))
      .catch(() => setStatus("nolink"));
  }, []);

  async function submit(event) {
    event.preventDefault();
    const { password, repeat } = Object.fromEntries(new FormData(event.currentTarget));
    if (password !== repeat) return setError("The two passwords do not match.");
    setBusy(true);
    setError("");
    try {
      await updatePassword(password);
      setStatus("done");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (status === "checking") return <p className="state">Checking your link…</p>;

  if (status === "nolink") {
    return (
      <div className="state">
        <h1>This link does not work</h1>
        <p>It may have expired or been used already. Ask for a new one from the sign-in page.</p>
        <Link href="/login" className="btn btn-primary">
          Go to sign in
        </Link>
      </div>
    );
  }

  if (status === "done") {
    return (
      <div className="state">
        <h1>Password changed</h1>
        <p>Use your new password the next time you sign in.</p>
        <Link href="/dashboard" className="btn btn-primary">
          Go to my animals
        </Link>
      </div>
    );
  }

  return (
    <div className="narrow">
      <form className="card form" onSubmit={submit}>
        <h1>Set a new password</h1>
        {[
          ["password", "New password"],
          ["repeat", "Repeat new password"],
        ].map(([name, label]) => (
          <label key={name}>
            {label}
            <input name={name} type="password" minLength={8} autoComplete="new-password" required />
          </label>
        ))}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="btn btn-primary btn-wide" disabled={busy}>
          {busy ? "Please wait…" : "Save password"}
        </button>
      </form>
    </div>
  );
}

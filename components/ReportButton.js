"use client";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getUser, isLive, reportContent } from "../lib/store";

const REASONS = [
  "Selling or asking money for an animal",
  "Fake, spam or advertising",
  "Abusive or harmful",
  "Wrong or misleading details",
  "Something else",
];

// Anyone signed in can report. Several different reports hide the item until it is checked.
export default function ReportButton({ kind, id }) {
  const router = useRouter();
  const pathname = usePathname();
  const [state, setState] = useState("closed"); // closed | open | sending | done
  const [reason, setReason] = useState(REASONS[0]);
  const [error, setError] = useState("");

  if (!isLive) return null;

  async function open() {
    if (await getUser()) return setState("open");
    router.push(`/login/?next=${encodeURIComponent(pathname + window.location.search)}`);
  }

  async function send(event) {
    event.preventDefault();
    setError("");
    setState("sending");
    try {
      await reportContent(kind, id, reason);
      setState("done");
    } catch (err) {
      setError(err.message);
      setState("open");
    }
  }

  if (state === "done") {
    return (
      <p className="success" role="status">
        Thank you. Your report was sent.
      </p>
    );
  }
  if (state === "closed") {
    return (
      <button type="button" className="btn-link" onClick={open}>
        Report this {kind === "spot" ? "sighting" : "story"}
      </button>
    );
  }
  return (
    <form className="form card" onSubmit={send}>
      <label>
        What is wrong?
        <select value={reason} onChange={(e) => setReason(e.target.value)}>
          {REASONS.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="actions">
        <button className="btn btn-primary btn-small" disabled={state === "sending"}>
          {state === "sending" ? "Sending…" : "Send report"}
        </button>
        <button type="button" className="btn-link" onClick={() => setState("closed")}>
          Cancel
        </button>
      </div>
    </form>
  );
}

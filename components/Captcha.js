"use client";
import { useEffect, useRef, useState } from "react";

const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

export const captchaOn = Boolean(siteKey);

// Cloudflare Turnstile bot check. Renders nothing until a site key is configured.
// A token works once: change this component's `key` to get a new one.
export default function Captcha({ onToken }) {
  const box = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!captchaOn) return;
    let widget;
    let gone = false;

    function render() {
      if (gone || widget !== undefined || !window.turnstile) return;
      widget = window.turnstile.render(box.current, {
        sitekey: siteKey,
        callback: onToken,
        "expired-callback": () => onToken(""),
        "error-callback": () => onToken(""),
      });
    }

    let script = document.querySelector(`script[src="${SCRIPT}"]`);
    if (!script) {
      script = document.createElement("script");
      script.src = SCRIPT;
      script.async = true;
      document.head.appendChild(script);
    }
    const fail = () => {
      script.remove();
      setFailed(true);
    };
    script.addEventListener("load", render);
    script.addEventListener("error", fail);
    render();

    return () => {
      gone = true;
      script.removeEventListener("load", render);
      script.removeEventListener("error", fail);
      if (widget !== undefined) window.turnstile.remove(widget);
      onToken("");
    };
  }, [onToken]);

  if (!captchaOn) return null;
  if (failed) {
    return (
      <p className="error" role="alert">
        The security check could not load. Check your internet or ad blocker, then reload.
      </p>
    );
  }
  return <div ref={box} className="captcha" />;
}

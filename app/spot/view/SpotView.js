"use client";
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import BridgeNotice from "../../../components/BridgeNotice";
import ReportButton from "../../../components/ReportButton";
import { Chat, Paw, Phone, Pin } from "../../../components/Icons";
import { isLive, spots } from "../../../lib/store";
import { isId, mapsLink, prettyPhone, telLink, timeAgo, whatsappLink } from "../../../lib/utils";

export default function SpotView() {
  const id = (useSearchParams().get("id") || "").trim();
  const [state, setState] = useState({ status: "loading" });
  const [shown, setShown] = useState(0);
  const [notice, setNotice] = useState("");

  const load = useCallback(() => {
    if (isLive && !isId(id)) return setState({ status: "missing" });
    setState({ status: "loading" });
    spots
      .get(id)
      .then((spot) => setState(spot ? { status: "ready", spot } : { status: "missing" }))
      .catch(() => setState({ status: "error" }));
  }, [id]);

  useEffect(load, [load]);

  if (state.status === "loading") return <p className="state">Loading…</p>;

  if (state.status === "error") {
    return (
      <div className="state">
        <h1>Could not load</h1>
        <p>Check your internet and try again.</p>
        <button className="btn btn-primary" onClick={load}>
          Try again
        </button>
      </div>
    );
  }

  if (state.status === "missing") {
    return (
      <div className="state">
        <h1>This post is not available</h1>
        <p>It may have been removed, or it has been listed for too long.</p>
        <Link href="/spot" className="btn btn-primary">
          See all sightings
        </Link>
      </div>
    );
  }

  const { spot } = state;
  const photos = spot.photos || [];
  const current = photos[shown] || photos[0];
  const adopted = spot.status === "adopted";
  const kind = spot.species.toLowerCase();

  // Sample numbers must never reach a real person.
  const guard = spot.demo
    ? (event) => {
        event.preventDefault();
        setNotice("This is a sample post, so no call or message is sent.");
      }
    : undefined;

  return (
    <article className="scan">
      {spot.demo && <p className="banner">Sample post — this is what a visitor sees.</p>}

      <div className="scan-head">
        {current ? (
          <img className="spot-photo" src={current} alt={`Photo of the ${kind}`} />
        ) : (
          <div className="spot-photo placeholder">
            <Paw />
          </div>
        )}
        {photos.length > 1 && (
          <div className="thumbs">
            {photos.map((photo, index) => (
              <button
                key={index}
                type="button"
                aria-label={`Show photo ${index + 1} of ${photos.length}`}
                aria-pressed={photo === current}
                onClick={() => setShown(index)}
              >
                <img src={photo} alt="" />
              </button>
            ))}
          </div>
        )}
        <h1>{spot.species} spotted</h1>
        <div className="chips">
          <span className="chip">{timeAgo(spot.listed_at)}</span>
          {adopted && <span className="chip good">Found a home</span>}
        </div>
      </div>

      {notice && (
        <p className="toast" role="alert">
          {notice}
        </p>
      )}

      <section className="card">
        <h2>Where it was seen</h2>
        <p>{spot.area}</p>
        {spot.lat != null && (
          <a className="btn btn-ghost" href={mapsLink(spot.lat, spot.lng)} target="_blank" rel="noreferrer">
            <Pin /> Open the place in Maps
          </a>
        )}
        {spot.description && (
          <>
            <h2>What was seen</h2>
            <p className="post-body">{spot.description}</p>
          </>
        )}
      </section>

      {adopted ? (
        <p className="success" role="status">
          This one has found a home. Thank you to everyone who helped.
        </p>
      ) : (
        <section className="card">
          <h2>Want to help or adopt?</h2>
          <p className="muted">
            {spot.poster_name} posted this and can tell you more. CareTag does not pass messages on.
          </p>
          <div className="contacts">
            <div className="contact-row">
              <strong>{spot.poster_name}</strong>
              <span className="muted">{prettyPhone(spot.poster_phone)}</span>
            </div>
            <div className="contact-actions">
              <a className="btn btn-call" href={telLink(spot.poster_phone)} onClick={guard}>
                <Phone /> Call
              </a>
              <a
                className="btn btn-chat"
                href={whatsappLink(
                  spot.poster_phone,
                  `Hello, I saw your CareTag post about the ${kind} near ${spot.area}. Is it still looking for a home?`
                )}
                onClick={guard}
                target="_blank"
                rel="noreferrer"
              >
                <Chat /> WhatsApp
              </a>
            </div>
          </div>
        </section>
      )}

      <section className="card care">
        <h2>Before you adopt</h2>
        <ul>
          <li>The animal is free. Do not pay anyone, and report anyone who asks for money.</li>
          <li>Young animals may be waiting for their mother, so check she is not nearby first.</li>
          <li>Meet in a public place, ask questions, and see a vet soon after.</li>
          <li>CareTag does not check the poster or the animal. You decide for yourself.</li>
        </ul>
      </section>

      <BridgeNotice short />
      {!spot.demo && <ReportButton kind="spot" id={spot.id} />}
      <Link href="/spot" className="btn-link">
        ← All sightings
      </Link>
    </article>
  );
}

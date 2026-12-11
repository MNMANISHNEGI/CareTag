"use client";
import Link from "next/link";
import BridgeNotice from "../../components/BridgeNotice";
import DemoBanner from "../../components/DemoBanner";
import usePaged from "../../components/usePaged";
import { Paw, Pin } from "../../components/Icons";
import { spots } from "../../lib/store";
import { timeAgo } from "../../lib/utils";

export default function SpotList() {
  const { items, more, busy, error, retry, next } = usePaged(spots, "listed_at");

  return (
    <div className="page">
      <DemoBanner />
      <div className="page-head">
        <div>
          <h1>Spot &amp; adopt</h1>
          <p className="muted">
            Puppies and kittens people have spotted on the street. Seen one? Post a photo and the
            place. Want to give one a home? Contact the person who posted.
          </p>
        </div>
        <Link href="/spot/new" className="btn btn-primary">
          + Post a sighting
        </Link>
      </div>

      <BridgeNotice short />

      {error && (
        <div className="error" role="alert">
          {error}{" "}
          <button type="button" className="btn-link" onClick={retry}>
            Try again
          </button>
        </div>
      )}

      {!items && !error && <p className="state">Loading…</p>}

      {items?.length === 0 && (
        <div className="card empty">
          <span className="feature-icon">
            <Paw />
          </span>
          <h2>No sightings yet</h2>
          <p className="muted">Spotted a puppy or kitten that needs a home? Be the first to post.</p>
          <Link href="/spot/new" className="btn btn-primary">
            Post a sighting
          </Link>
        </div>
      )}

      <ul className="grid animals">
        {items?.map((spot) => (
          <li key={spot.id} className={`card animal ${spot.status === "adopted" ? "paused" : ""}`}>
            <Link href={`/spot/view/?id=${spot.id}`} className="card-link">
              {spot.thumb ? (
                <img src={spot.thumb} alt="" />
              ) : (
                <div className="placeholder">
                  <Paw />
                </div>
              )}
              <div className="animal-body">
                <h2>{spot.species}</h2>
                <p className="muted place">
                  <Pin /> {spot.area}
                </p>
                <span className={`chip ${spot.status === "adopted" ? "good" : ""}`}>
                  {spot.status === "adopted" ? "Found a home" : timeAgo(spot.listed_at)}
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      {more && (
        <button type="button" className="btn btn-ghost" onClick={next} disabled={busy}>
          {busy ? "Loading…" : "Show more"}
        </button>
      )}
    </div>
  );
}

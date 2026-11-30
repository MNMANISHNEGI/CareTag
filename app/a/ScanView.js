"use client";
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getByCode } from "../../lib/store";
import { mapsLink, prettyPhone, telLink, whatsappLink } from "../../lib/utils";
import { Chat, Paw, Phone, Pin } from "../../components/Icons";

export default function ScanView() {
  const code = (useSearchParams().get("c") || "").trim().toLowerCase();
  const [state, setState] = useState({ status: "loading" });
  const [place, setPlace] = useState({ status: "idle" });
  const [notice, setNotice] = useState("");
  const [shown, setShown] = useState(0);

  const load = useCallback(() => {
    setState({ status: "loading" });
    getByCode(code)
      .then((animal) => setState(animal ? { status: "ready", animal } : { status: "missing" }))
      .catch(() => setState({ status: "error" }));
  }, [code]);

  useEffect(load, [load]);

  if (state.status === "loading") return <p className="state">Finding this animal…</p>;

  if (state.status === "error") {
    return (
      <div className="state">
        <h1>Could not load</h1>
        <p>Check your internet and try again. A phone number may also be printed on the tag.</p>
        <button className="btn btn-primary" onClick={load}>
          Try again
        </button>
      </div>
    );
  }

  if (state.status === "missing") {
    return (
      <div className="state">
        <h1>This tag is not active</h1>
        <p>
          Check for a phone number printed on the tag. If the animal is hurt, contact a local vet
          or animal rescue group.
        </p>
      </div>
    );
  }

  const { animal } = state;
  const { name } = animal;
  const photos = [animal.photo, ...(animal.more_photos || [])].filter(Boolean);
  const current = photos[shown] || photos[0];

  // Sample numbers must never reach a real person.
  const guard = animal.demo
    ? (event) => {
        event.preventDefault();
        setNotice("This is a sample tag, so no call or message is sent.");
      }
    : undefined;

  function shareLocation() {
    if (!navigator.geolocation) return setPlace({ status: "failed" });
    setPlace({ status: "finding" });
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        setPlace({ status: "found", link: mapsLink(coords.latitude, coords.longitude) }),
      () => setPlace({ status: "failed" }),
      { enableHighAccuracy: true, timeout: 15000 }
    );
  }

  return (
    <article className="scan">
      {animal.demo && <p className="banner">Sample tag — this is what a finder sees.</p>}

      <div className="scan-head">
        {current ? (
          <img className="scan-photo" src={current} alt={`Photo of ${name}`} />
        ) : (
          <div className="scan-photo placeholder">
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
        <h1>Hi, I’m {name}</h1>
        <p className="lead">I’m loved and fed by this neighbourhood. Please help me reach them.</p>
        <p className="hindi" lang="hi">
          अगर मैं घायल हूँ, तो कृपया नीचे दिए गए नंबर पर कॉल करें।
        </p>
        <div className="chips">
          <span className="chip">{animal.species}</span>
          {animal.vaccinated && <span className="chip good">Vaccinated</span>}
          {animal.sterilised && <span className="chip good">Sterilised</span>}
        </div>
      </div>

      {notice && (
        <p className="toast" role="alert">
          {notice}
        </p>
      )}

      <section className="card">
        <h2>Call a caretaker</h2>
        <p className="muted">No answer? Try the next person.</p>
        <ol className="contacts">
          {animal.contacts.map((person, index) => (
            <li key={index}>
              <div>
                <strong>{person.name}</strong>
                <span className="muted">{prettyPhone(person.phone)}</span>
              </div>
              <a className="btn btn-call" href={telLink(person.phone)} onClick={guard}>
                <Phone /> Call
              </a>
              <a
                className="btn btn-chat"
                href={whatsappLink(person.phone, `Hello, I scanned ${name}'s collar tag.`)}
                onClick={guard}
                target="_blank"
                rel="noreferrer"
              >
                <Chat /> WhatsApp
              </a>
            </li>
          ))}
        </ol>
      </section>

      <section className="card">
        <h2>Send where {name} is</h2>
        {place.status !== "found" && (
          <button
            className="btn btn-primary btn-wide"
            onClick={shareLocation}
            disabled={place.status === "finding"}
          >
            <Pin /> {place.status === "finding" ? "Getting location…" : "Get my location"}
          </button>
        )}
        {place.status === "failed" && (
          <p className="error" role="alert">
            Location is not available. Allow location access and try again, or tell the caretaker
            a nearby landmark.
          </p>
        )}
        {place.status === "found" && (
          <div className="send-list">
            <p className="muted">Location ready. Choose who gets it, then press send in WhatsApp.</p>
            {animal.contacts.map((person, index) => (
              <a
                key={index}
                className="btn btn-chat btn-wide"
                href={whatsappLink(
                  person.phone,
                  `I found ${name} and may need your help. Location: ${place.link}`
                )}
                onClick={guard}
                target="_blank"
                rel="noreferrer"
              >
                <Chat /> Send to {person.name}
              </a>
            ))}
          </div>
        )}
      </section>

      <section className="card care">
        <h2>If I’m hurt</h2>
        <ul>
          <li>Stay calm and approach slowly. A hurt animal may bite.</li>
          <li>Don’t move me if I’m badly injured, unless I’m in danger from traffic.</li>
          <li>Don’t give me food or medicine until a caretaker or vet says so.</li>
        </ul>
        {animal.vet_phone && (
          <a className="btn btn-ghost btn-wide" href={telLink(animal.vet_phone)} onClick={guard}>
            <Phone /> Call vet{animal.vet_name ? `: ${animal.vet_name}` : ""}
          </a>
        )}
      </section>

      {(animal.area || animal.description || animal.medical) && (
        <section className="card">
          <h2>About me</h2>
          <dl>
            {animal.area && (
              <>
                <dt>Usually found</dt>
                <dd>{animal.area}</dd>
              </>
            )}
            {animal.description && (
              <>
                <dt>Looks and nature</dt>
                <dd>{animal.description}</dd>
              </>
            )}
            {animal.medical && (
              <>
                <dt>Medical notes</dt>
                <dd>{animal.medical}</dd>
              </>
            )}
          </dl>
        </section>
      )}
    </article>
  );
}

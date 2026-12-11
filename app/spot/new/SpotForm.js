"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import useCaretaker from "../../../components/useCaretaker";
import DemoBanner from "../../../components/DemoBanner";
import BridgeNotice from "../../../components/BridgeNotice";
import PhotoPicker from "../../../components/PhotoPicker";
import { Pin } from "../../../components/Icons";
import { spots } from "../../../lib/store";
import { makeThumb } from "../../../lib/photo";
import { normalisePhone, prettyPhone } from "../../../lib/utils";

const EMPTY = {
  species: "Puppy",
  area: "",
  lat: null,
  lng: null,
  description: "",
  poster_name: "",
  poster_phone: "",
  photos: [],
};

// About 100 metres: enough to find the place, not an exact doorstep.
const round = (n) => Math.round(n * 1000) / 1000;

export default function SpotForm() {
  const user = useCaretaker();
  const router = useRouter();
  const id = useSearchParams().get("id");
  const [spot, setSpot] = useState(null);
  const [notSelling, setNotSelling] = useState(false);
  const [phoneOk, setPhoneOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [adding, setAdding] = useState(false);
  const [place, setPlace] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    setError("");
    if (!id) return setSpot(EMPTY);
    spots
      .getMine(id)
      .then((found) => {
        if (!found) return setError("This post was not found in your list.");
        setSpot({ ...found, poster_phone: prettyPhone(found.poster_phone) });
      })
      .catch((err) => setError(err.message));
  }, [user, id]);

  if (!spot) return <p className="state">{error || "Loading…"}</p>;

  const set = (field, value) => setSpot((s) => ({ ...s, [field]: value }));

  function useMyLocation() {
    if (!navigator.geolocation) return setPlace("Location is not available on this device.");
    setPlace("Finding location…");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setSpot((s) => ({ ...s, lat: round(coords.latitude), lng: round(coords.longitude) }));
        setPlace("");
      },
      () => setPlace("Location is not available. Allow access, or just describe the place above."),
      { enableHighAccuracy: true, timeout: 15000 }
    );
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    const area = spot.area.trim();
    const poster_name = spot.poster_name.trim();
    const poster_phone = normalisePhone(spot.poster_phone);
    if (!spot.photos.length) return setError("Please add at least one photo.");
    if (!area) return setError("Please say where you saw the animal.");
    if (!poster_name || !poster_phone) {
      return setError("Please enter your name and a valid 10-digit mobile number.");
    }

    setBusy(true);
    try {
      const thumb = await makeThumb(spot.photos[0]);
      const saved = await spots.save({
        ...spot,
        area,
        poster_name,
        poster_phone,
        description: spot.description.trim(),
        thumb,
      });
      router.push(`/spot/view/?id=${saved.id}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="narrow">
      <DemoBanner />
      <form className="form" onSubmit={submit}>
        <h1>{id ? "Edit your sighting" : "Post a sighting"}</h1>
        <BridgeNotice short />

        <fieldset className="card">
          <legend>The animal</legend>
          <PhotoPicker photos={spot.photos} onChange={(p) => set("photos", p)} max={3} onBusy={setAdding} />
          <label>
            Animal
            <select value={spot.species} onChange={(e) => set("species", e.target.value)}>
              {["Puppy", "Kitten", "Dog", "Cat", "Other"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            Where did you see it?
            <input
              value={spot.area}
              maxLength={100}
              required
              placeholder="Street, landmark, nearest shop"
              onChange={(e) => set("area", e.target.value)}
            />
          </label>
          {spot.lat == null ? (
            <button type="button" className="btn btn-ghost btn-small" onClick={useMyLocation}>
              <Pin /> Add my current location (optional)
            </button>
          ) : (
            <p className="muted">
              Location added, accurate to about 100 metres.{" "}
              <button
                type="button"
                className="btn-link danger"
                onClick={() => setSpot((s) => ({ ...s, lat: null, lng: null }))}
              >
                Remove location
              </button>
            </p>
          )}
          {place && (
            <p className="muted" role="status">
              {place}
            </p>
          )}
          <label>
            What did you see?
            <textarea
              value={spot.description}
              maxLength={500}
              rows={3}
              placeholder="Colour, size, how many, whether the mother is around, health"
              onChange={(e) => set("description", e.target.value)}
            />
          </label>
        </fieldset>

        <fieldset className="card">
          <legend>How people reach you</legend>
          <div className="two">
            <label>
              Your name
              <input
                value={spot.poster_name}
                maxLength={40}
                required
                autoComplete="name"
                onChange={(e) => set("poster_name", e.target.value)}
              />
            </label>
            <label>
              Mobile number
              <input
                value={spot.poster_phone}
                type="tel"
                maxLength={20}
                required
                autoComplete="tel"
                placeholder="10-digit number"
                onChange={(e) => set("poster_phone", e.target.value)}
              />
            </label>
          </div>
        </fieldset>

        <label className="check consent">
          <input type="checkbox" checked={phoneOk} required onChange={(e) => setPhoneOk(e.target.checked)} />
          I understand that anyone who opens this post can see my name and number.
        </label>
        <label className="check consent">
          <input
            type="checkbox"
            checked={notSelling}
            required
            onChange={(e) => setNotSelling(e.target.checked)}
          />
          I am not selling this animal and will not ask for money for it.
        </label>
        <p className="muted">
          Read how this is used in the{" "}
          <Link href="/privacy" target="_blank">
            privacy page
          </Link>
          . Posts are listed for 45 days, and you can renew, edit or delete them any time.
        </p>

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="btn btn-primary btn-wide" disabled={busy || adding}>
          {busy ? "Posting…" : id ? "Save changes" : "Post sighting"}
        </button>
      </form>
    </div>
  );
}

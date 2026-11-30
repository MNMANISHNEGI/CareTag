"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import useCaretaker from "../../components/useCaretaker";
import DemoBanner from "../../components/DemoBanner";
import { Paw } from "../../components/Icons";
import { getMine, saveAnimal } from "../../lib/store";
import { compressPhoto, MAX_PHOTOS } from "../../lib/photo";
import { normalisePhone, prettyPhone } from "../../lib/utils";

const EMPTY = {
  name: "",
  species: "Dog",
  area: "",
  description: "",
  medical: "",
  vaccinated: false,
  sterilised: false,
  photo: "",
  vet_name: "",
  vet_phone: "",
  contacts: [{ name: "", phone: "" }],
};

export default function AnimalForm() {
  const user = useCaretaker();
  const router = useRouter();
  const code = useSearchParams().get("c");
  const [animal, setAnimal] = useState(null);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [adding, setAdding] = useState(false);
  const [photoNote, setPhotoNote] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    setError("");
    if (!code) {
      setAnimal(EMPTY);
      return;
    }
    getMine(code)
      .then((found) => {
        if (!found) return setError("This animal was not found in your list.");
        setAnimal({
          ...found,
          vet_phone: found.vet_phone && prettyPhone(found.vet_phone),
          contacts: found.contacts.map((c) => ({ ...c, phone: prettyPhone(c.phone) })),
        });
      })
      .catch((err) => setError(err.message));
  }, [user, code]);

  if (!animal) return <p className="state">{error || "Loading…"}</p>;

  const set = (field, value) => setAnimal((a) => ({ ...a, [field]: value }));

  const setContact = (index, field, value) =>
    set(
      "contacts",
      animal.contacts.map((c, i) => (i === index ? { ...c, [field]: value } : c))
    );

  const text = (field, label, props = {}) => (
    <label>
      {label}
      {props.rows ? (
        <textarea value={animal[field]} onChange={(e) => set(field, e.target.value)} {...props} />
      ) : (
        <input value={animal[field]} onChange={(e) => set(field, e.target.value)} {...props} />
      )}
    </label>
  );

  // The first photo is the main one; the rest are stored separately.
  const photos = [animal.photo, ...(animal.more_photos || [])].filter(Boolean);

  const setPhotos = (change) =>
    setAnimal((a) => {
      const [photo = "", ...rest] = change([a.photo, ...(a.more_photos || [])].filter(Boolean));
      const next = { ...a, photo };
      if (rest.length || a.more_photos) next.more_photos = rest;
      return next;
    });

  async function pickPhotos(event) {
    const input = event.target;
    const files = Array.from(input.files);
    input.value = ""; // lets the same file be chosen again
    if (!files.length) return;
    setPhotoNote("");
    setAdding(true);

    const room = MAX_PHOTOS - photos.length;
    const added = [];
    let unreadable = 0;
    for (const file of files.slice(0, room)) {
      try {
        added.push(await compressPhoto(file));
      } catch {
        unreadable += 1;
      }
    }
    // A Set drops a photo that was picked twice.
    setPhotos((list) => [...new Set([...list, ...added])].slice(0, MAX_PHOTOS));
    setAdding(false);

    if (unreadable) {
      setPhotoNote("Some photos could not be read. Please choose JPG or PNG images.");
    } else if (files.length > room) {
      setPhotoNote(`Only ${MAX_PHOTOS} photos are allowed, so the extra ones were left out.`);
    }
  }

  async function submit(event) {
    event.preventDefault();
    setError("");

    const name = animal.name.trim();
    if (!name) return setError("Please enter the animal’s name.");

    const contacts = animal.contacts.map((c) => ({
      name: c.name.trim(),
      phone: normalisePhone(c.phone),
    }));
    if (contacts.some((c) => !c.name || !c.phone)) {
      return setError("Each caretaker needs a name and a valid 10-digit mobile number.");
    }

    const vet_phone = animal.vet_phone.trim() ? normalisePhone(animal.vet_phone) : "";
    if (animal.vet_phone.trim() && !vet_phone) {
      return setError("Please check the vet’s phone number.");
    }

    setBusy(true);
    try {
      const saved = await saveAnimal({ ...animal, name, contacts, vet_phone });
      router.push(code ? "/dashboard/" : `/tag/?c=${saved.code}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="narrow">
      <DemoBanner />
      <form className="form" onSubmit={submit}>
        <h1>{code ? `Edit ${animal.name}` : "New animal tag"}</h1>

        <fieldset className="card">
          <legend>About the animal</legend>
          <div className="photos">
            {photos.map((photo, index) => (
              <figure key={photo}>
                <img src={photo} alt={`Photo ${index + 1}`} />
                <figcaption>
                  {index === 0 ? (
                    <span className="chip good">Main</span>
                  ) : (
                    <button
                      type="button"
                      className="btn-link"
                      aria-label={`Make main photo: number ${index + 1}`}
                      onClick={() =>
                        setPhotos((list) => [photo, ...list.filter((p) => p !== photo)])
                      }
                    >
                      Make main
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn-link danger"
                    aria-label={`Remove photo ${index + 1}`}
                    onClick={() => {
                      setPhotoNote("");
                      setPhotos((list) => list.filter((p) => p !== photo));
                    }}
                  >
                    Remove
                  </button>
                </figcaption>
              </figure>
            ))}
            {photos.length < MAX_PHOTOS && (
              <label className="add-photo">
                <Paw />
                {adding ? "Adding…" : "Add photos"}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={adding}
                  onChange={pickPhotos}
                  className="hidden-input"
                />
              </label>
            )}
          </div>
          <p className="muted" role="status">
            {photoNote ||
              `${photos.length} of ${MAX_PHOTOS} photos. Show the face and any special marks.`}
          </p>
          <div className="two">
            {text("name", "Name", { maxLength: 40, required: true, placeholder: "Minto" })}
            <label>
              Animal
              <select value={animal.species} onChange={(e) => set("species", e.target.value)}>
                {["Dog", "Cat", "Cow", "Other"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>
          {text("area", "Usually found at", { maxLength: 80, placeholder: "Street or landmark" })}
          {text("description", "Looks and nature", {
            maxLength: 300,
            rows: 2,
            placeholder: "Colour, marks, friendly or shy",
          })}
          {text("medical", "Medical notes", {
            maxLength: 300,
            rows: 2,
            placeholder: "Allergies, past injuries, medicines",
          })}
          <div className="checks">
            {["vaccinated", "sterilised"].map((field) => (
              <label key={field} className="check">
                <input
                  type="checkbox"
                  checked={animal[field]}
                  onChange={(e) => set(field, e.target.checked)}
                />
                {field[0].toUpperCase() + field.slice(1)}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="card">
          <legend>Caretakers, in calling order</legend>
          {animal.contacts.map((person, index) => (
            <div key={index} className="two">
              <label>
                Name {index + 1}
                <input
                  value={person.name}
                  maxLength={40}
                  required
                  onChange={(e) => setContact(index, "name", e.target.value)}
                />
              </label>
              <label>
                Mobile number
                <input
                  value={person.phone}
                  type="tel"
                  maxLength={20}
                  required
                  placeholder="10-digit number"
                  onChange={(e) => setContact(index, "phone", e.target.value)}
                />
              </label>
              {animal.contacts.length > 1 && (
                <button
                  type="button"
                  className="btn-link danger"
                  onClick={() =>
                    set("contacts", animal.contacts.filter((_, i) => i !== index))
                  }
                >
                  Remove caretaker {index + 1}
                </button>
              )}
            </div>
          ))}
          {animal.contacts.length < 3 && (
            <button
              type="button"
              className="btn btn-ghost btn-small"
              onClick={() => set("contacts", [...animal.contacts, { name: "", phone: "" }])}
            >
              + Add another caretaker
            </button>
          )}
        </fieldset>

        <fieldset className="card">
          <legend>Vet (optional)</legend>
          <div className="two">
            {text("vet_name", "Clinic or doctor", { maxLength: 60 })}
            {text("vet_phone", "Vet’s phone", { type: "tel", maxLength: 20 })}
          </div>
        </fieldset>

        <label className="check consent">
          <input
            type="checkbox"
            checked={consent}
            required
            onChange={(e) => setConsent(e.target.checked)}
          />
          Everyone listed agrees that anyone who scans the tag can see their name and number.
        </label>
        <p className="muted">
          Read how this information is used in the{" "}
          <Link href="/privacy" target="_blank">
            privacy page
          </Link>
          .
        </p>

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="btn btn-primary btn-wide" disabled={busy || adding}>
          {busy ? "Saving…" : code ? "Save changes" : "Save and get QR tag"}
        </button>
      </form>
    </div>
  );
}

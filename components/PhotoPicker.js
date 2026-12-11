"use client";
import { useState } from "react";
import { Paw } from "./Icons";
import { compressPhoto } from "../lib/photo";

// Choose, remove and reorder photos. The first photo is the main one.
export default function PhotoPicker({ photos, onChange, max, onBusy }) {
  const [adding, setAdding] = useState(false);
  const [note, setNote] = useState("");
  const many = max > 1;

  async function pick(event) {
    const input = event.target;
    const files = Array.from(input.files);
    input.value = ""; // lets the same file be chosen again
    if (!files.length) return;
    setNote("");
    setAdding(true);
    onBusy?.(true);

    const room = max - photos.length;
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
    onChange([...new Set([...photos, ...added])].slice(0, max));
    setAdding(false);
    onBusy?.(false);

    if (unreadable) setNote("Some photos could not be read. Please choose JPG or PNG images.");
    else if (files.length > room) setNote(`Only ${max} photo${many ? "s are" : " is"} allowed, so the extra ones were left out.`);
  }

  return (
    <>
      <div className="photos">
        {photos.map((photo, index) => (
          <figure key={photo}>
            <img src={photo} alt={`Photo ${index + 1}`} />
            <figcaption>
              {many && index === 0 && <span className="chip good">Main</span>}
              {many && index > 0 && (
                <button
                  type="button"
                  className="btn-link"
                  aria-label={`Make main photo: number ${index + 1}`}
                  onClick={() => onChange([photo, ...photos.filter((p) => p !== photo)])}
                >
                  Make main
                </button>
              )}
              <button
                type="button"
                className="btn-link danger"
                aria-label={`Remove photo ${index + 1}`}
                onClick={() => {
                  setNote("");
                  onChange(photos.filter((p) => p !== photo));
                }}
              >
                Remove
              </button>
            </figcaption>
          </figure>
        ))}
        {photos.length < max && (
          <label className="add-photo">
            <Paw />
            {adding ? "Adding…" : many ? "Add photos" : "Add photo"}
            <input
              type="file"
              accept="image/*"
              multiple={many}
              disabled={adding}
              onChange={pick}
              className="hidden-input"
            />
          </label>
        )}
      </div>
      <p className="muted" role="status">
        {note || `${photos.length} of ${max} photo${many ? "s" : ""}.`}
      </p>
    </>
  );
}

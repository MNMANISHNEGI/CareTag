"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import QRCode from "qrcode";
import useCaretaker from "../../components/useCaretaker";
import DemoBanner from "../../components/DemoBanner";
import { getMine } from "../../lib/store";
import { prettyPhone } from "../../lib/utils";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
// Error correction Q keeps the code readable with about a quarter of it scratched or muddy.
const QR_OPTIONS = { errorCorrectionLevel: "Q", margin: 4 };
const COPIES = 12;

export default function TagView() {
  const user = useCaretaker();
  const code = useSearchParams().get("c") || "";
  const [tag, setTag] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    async function build() {
      const animal = await getMine(code);
      if (!animal) throw new Error("This animal was not found in your list.");
      const link = `${window.location.origin}${basePath}/a/?c=${animal.code}`;
      const png = await QRCode.toDataURL(link, { ...QR_OPTIONS, width: 1200 });
      const svg = await QRCode.toString(link, { ...QR_OPTIONS, type: "svg" });
      setTag({
        animal,
        link,
        png,
        svg: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
      });
    }
    build().catch((err) => setError(err.message));
  }, [user, code]);

  if (!tag) return <p className="state">{error || "Making your QR tag…"}</p>;

  const { animal, link, png, svg } = tag;
  const phone = prettyPhone(animal.contacts[0].phone);
  const file = `caretag-${animal.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${animal.code}`;

  return (
    <div className="page">
      <DemoBanner />
      <div className="tag-top no-print">
        <div className="tag-preview">
          <span className="ring" />
          <strong>SCAN IF INJURED</strong>
          <img src={png} alt={`QR code for ${animal.name}`} />
          <span>{animal.name}</span>
          <span className="tag-phone">{phone}</span>
        </div>
        <div className="tag-info">
          <h1>{animal.name}’s tag is ready</h1>
          <p className="muted">Scan it with two or three phones before it goes on the collar.</p>
          <div className="actions">
            <a className="btn btn-primary" href={png} download={`${file}.png`}>
              Download PNG
            </a>
            <a className="btn btn-ghost" href={svg} download={`${file}.svg`}>
              SVG for engraver
            </a>
            <button className="btn btn-ghost" onClick={() => window.print()}>
              Print {COPIES} tags
            </button>
          </div>
          <ul className="tips">
            <li>Keep the QR at least 2.5 cm wide.</li>
            <li>Stainless steel laser engraving lasts longest.</li>
            <li>For stickers, use waterproof paper and cover with clear tape.</li>
            <li>Engrave the backup phone number too.</li>
          </ul>
          <p className="link-line">
            Tag link: <a href={link}>{link}</a>
          </p>
          <Link href="/dashboard" className="btn-link">
            ← Back to my animals
          </Link>
        </div>
      </div>

      <div className="sheet" aria-hidden="true">
        {Array.from({ length: COPIES }, (_, i) => (
          <div key={i} className="sheet-tag">
            <strong>SCAN IF INJURED</strong>
            <img src={png} alt="" />
            <span>{animal.name}</span>
            <span>{phone}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

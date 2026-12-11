import Link from "next/link";
import BridgeNotice from "../components/BridgeNotice";
import { Chat, Paw, Phone, Pin } from "../components/Icons";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const STEPS = [
  ["1", "Register your friend", "Add a photo, a few care notes and up to three people who look after them."],
  ["2", "Get the QR tag", "Download it for an engraver, or print it as a waterproof sticker."],
  ["3", "Help arrives faster", "Anyone who scans the collar can call you or send you the exact spot."],
];

const FEATURES = [
  [<Phone key="i" />, "One-tap call", "No app and no sign-up for the person who finds them."],
  [<Pin key="i" />, "Send location", "The finder shares where the animal is lying right now."],
  [<Chat key="i" />, "A whole team", "If you cannot answer, your neighbour is next on the list."],
];

const MORE = [
  [
    "Spot & adopt",
    "Seen a puppy or kitten on the street? Post a photo and the place. Someone who wants to give a home can contact you. Always free, never for sale.",
    "/spot",
    "See sightings",
  ],
  [
    "Paw-blog",
    "Stories from people and their paw friends, at home or on the street. Share yours.",
    "/paw-blog",
    "Read stories",
  ],
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <p className="eyebrow">
            <Paw /> For community dogs and cats
          </p>
          <h1>
            No home address.
            <br />
            Still <em>someone to call.</em>
          </h1>
          <p className="lead">
            You feed them, you worry about them. Give them a QR collar tag, so anyone who finds
            them hurt can reach you in seconds.
          </p>
          <div className="actions">
            <Link href="/animal" className="btn btn-primary">
              Create a free tag
            </Link>
            <Link href="/a/?c=demo" className="btn btn-ghost">
              See what a scan shows
            </Link>
          </div>
        </div>

        <div className="hero-art" aria-hidden="true">
          <div className="portrait">
            <img src={`${basePath}/minto.svg`} alt="" width="400" height="400" />
          </div>
          <div className="float float-top">
            <span className="dot" /> Minto · Gali No. 4
          </div>
          <div className="float float-bottom">
            <Phone /> Calling caretaker…
          </div>
        </div>
      </section>

      <section className="section">
        <h2>How it works</h2>
        <ol className="grid steps">
          {STEPS.map(([number, title, text]) => (
            <li key={number} className="card">
              <span className="number">{number}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="section">
        <h2>More than a collar</h2>
        <div className="grid more">
          {MORE.map(([title, text, href, action]) => (
            <div key={title} className="card more-card">
              <h3>{title}</h3>
              <p>{text}</p>
              <Link href={href} className="btn btn-ghost">
                {action}
              </Link>
            </div>
          ))}
        </div>
        <BridgeNotice />
      </section>

      <section className="section dark">
        <h2>Built for the moment that matters</h2>
        <div className="grid">
          {FEATURES.map(([icon, title, text]) => (
            <div key={title} className="feature">
              <span className="feature-icon">{icon}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
        <Link href="/animal" className="btn btn-primary">
          Tag your first animal
        </Link>
      </section>
    </>
  );
}

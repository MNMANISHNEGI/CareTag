import Link from "next/link";

// The plain statement of what CareTag is not. Shown on the home page, the Spot pages and the post form.
export default function BridgeNotice({ short = false }) {
  if (short) {
    return (
      <aside className="notice" aria-label="About this noticeboard">
        <p>
          <strong>We never sell or buy animals.</strong> CareTag is only a bridge: people post what
          they spot, and anyone who wants to adopt contacts that person directly. We do not check
          posts, posters or adopters, and we are not responsible for any arrangement between people.{" "}
          <Link href="/terms">Read more</Link>
        </p>
      </aside>
    );
  }
  return (
    <aside className="notice" aria-labelledby="bridge-heading">
      <h2 id="bridge-heading">CareTag is a noticeboard, not an agency</h2>
      <ul>
        <li>
          <strong>We never sell or buy animals.</strong> No money is taken or asked for, and nobody
          should pay for an animal listed here.
        </li>
        <li>
          We are only a bridge. People post an animal they have spotted, and anyone who would like
          to adopt contacts that person directly.
        </li>
        <li>
          We are not a registered adoption agency, rescue, shelter, vet or legal go-between. We do
          not check posts, posters or adopters, and we are not responsible for anything that
          happens between people.
        </li>
        <li>
          If you adopt, meet in a public place, ask questions, and see a vet before you decide.
        </li>
      </ul>
      <p>
        More in the <Link href="/terms">terms</Link>.
      </p>
    </aside>
  );
}

import Link from "next/link";
import { Paw } from "./Icons";

export default function Header() {
  return (
    <header className="header no-print">
      <Link href="/" className="logo">
        <span className="logo-mark">
          <Paw />
        </span>
        CareTag
      </Link>
      <nav aria-label="Main">
        <Link href="/spot" className="nav-link">
          Spot
        </Link>
        <Link href="/paw-blog" className="nav-link">
          Paw-blog
        </Link>
        <Link href="/dashboard" className="nav-link">
          My animals
        </Link>
        <Link href="/animal" className="btn btn-primary btn-small">
          + New tag
        </Link>
      </nav>
    </header>
  );
}

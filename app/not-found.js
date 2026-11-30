import Link from "next/link";

export default function NotFound() {
  return (
    <div className="state">
      <h1>Page not found</h1>
      <p>If you scanned a tag, check for a phone number printed on it.</p>
      <Link href="/" className="btn btn-primary">
        Go home
      </Link>
    </div>
  );
}

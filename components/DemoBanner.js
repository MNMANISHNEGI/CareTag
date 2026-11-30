import { isLive } from "../lib/store";

export default function DemoBanner() {
  if (isLive) return null;
  return (
    <p className="banner no-print" role="status">
      <strong>Demo mode.</strong> Animals are saved only in this browser, so other phones cannot
      open their tags yet. Do not print or engrave a real collar tag until the database is
      connected.
    </p>
  );
}

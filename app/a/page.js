import { Suspense } from "react";
import ScanView from "./ScanView";

export const metadata = {
  title: "You found a tagged animal — CareTag",
  robots: { index: false, follow: false },
};

export default function ScanPage() {
  return (
    <Suspense fallback={<p className="state">Loading…</p>}>
      <ScanView />
    </Suspense>
  );
}

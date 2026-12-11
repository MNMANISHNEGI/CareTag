import { Suspense } from "react";
import SpotView from "./SpotView";

export const metadata = { title: "Spotted animal — CareTag" };

export default function SpotViewPage() {
  return (
    <Suspense fallback={<p className="state">Loading…</p>}>
      <SpotView />
    </Suspense>
  );
}

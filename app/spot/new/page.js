import { Suspense } from "react";
import SpotForm from "./SpotForm";

export const metadata = {
  title: "Post a sighting — CareTag",
  robots: { index: false, follow: false },
};

export default function NewSpotPage() {
  return (
    <Suspense fallback={<p className="state">Loading…</p>}>
      <SpotForm />
    </Suspense>
  );
}

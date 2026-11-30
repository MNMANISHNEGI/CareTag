import { Suspense } from "react";
import AnimalForm from "./AnimalForm";

export default function AnimalPage() {
  return (
    <Suspense fallback={<p className="state">Loading…</p>}>
      <AnimalForm />
    </Suspense>
  );
}

import { Suspense } from "react";
import TagView from "./TagView";

export default function TagPage() {
  return (
    <Suspense fallback={<p className="state">Loading…</p>}>
      <TagView />
    </Suspense>
  );
}

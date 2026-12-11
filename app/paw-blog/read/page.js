import { Suspense } from "react";
import PostView from "./PostView";

export const metadata = { title: "Paw-blog story — CareTag" };

export default function ReadPage() {
  return (
    <Suspense fallback={<p className="state">Loading…</p>}>
      <PostView />
    </Suspense>
  );
}

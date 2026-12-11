import { Suspense } from "react";
import PostForm from "./PostForm";

export const metadata = {
  title: "Write a story — CareTag",
  robots: { index: false, follow: false },
};

export default function WritePage() {
  return (
    <Suspense fallback={<p className="state">Loading…</p>}>
      <PostForm />
    </Suspense>
  );
}

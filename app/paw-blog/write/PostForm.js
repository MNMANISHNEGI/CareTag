"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import useCaretaker from "../../../components/useCaretaker";
import DemoBanner from "../../../components/DemoBanner";
import PhotoPicker from "../../../components/PhotoPicker";
import { posts } from "../../../lib/store";
import { makeThumb } from "../../../lib/photo";

const EMPTY = { author: "", title: "", body: "", photo: "" };

export default function PostForm() {
  const user = useCaretaker();
  const router = useRouter();
  const id = useSearchParams().get("id");
  const [post, setPost] = useState(null);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    setError("");
    if (!id) return setPost(EMPTY);
    posts
      .getMine(id)
      .then((found) => (found ? setPost(found) : setError("This story was not found in your list.")))
      .catch((err) => setError(err.message));
  }, [user, id]);

  if (!post) return <p className="state">{error || "Loading…"}</p>;

  const set = (field, value) => setPost((p) => ({ ...p, [field]: value }));

  async function submit(event) {
    event.preventDefault();
    setError("");
    const author = post.author.trim();
    const title = post.title.trim();
    const body = post.body.trim();
    if (!author || !title || !body) return setError("Please fill in your name, a title and the story.");

    setBusy(true);
    try {
      const thumb = post.photo ? await makeThumb(post.photo) : "";
      const saved = await posts.save({ ...post, author, title, body, thumb });
      router.push(`/paw-blog/read/?id=${saved.id}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="narrow">
      <DemoBanner />
      <form className="form" onSubmit={submit}>
        <h1>{id ? "Edit your story" : "Write a story"}</h1>
        <p className="muted">
          Tell us about your dog, your cat, or the community animal your street loves. Stories are
          public and appear with the name you enter below.
        </p>

        <fieldset className="card">
          <legend>Your story</legend>
          <label>
            Title
            <input
              value={post.title}
              maxLength={100}
              required
              placeholder="How Minto found his people"
              onChange={(e) => set("title", e.target.value)}
            />
          </label>
          <label>
            Story
            <textarea
              value={post.body}
              maxLength={4000}
              rows={12}
              required
              placeholder="Write it however you like."
              onChange={(e) => set("body", e.target.value)}
            />
          </label>
          <p className="muted">{post.body.length} of 4000 letters</p>
          <label>
            Your name, shown with the story
            <input
              value={post.author}
              maxLength={40}
              required
              autoComplete="name"
              onChange={(e) => set("author", e.target.value)}
            />
          </label>
        </fieldset>

        <fieldset className="card">
          <legend>A photo (optional)</legend>
          <PhotoPicker
            photos={post.photo ? [post.photo] : []}
            onChange={(list) => set("photo", list[0] || "")}
            max={1}
            onBusy={setAdding}
          />
        </fieldset>

        <label className="check consent">
          <input type="checkbox" checked={consent} required onChange={(e) => setConsent(e.target.checked)} />
          This story is mine to share. It has no phone numbers or addresses, and it is not an
          advertisement or an offer to sell an animal.
        </label>
        <p className="muted">
          Anyone can read stories. See the{" "}
          <Link href="/terms" target="_blank">
            terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" target="_blank">
            privacy page
          </Link>
          .
        </p>

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="btn btn-primary btn-wide" disabled={busy || adding}>
          {busy ? "Publishing…" : id ? "Save changes" : "Publish story"}
        </button>
      </form>
    </div>
  );
}

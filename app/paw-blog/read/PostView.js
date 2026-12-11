"use client";
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import ReportButton from "../../../components/ReportButton";
import { isLive, posts } from "../../../lib/store";
import { isId, timeAgo } from "../../../lib/utils";

export default function PostView() {
  const id = (useSearchParams().get("id") || "").trim();
  const [state, setState] = useState({ status: "loading" });

  const load = useCallback(() => {
    if (isLive && !isId(id)) return setState({ status: "missing" });
    setState({ status: "loading" });
    posts
      .get(id)
      .then((post) => setState(post ? { status: "ready", post } : { status: "missing" }))
      .catch(() => setState({ status: "error" }));
  }, [id]);

  useEffect(load, [load]);

  if (state.status === "loading") return <p className="state">Loading…</p>;

  if (state.status === "error") {
    return (
      <div className="state">
        <h1>Could not load</h1>
        <p>Check your internet and try again.</p>
        <button className="btn btn-primary" onClick={load}>
          Try again
        </button>
      </div>
    );
  }

  if (state.status === "missing") {
    return (
      <div className="state">
        <h1>This story is not available</h1>
        <p>It may have been removed.</p>
        <Link href="/paw-blog" className="btn btn-primary">
          Read other stories
        </Link>
      </div>
    );
  }

  const { post } = state;
  return (
    <div className="narrow">
      <article className="card prose story">
        {post.demo && <p className="banner">Sample story.</p>}
        <h1>{post.title}</h1>
        <p className="muted">
          By {post.author} · {timeAgo(post.created_at)}
        </p>
        {post.photo && <img className="story-photo" src={post.photo} alt="" />}
        {/* Plain text only: line breaks are kept, nothing is treated as code or links. */}
        <p className="post-body">{post.body}</p>
      </article>
      {!post.demo && <ReportButton kind="post" id={post.id} />}
      <div className="actions">
        <Link href="/paw-blog/write" className="btn btn-primary btn-small">
          Write your own
        </Link>
        <Link href="/paw-blog" className="btn-link">
          ← All stories
        </Link>
      </div>
    </div>
  );
}

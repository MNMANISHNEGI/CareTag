"use client";
import Link from "next/link";
import DemoBanner from "../../components/DemoBanner";
import usePaged from "../../components/usePaged";
import { Paw } from "../../components/Icons";
import { posts } from "../../lib/store";
import { timeAgo } from "../../lib/utils";

export default function BlogList() {
  const { items, more, busy, error, retry, next } = usePaged(posts, "created_at");

  return (
    <div className="page">
      <DemoBanner />
      <div className="page-head">
        <div>
          <h1>Paw-blog</h1>
          <p className="muted">
            Stories from people and their paw friends. A pet at home, a dog on your street, a rescue,
            a funny moment. Anything you would like to share.
          </p>
        </div>
        <Link href="/paw-blog/write" className="btn btn-primary">
          + Write a story
        </Link>
      </div>

      {error && (
        <div className="error" role="alert">
          {error}{" "}
          <button type="button" className="btn-link" onClick={retry}>
            Try again
          </button>
        </div>
      )}

      {!items && !error && <p className="state">Loading…</p>}

      {items?.length === 0 && (
        <div className="card empty">
          <span className="feature-icon">
            <Paw />
          </span>
          <h2>No stories yet</h2>
          <p className="muted">Be the first to share a story about your paw friend.</p>
          <Link href="/paw-blog/write" className="btn btn-primary">
            Write a story
          </Link>
        </div>
      )}

      <ul className="grid animals">
        {items?.map((post) => (
          <li key={post.id} className="card animal">
            <Link href={`/paw-blog/read/?id=${post.id}`} className="card-link">
              {post.thumb ? (
                <img src={post.thumb} alt="" />
              ) : (
                <div className="placeholder">
                  <Paw />
                </div>
              )}
              <div className="animal-body">
                <h2>{post.title}</h2>
                <p className="muted">{post.excerpt}</p>
                <span className="chip">
                  {post.author} · {timeAgo(post.created_at)}
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      {more && (
        <button type="button" className="btn btn-ghost" onClick={next} disabled={busy}>
          {busy ? "Loading…" : "Show more"}
        </button>
      )}
    </div>
  );
}

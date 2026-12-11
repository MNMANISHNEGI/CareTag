"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Paw } from "./Icons";
import { posts, renewSpot, spots } from "../lib/store";
import { timeAgo } from "../lib/utils";

const DAY = 86400000;

// The signed-in person's own sightings and stories, with the actions they need.
export default function MyPosts() {
  const [data, setData] = useState({ spots: null, posts: null });
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const [mySpots, myPosts] = await Promise.all([spots.mine(), posts.mine()]);
      setData({ spots: mySpots, posts: myPosts });
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function run(action) {
    setError("");
    try {
      await action();
      await refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  const confirmThen = (text, action) => window.confirm(text) && run(action);
  const thumb = (src) =>
    src ? <img src={src} alt="" /> : <span className="placeholder"><Paw /></span>;

  return (
    <>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <section className="my-section" aria-labelledby="my-spots">
        <div className="page-head">
          <h2 id="my-spots">My sightings</h2>
          <Link href="/spot/new" className="btn btn-ghost btn-small">
            + Post a sighting
          </Link>
        </div>
        {data.spots?.length === 0 && (
          <p className="muted">You have not posted any sightings. They appear on Spot &amp; adopt.</p>
        )}
        <ul className="rows">
          {data.spots?.map((spot) => {
            const expired = Date.now() - new Date(spot.listed_at).getTime() > 45 * DAY;
            const canRenew = Date.now() - new Date(spot.listed_at).getTime() > DAY;
            const adopted = spot.status === "adopted";
            return (
              <li key={spot.id} className="card row">
                {thumb(spot.thumb)}
                <div className="row-body">
                  <strong>{spot.species}</strong>
                  <span className="muted">
                    {spot.area} · {timeAgo(spot.listed_at)}
                  </span>
                  <span className="chips">
                    {adopted && <span className="chip good">Found a home</span>}
                    {spot.hidden && <span className="chip bad">Hidden after reports</span>}
                    {expired && !adopted && <span className="chip">Not listed: renew to show again</span>}
                  </span>
                  <div className="actions">
                    <Link className="btn-link" href={`/spot/view/?id=${spot.id}`}>
                      View
                    </Link>
                    <Link className="btn-link" href={`/spot/new/?id=${spot.id}`}>
                      Edit
                    </Link>
                    <button
                      className="btn-link"
                      onClick={() => run(() => spots.update(spot.id, { status: adopted ? "open" : "adopted" }))}
                    >
                      {adopted ? "Mark as still looking" : "Mark as adopted"}
                    </button>
                    {canRenew && (
                      <button className="btn-link" onClick={() => run(() => renewSpot(spot.id))}>
                        Renew
                      </button>
                    )}
                    <button
                      className="btn-link danger"
                      onClick={() => confirmThen("Delete this sighting for good?", () => spots.remove(spot.id))}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="my-section" aria-labelledby="my-stories">
        <div className="page-head">
          <h2 id="my-stories">My stories</h2>
          <Link href="/paw-blog/write" className="btn btn-ghost btn-small">
            + Write a story
          </Link>
        </div>
        {data.posts?.length === 0 && (
          <p className="muted">You have not written any stories. They appear on the Paw-blog.</p>
        )}
        <ul className="rows">
          {data.posts?.map((post) => (
            <li key={post.id} className="card row">
              {thumb(post.thumb)}
              <div className="row-body">
                <strong>{post.title}</strong>
                <span className="muted">{timeAgo(post.created_at)}</span>
                {post.hidden && (
                  <span className="chips">
                    <span className="chip bad">Hidden after reports</span>
                  </span>
                )}
                <div className="actions">
                  <Link className="btn-link" href={`/paw-blog/read/?id=${post.id}`}>
                    Read
                  </Link>
                  <Link className="btn-link" href={`/paw-blog/write/?id=${post.id}`}>
                    Edit
                  </Link>
                  <button
                    className="btn-link danger"
                    onClick={() => confirmThen("Delete this story for good?", () => posts.remove(post.id))}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

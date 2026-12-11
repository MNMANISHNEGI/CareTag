"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import useCaretaker from "../../components/useCaretaker";
import DemoBanner from "../../components/DemoBanner";
import MyPosts from "../../components/MyPosts";
import { Paw } from "../../components/Icons";
import { isLive, listMine, removeAnimal, setActive, signOut } from "../../lib/store";

export default function Dashboard() {
  const user = useCaretaker();
  const router = useRouter();
  const [animals, setAnimals] = useState(null);
  const [error, setError] = useState("");

  const refresh = useCallback(
    () =>
      listMine()
        .then(setAnimals)
        .catch((err) => setError(err.message)),
    []
  );

  useEffect(() => {
    if (user) refresh();
  }, [user, refresh]);

  async function run(action) {
    setError("");
    try {
      await action();
      await refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  function remove(animal) {
    if (window.confirm(`Delete ${animal.name} for good? The collar tag will stop working.`)) {
      run(() => removeAnimal(animal.code));
    }
  }

  async function leave() {
    await signOut();
    router.push("/");
  }

  if (!user) return <p className="state">Loading…</p>;

  return (
    <div className="page">
      <DemoBanner />
      <div className="page-head">
        <div>
          <h1>My animals</h1>
          {isLive && (
            <p className="muted">
              {user.email} ·{" "}
              <Link href="/reset" className="btn-link">
                Change password
              </Link>{" "}
              ·{" "}
              <button className="btn-link" onClick={leave}>
                Sign out
              </button>
            </p>
          )}
        </div>
        <Link href="/animal" className="btn btn-primary">
          + Add animal
        </Link>
      </div>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {!animals && !error && <p className="state">Loading…</p>}

      {animals?.length === 0 && (
        <div className="card empty">
          <span className="feature-icon">
            <Paw />
          </span>
          <h2>No animals yet</h2>
          <p className="muted">Add the first friend you look after. It takes about two minutes.</p>
          <Link href="/animal" className="btn btn-primary">
            Create a tag
          </Link>
        </div>
      )}

      <ul className="grid animals">
        {animals?.map((animal) => (
          <li key={animal.code} className={`card animal ${animal.active ? "" : "paused"}`}>
            {animal.photo ? (
              <img src={animal.photo} alt="" />
            ) : (
              <div className="placeholder">
                <Paw />
              </div>
            )}
            <div className="animal-body">
              <h2>{animal.name}</h2>
              <p className="muted">{animal.area || animal.species}</p>
              <span className={`chip ${animal.active ? "good" : ""}`}>
                {animal.active ? "Tag active" : "Tag paused"}
              </span>
              <div className="actions">
                <Link className="btn btn-primary btn-small" href={`/tag/?c=${animal.code}`}>
                  QR tag
                </Link>
                <Link className="btn btn-ghost btn-small" href={`/animal/?c=${animal.code}`}>
                  Edit
                </Link>
                {animal.active && (
                  <Link className="btn btn-ghost btn-small" href={`/a/?c=${animal.code}`}>
                    Preview
                  </Link>
                )}
              </div>
              <div className="actions">
                <button
                  className="btn-link"
                  onClick={() => run(() => setActive(animal.code, !animal.active))}
                >
                  {animal.active ? "Pause tag" : "Turn tag on"}
                </button>
                <button className="btn-link danger" onClick={() => remove(animal)}>
                  Delete
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <MyPosts />
    </div>
  );
}

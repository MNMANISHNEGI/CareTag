"use client";
import { useCallback, useEffect, useState } from "react";
import { PAGE_SIZE } from "../lib/store";

// Loads a public list page by page: newest first, "Show more" continues after the last item.
export default function usePaged(board, sortKey) {
  const [items, setItems] = useState(null);
  const [more, setMore] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(
    (before) => {
      setBusy(true);
      setError("");
      board
        .list(before)
        .then((rows) => {
          setItems((current) => (before ? [...current, ...rows] : rows));
          setMore(rows.length >= PAGE_SIZE);
        })
        .catch(() => setError("Could not load. Check your internet and try again."))
        .finally(() => setBusy(false));
    },
    [board]
  );

  useEffect(() => load(), [load]);

  return {
    items,
    more,
    busy,
    error,
    retry: () => load(),
    next: () => load(items[items.length - 1][sortKey]),
  };
}

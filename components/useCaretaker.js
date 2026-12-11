"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getUser } from "../lib/store";

// Sends visitors who are not signed in to the login page, which brings them back afterwards.
export default function useCaretaker() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(null);

  useEffect(() => {
    getUser().then((u) =>
      u
        ? setUser(u)
        : router.replace(`/login/?next=${encodeURIComponent(pathname + window.location.search)}`)
    );
  }, [router, pathname]);

  return user;
}

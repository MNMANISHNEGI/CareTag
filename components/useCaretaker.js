"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUser } from "../lib/store";

// Sends visitors who are not signed in to the login page.
export default function useCaretaker() {
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    getUser().then((u) => (u ? setUser(u) : router.replace("/login/")));
  }, [router]);

  return user;
}

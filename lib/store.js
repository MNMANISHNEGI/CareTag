// One data interface, two backends:
//  - Supabase (real, shared between all phones) when keys are configured
//  - this browser's localStorage (demo mode) otherwise
import { createClient } from "@supabase/supabase-js";
import { newCode } from "./utils";
import { DEMO_ANIMAL } from "./demo";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isLive = Boolean(url && key);

let client;
const db = () => (client ??= createClient(url, key));

const LOCAL_KEY = "caretag.animals";
const readLocal = () => JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]");
const writeLocal = (list) => localStorage.setItem(LOCAL_KEY, JSON.stringify(list));

const unwrap = ({ data, error }) => {
  if (error) throw new Error(error.message);
  return data;
};

export async function getUser() {
  if (!isLive) return { email: "demo mode" };
  const { data } = await db().auth.getSession();
  return data.session?.user ?? null;
}

// captchaToken is only needed when bot protection is switched on.
export async function signIn(email, password, captchaToken) {
  unwrap(
    await db().auth.signInWithPassword({ email, password, options: { captchaToken } })
  );
}

// Returns true if signed in at once, false if the email must be confirmed first.
export async function signUp(email, password, redirectTo, captchaToken) {
  const data = unwrap(
    await db().auth.signUp({
      email,
      password,
      options: { emailRedirectTo: redirectTo, captchaToken },
    })
  );
  return Boolean(data.session);
}

export async function requestPasswordReset(email, redirectTo, captchaToken) {
  unwrap(await db().auth.resetPasswordForEmail(email, { redirectTo, captchaToken }));
}

// Works for a signed-in caretaker, including one who arrived through a reset link.
export async function updatePassword(password) {
  unwrap(await db().auth.updateUser({ password }));
}

export async function signOut() {
  if (isLive) await db().auth.signOut();
}

// Used by the public scan page.
export async function getByCode(code) {
  if (code === DEMO_ANIMAL.code) return DEMO_ANIMAL;
  if (!/^[a-z0-9]{8}$/.test(code)) return null;
  if (!isLive) return readLocal().find((a) => a.code === code && a.active) ?? null;
  return unwrap(await db().rpc("get_animal", { p_code: code }));
}

export async function listMine() {
  if (!isLive) return readLocal();
  // Only what the list shows, so extra photos are not downloaded here.
  return unwrap(
    await db()
      .from("animals")
      .select("code, name, species, area, photo, active")
      .order("created_at", { ascending: false })
  );
}

export async function getMine(code) {
  if (!isLive) return readLocal().find((a) => a.code === code) ?? null;
  return unwrap(await db().from("animals").select("*").eq("code", code).maybeSingle());
}

export async function saveAnimal(animal) {
  if (!isLive) {
    const list = readLocal();
    const saved = animal.code ? animal : { ...animal, code: newCode(), active: true };
    const index = list.findIndex((a) => a.code === saved.code);
    if (index >= 0) list[index] = saved;
    else list.unshift(saved);
    writeLocal(list);
    return saved;
  }
  const { id, owner_id, created_at, code, ...fields } = animal;
  const table = db().from("animals");
  const query = code
    ? table.update(fields).eq("code", code)
    : table.insert({ ...fields, code: newCode() });
  return unwrap(await query.select().single());
}

export async function setActive(code, active) {
  if (!isLive) {
    writeLocal(readLocal().map((a) => (a.code === code ? { ...a, active } : a)));
    return;
  }
  unwrap(await db().from("animals").update({ active }).eq("code", code));
}

export async function removeAnimal(code) {
  if (!isLive) {
    writeLocal(readLocal().filter((a) => a.code !== code));
    return;
  }
  unwrap(await db().from("animals").delete().eq("code", code));
}

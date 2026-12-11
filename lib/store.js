// One data interface, two backends:
//  - Supabase (real, shared between all phones) when keys are configured
//  - this browser's localStorage (demo mode) otherwise
import { createClient } from "@supabase/supabase-js";
import { newCode } from "./utils";
import { DEMO_ANIMAL, DEMO_POST, DEMO_SPOT } from "./demo";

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

// ---------------------------------------------------------------------------
// Spot & adopt (sightings) and Paw-blog (stories). Both work the same way:
// anyone can read through public functions; signed-in authors manage their own.
// ---------------------------------------------------------------------------
export const PAGE_SIZE = 12;

const pick = (object, keys) => Object.fromEntries(keys.map((k) => [k, object[k]]));

function board({ name, listRpc, getRpc, mineColumns, fields, sortKey, sample }) {
  const key = `caretag.${name}`;
  const read = () => JSON.parse(localStorage.getItem(key) || "[]");
  const write = (list) => localStorage.setItem(key, JSON.stringify(list));
  const table = () => db().from(name);

  return {
    // One page, newest first. Pass the last item's date to get the next page.
    async list(before) {
      if (!isLive) {
        return [sample, ...read()]
          .filter((item) => !before || item[sortKey] < before)
          .sort((a, b) => (a[sortKey] < b[sortKey] ? 1 : -1))
          .slice(0, PAGE_SIZE);
      }
      return unwrap(await db().rpc(listRpc, { p_before: before || null, p_limit: PAGE_SIZE }));
    },
    async get(id) {
      if (!isLive) return (id === "demo" ? sample : read().find((item) => item.id === id)) ?? null;
      return unwrap(await db().rpc(getRpc, { p_id: id }));
    },
    async mine() {
      if (!isLive) return read();
      return unwrap(await table().select(mineColumns).order(sortKey, { ascending: false }));
    },
    async getMine(id) {
      if (!isLive) return read().find((item) => item.id === id) ?? null;
      return unwrap(await table().select("*").eq("id", id).maybeSingle());
    },
    async save(item) {
      const values = pick(item, fields);
      if (!isLive) {
        const list = read();
        const index = list.findIndex((x) => x.id === item.id);
        if (index >= 0) {
          list[index] = { ...list[index], ...values };
          write(list);
          return list[index];
        }
        const now = new Date().toISOString();
        const saved = { ...values, id: crypto.randomUUID(), status: "open", hidden: false, [sortKey]: now };
        write([saved, ...list]);
        return saved;
      }
      const query = item.id ? table().update(values).eq("id", item.id) : table().insert(values);
      return unwrap(await query.select().single());
    },
    async update(id, changes) {
      if (!isLive) {
        write(read().map((x) => (x.id === id ? { ...x, ...changes } : x)));
        return;
      }
      unwrap(await table().update(changes).eq("id", id));
    },
    async remove(id) {
      if (!isLive) {
        write(read().filter((x) => x.id !== id));
        return;
      }
      unwrap(await table().delete().eq("id", id));
    },
  };
}

export const spots = board({
  name: "spots",
  listRpc: "list_spots",
  getRpc: "get_spot",
  mineColumns: "id, species, area, status, hidden, thumb, listed_at",
  fields: ["species", "area", "lat", "lng", "description", "poster_name", "poster_phone", "photos", "thumb"],
  sortKey: "listed_at",
  sample: DEMO_SPOT,
});

export const posts = board({
  name: "posts",
  listRpc: "list_posts",
  getRpc: "get_post",
  mineColumns: "id, title, author, hidden, thumb, created_at",
  fields: ["author", "title", "body", "photo", "thumb"],
  sortKey: "created_at",
  sample: DEMO_POST,
});

// Puts a sighting back at the top of the list (allowed once a day).
export async function renewSpot(id) {
  if (!isLive) {
    await spots.update(id, { listed_at: new Date().toISOString() });
    return;
  }
  unwrap(await db().rpc("renew_spot", { p_id: id }));
}

// kind is "spot" or "post". Three different people reporting hides the item.
export async function reportContent(kind, id, reason) {
  if (!isLive) return;
  const { error } = await db().from("reports").insert({ kind, target: id, reason: reason.slice(0, 200) });
  if (error && !/duplicate|unique/i.test(error.message)) throw new Error(error.message);
}

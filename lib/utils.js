// Pure helpers (covered by test/utils.test.mjs).

// No 0/o, 1/l/i: codes may have to be typed by hand from a scratched tag.
const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

export function newCode(length = 8) {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

// Returns digits with country code (India by default), or "" if the number is not usable.
export function normalisePhone(input) {
  const raw = String(input || "").trim();
  if (/[^\d\s()+.-]/.test(raw)) return "";
  let digits = raw.replace(/\D/g, "");
  if (raw.startsWith("+")) return digits.length >= 10 && digits.length <= 15 ? digits : "";
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  if (digits.length === 10) return "91" + digits;
  if (digits.length === 12 && digits.startsWith("91")) return digits;
  return "";
}

export function prettyPhone(digits) {
  if (digits.length === 12 && digits.startsWith("91")) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return "+" + digits;
}

export const telLink = (digits) => `tel:+${digits}`;

export const whatsappLink = (digits, text) =>
  `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;

export const mapsLink = (lat, lng) =>
  `https://maps.google.com/?q=${lat.toFixed(6)},${lng.toFixed(6)}`;

export const isId = (value) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value || "");

// "3 days ago" for recent items, a plain date for older ones.
export function timeAgo(value, now = Date.now()) {
  const minutes = Math.floor((now - new Date(value).getTime()) / 60000);
  if (!(minutes >= 0)) return "";
  if (minutes < 2) return "just now";
  if (minutes < 60) return `${minutes} minutes ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  return new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

// Where to go after signing in. Only a page of this site is accepted, never another address.
export function safeNext(path) {
  const ok = typeof path === "string" && !path.startsWith("//") &&
    /^\/[A-Za-z0-9\-_/]*(\?[A-Za-z0-9\-_=&%.]*)?$/.test(path);
  return ok ? path : "/dashboard/";
}

import test from "node:test";
import assert from "node:assert/strict";
import { newCode, normalisePhone, prettyPhone, whatsappLink, mapsLink } from "../lib/utils.js";

test("codes are 8 safe characters and differ", () => {
  const codes = new Set(Array.from({ length: 500 }, () => newCode()));
  assert.equal(codes.size, 500);
  for (const c of codes) assert.match(c, /^[a-hj-km-np-z2-9]{8}$/);
});

test("Indian numbers get the country code", () => {
  for (const n of ["98765 43210", "09876543210", "+91 98765-43210", "919876543210"]) {
    assert.equal(normalisePhone(n), "919876543210", n);
  }
});

test("international numbers need a plus", () => {
  assert.equal(normalisePhone("+44 7700 900123"), "447700900123");
});

test("bad numbers are rejected", () => {
  for (const n of ["", "12345", "abc9876543210", "123456789012345678"]) {
    assert.equal(normalisePhone(n), "", n);
  }
});

test("links are built correctly", () => {
  assert.equal(prettyPhone("919876543210"), "+91 98765 43210");
  assert.equal(
    whatsappLink("919876543210", "Hi & bye"),
    "https://wa.me/919876543210?text=Hi%20%26%20bye"
  );
  assert.equal(mapsLink(28.6, 77.2), "https://maps.google.com/?q=28.600000,77.200000");
});

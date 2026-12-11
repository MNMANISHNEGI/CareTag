import test from "node:test";
import assert from "node:assert/strict";
import {
  newCode, normalisePhone, prettyPhone, whatsappLink, mapsLink, isId, timeAgo, safeNext,
} from "../lib/utils.js";

test("ids are recognised", () => {
  assert.ok(isId("123e4567-e89b-12d3-a456-426614174000"));
  for (const v of ["", "demo", "123", "123e4567-e89b-12d3-a456-42661417400g", null]) assert.ok(!isId(v), String(v));
});

test("time is shown in plain words", () => {
  const now = Date.parse("2026-12-12T12:00:00Z");
  const ago = (ms) => timeAgo(new Date(now - ms).toISOString(), now);
  assert.equal(ago(30 * 1000), "just now");
  assert.equal(ago(10 * 60000), "10 minutes ago");
  assert.equal(ago(60 * 60000), "1 hour ago");
  assert.equal(ago(5 * 3600000), "5 hours ago");
  assert.equal(ago(24 * 3600000), "1 day ago");
  assert.equal(ago(9 * 86400000), "9 days ago");
  assert.equal(timeAgo("not a date", now), "");
});

test("only pages of this site are accepted after sign-in", () => {
  for (const ok of ["/spot/new/", "/paw-blog/write/?id=123e4567-e89b", "/dashboard/"]) assert.equal(safeNext(ok), ok);
  for (const bad of ["//evil.com", "https://evil.com", "/\\evil", "javascript:alert(1)", "", null, "/a b", "/x?y=<script>"]) {
    assert.equal(safeNext(bad), "/dashboard/", String(bad));
  }
});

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

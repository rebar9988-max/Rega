import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CATEGORIES } from "../prisma/seed-data/categories";
import { LOCALES } from "../src/config/locales";
import { SERVICES, SERVICE_KEYS, canMove, isServiceKey, PROJECT_STATUSES } from "../src/features/projects/config";
import { projectCopy, projectAdminCopy, SERVICE_ORDER } from "../src/features/projects/i18n";
import { cleanText, inspirationSchema, parseBudgetCents, projectSchema, roundCoord } from "../src/features/projects/validate";

const base = { service: "plumbers", title: "Fix the kitchen tap", description: "", locale: "ckb" };

test("the 18 requested services exist and map onto the EXISTING category tree", () => {
  assert.equal(SERVICES.length, 18);
  assert.equal(new Set(SERVICE_KEYS).size, 18);
  const keys = new Set(CATEGORIES.map((c) => c.key));
  for (const s of SERVICES) assert.ok(s.category === null || keys.has(s.category), `${s.key} -> unknown category ${s.category}`);
  assert.deepEqual([...SERVICE_ORDER].sort(), [...SERVICE_KEYS].sort());
  assert.ok(isServiceKey("roofing") && !isServiceKey("nope"));
});

test("every service and status has a label in Sorani, English and German; other languages fall back to English", () => {
  for (const l of ["ckb", "en", "de"] as const) {
    const c = projectCopy(l);
    for (const k of SERVICE_KEYS) assert.ok(c.services[k]?.length > 1, `${l}.${k}`);
    for (const s of PROJECT_STATUSES) assert.ok(c.statuses[s]?.length > 1, `${l}.${s}`);
    assert.ok(Object.values(c).every((v) => v !== undefined && v !== ""), `${l} has an empty string`);
    assert.ok(projectAdminCopy(l).overview);
  }
  assert.notEqual(projectCopy("ckb").title, projectCopy("en").title);
  for (const l of LOCALES) assert.ok(projectCopy(l).title);
});

test("status moves: finished projects reopen only as drafts", () => {
  assert.ok(canMove("draft", "planned") && canMove("active", "completed") && canMove("planned", "cancelled"));
  assert.ok(!canMove("completed", "active") && !canMove("cancelled", "completed") && !canMove("draft", "completed"));
  assert.ok(canMove("completed", "draft") && canMove("cancelled", "draft") && canMove("draft", "draft"));
});

test("budget parsing accepts euros in common formats and rejects the rest", () => {
  assert.equal(parseBudgetCents("1200"), 120000);
  assert.equal(parseBudgetCents("1.200,50"), 120050);
  assert.equal(parseBudgetCents("1200.5"), 120050);
  assert.equal(parseBudgetCents("0"), 0);
  for (const bad of ["", "abc", "-5", "12.345", "1e5", "99999999999"]) assert.equal(parseBudgetCents(bad), null, bad);
});

test("project form validation", () => {
  assert.ok(projectSchema.safeParse(base).success);
  assert.ok(projectSchema.safeParse({ ...base, budget: "250", cityId: "city_123", preferredDate: "2027-01-15", lat: "51.123", lng: "6.5" }).success);
  assert.ok(!projectSchema.safeParse({ ...base, service: "teleporters" }).success, "unknown service");
  assert.ok(!projectSchema.safeParse({ ...base, title: "ab" }).success, "short title");
  assert.ok(!projectSchema.safeParse({ ...base, budget: "lots" }).success, "bad budget");
  assert.ok(!projectSchema.safeParse({ ...base, preferredDate: "2027-13-45" }).success, "bad date");
  assert.ok(!projectSchema.safeParse({ ...base, lat: "51.1" }).success, "lat without lng");
  assert.ok(!projectSchema.safeParse({ ...base, lat: "200", lng: "0" }).success, "lat out of range");
  assert.equal(projectSchema.parse({ ...base, title: "  Paint \n the   wall ", cityId: "" }).title, "Paint the wall");
  assert.equal(roundCoord(51.123456), 51.12);
  assert.equal(cleanText("a\u0000b‮c"), "abc");
});

test("inspiration cards need a real https photo, alt text and a title", () => {
  const ok = { service: "painters", imageUrl: "https://example.com/a.webp", imageAlt: "Freshly painted living room", titleEn: "Fresh walls" };
  assert.ok(inspirationSchema.safeParse(ok).success);
  assert.ok(!inspirationSchema.safeParse({ ...ok, imageUrl: "http://example.com/a.webp" }).success, "http");
  assert.ok(!inspirationSchema.safeParse({ ...ok, imageAlt: "" }).success, "alt");
  assert.ok(!inspirationSchema.safeParse({ ...ok, titleEn: undefined }).success, "title");
  assert.equal(inspirationSchema.parse({ ...ok, published: "on" }).published, true);
  assert.equal(inspirationSchema.parse(ok).published, false);
});

test("migration 0009 is additive and idempotent; section is registered; nav label exists in every language", () => {
  const sql = readFileSync("prisma/d1/migrations/0009_projects.sql", "utf8");
  assert.ok(!/\b(DROP|ALTER)\s+TABLE\b/i.test(sql.split("\n").filter((l) => !l.startsWith("--")).join("\n")), "additive only");
  for (const line of sql.split("\n").filter((l) => /^CREATE (TABLE|INDEX)/.test(l))) assert.match(line, /IF NOT EXISTS/);
  assert.match(readFileSync("src/config/sections.ts", "utf8"), /key: "projects", path: "\/projects"/);
  for (const l of LOCALES) assert.ok(JSON.parse(readFileSync(`src/messages/${l}.json`, "utf8")).nav.projects, `nav.projects in ${l}`);
});

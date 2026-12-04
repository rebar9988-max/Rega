import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CATEGORIES } from "../prisma/seed-data/categories";
import { LOCALES } from "../src/config/locales";
import * as config from "../src/features/projects/config";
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

test("services are unified under 10 main groups: every service in exactly one group, no duplicates, no data change", async () => {
  const { SERVICE_GROUPS, groupOfService } = await import("../src/features/projects/config");
  assert.equal(SERVICE_GROUPS.length, 10);
  const grouped = SERVICE_GROUPS.flatMap((g) => [...g.services]);
  assert.equal(grouped.length, SERVICE_KEYS.length, "no service is listed twice");
  assert.deepEqual([...grouped].sort(), [...SERVICE_KEYS].sort(), "every stored service key stays valid");
  for (const k of SERVICE_KEYS) assert.ok(groupOfService(k), k);
});

test("group and service labels exist in all 11 site languages and are unique per language", () => {
  const { SERVICE_GROUPS } = config;
  for (const l of LOCALES) {
    const c = projectCopy(l);
    for (const g of SERVICE_GROUPS) assert.ok(c.groups[g.key]?.length > 1, `${l}.groups.${g.key}`);
    assert.ok(c.searchServices && c.noServiceMatch, `${l} picker copy`);
    const labels = SERVICE_KEYS.map((k) => c.services[k]);
    assert.equal(new Set(labels).size, labels.length, `${l}: duplicate service label`);
    if (l !== "en") assert.notEqual(c.services.cleaning, projectCopy("en").services.cleaning, `${l} falls back to English service names`);
  }
});

test("every trade service has an exact directory sub-category ready for imported businesses", async () => {
  const { SERVICE_SUBCATEGORIES } = await import("../src/config/service-categories");
  const { TRAVEL_SUBCATEGORIES } = await import("../src/config/travel");
  const top = new Set(CATEGORIES.map((c) => c.key));
  const subs = new Map(SERVICE_SUBCATEGORIES.map((s) => [s.key, s]));
  const travel = new Map(TRAVEL_SUBCATEGORIES.map((s) => [s.key, s]));
  assert.equal(subs.size, SERVICE_SUBCATEGORIES.length, "unique keys");
  for (const s of SERVICE_SUBCATEGORIES) {
    assert.ok(top.has(s.parent), `${s.key}: parent ${s.parent} must be an existing top-level category`);
    assert.ok(!top.has(s.key) && !travel.has(s.key), `${s.key} collides with an existing category`);
    for (const v of Object.values(s.names)) assert.ok(v.length > 1, `${s.key} name`);
  }
  for (const l of ["ckb", "kmr", "de", "en", "ar", "fa", "tr"] as const) assert.equal(new Set(SERVICE_SUBCATEGORIES.map((s) => s.names[l])).size, SERVICE_SUBCATEGORIES.length, `${l}: duplicate name`);
  for (const svc of SERVICES) {
    if (!svc.sub) { assert.ok(svc.key === "cleaning" || svc.key === "other", `${svc.key} needs a sub-category`); continue; }
    const parent = subs.get(svc.sub)?.parent ?? travel.get(svc.sub)?.parent;
    assert.equal(parent, svc.category, `${svc.key}: ${svc.sub} must sit under ${svc.category}`);
  }
  const sql = readFileSync("prisma/d1/data/20261203_service_subcategories.sql", "utf8");
  for (const s of SERVICE_SUBCATEGORIES) assert.ok(sql.includes(`('${s.key}','${s.parent}','${s.names.ckb}'`), `${s.key} missing from the D1 data file`);
  assert.ok(!/\b(UPDATE|DELETE|DROP)\b/i.test(sql.split("\n").filter((l) => !l.startsWith("--")).join("\n")), "data file is additive only");
  assert.ok(readFileSync("prisma/seed.ts", "utf8").includes("SERVICE_SUBCATEGORIES"), "seed creates them");
});

test("the Projects & Services hub page text is translated in all 11 site languages (owner request 2026-12-04)", () => {
  const en = projectCopy("en");
  for (const l of LOCALES) {
    if (l === "en") continue;
    const c = projectCopy(l);
    for (const k of ["title", "lead", "startProject", "myProjects", "myProjectsEmpty", "servicesTitle", "inspirationTitle", "notReady", "fPrivacy", "requestQuotes"] as const) {
      assert.notEqual(c[k], en[k], `${l}.${k} falls back to English`);
    }
    assert.notEqual(c.statuses.active, en.statuses.active, `${l}.statuses falls back to English`);
  }
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { localD1 } from "../../src/lib/d1-local";
import * as repo from "../../src/features/projects/repo";
import { inspirationSchema, projectSchema } from "../../src/features/projects/validate";

// Every migration applied to a real SQLite file (the D1 engine), then the real Projects repository on top.
const path = join(mkdtempSync(join(tmpdir(), "rega-projects-")), "d1.sqlite");
const setup = new DatabaseSync(path);
for (const name of readdirSync("prisma/d1/migrations").filter((n) => /^\d{4}_[\w-]+\.sql$/.test(n)).sort()) setup.exec(readFileSync(`prisma/d1/migrations/${name}`, "utf8"));
setup.exec(readFileSync("prisma/d1/migrations/0009_projects.sql", "utf8")); // idempotent
const NOW = "2026-12-03T10:00:00.000Z";
for (const id of ["user_a", "user_b"]) setup.prepare(`INSERT INTO "User" (id,email,updatedAt) VALUES (?,?,?)`).run(id, `${id}@example.com`, NOW);
setup.close();
const db = localD1(path);
const parse = (o: Record<string, string>) => projectSchema.parse({ service: "painters", title: "Paint the hallway", description: "", locale: "en", ...o });

test("Projects on a real D1 database", async (t) => {
  let id = "";
  await t.test("ready, empty, nothing public", async () => {
    assert.equal(await repo.isReady(db), true);
    assert.deepEqual(await repo.listMyProjects(db, "user_a"), []);
    assert.deepEqual(await repo.listPublishedInspiration(db), []);
  });

  await t.test("create: stored as a private draft with rounded coordinates and parsed budget", async () => {
    const r = await repo.saveProject(db, "user_a", parse({ budget: "1.200,50", lat: "51.123456", lng: "6.987654", preferredDate: "2027-02-01" }), NOW);
    assert.ok(r.ok);
    if (!r.ok) return;
    id = r.id;
    const row = await repo.getMyProject(db, "user_a", id);
    assert.equal(row?.status, "draft");
    assert.equal(row?.budgetCents, 120050);
    assert.equal(row?.latitude, 51.12);
    assert.equal(row?.longitude, 6.99);
  });

  await t.test("ownership: another account can neither read, edit, move nor link the project", async () => {
    assert.equal(await repo.getMyProject(db, "user_b", id), null);
    assert.deepEqual(await repo.saveProject(db, "user_b", parse({ id, title: "Hijacked title" }), NOW), { ok: false, error: "notfound" });
    assert.equal(await repo.setMyStatus(db, "user_b", id, "active", NOW), "notfound");
    assert.equal(await repo.setMySaved(db, "user_b", id, true, NOW), false);
    assert.equal(await repo.linkQuoteRequest(db, "user_b", id, "req_x", NOW), false);
    assert.equal((await repo.getMyProject(db, "user_a", id))?.title, "Paint the hallway");
  });

  await t.test("edit keeps status; status follows the allowed moves", async () => {
    assert.deepEqual(await repo.saveProject(db, "user_a", parse({ id, title: "Paint hallway and stairs" }), NOW), { ok: true, id });
    assert.equal(await repo.setMyStatus(db, "user_a", id, "completed", NOW), "invalid", "draft -> completed is not allowed");
    assert.equal(await repo.setMyStatus(db, "user_a", id, "planned", NOW), "ok");
    assert.equal(await repo.setMyStatus(db, "user_a", id, "active", NOW), "ok");
    assert.equal(await repo.setMyStatus(db, "user_a", id, "completed", NOW), "ok");
    const row = await repo.getMyProject(db, "user_a", id);
    assert.equal(row?.status, "completed");
    assert.equal(row?.title, "Paint hallway and stairs");
    assert.equal(await repo.setMySaved(db, "user_a", id, true, NOW), true);
  });

  await t.test("quote requests link idempotently and only for the owner", async () => {
    assert.equal(await repo.linkQuoteRequest(db, "user_a", id, "req_1", NOW), true);
    assert.equal(await repo.linkQuoteRequest(db, "user_a", id, "req_1", NOW), true);
    assert.deepEqual(await repo.quoteRequestIds(db, "user_a", id), ["req_1"]);
    assert.deepEqual(await repo.quoteRequestIds(db, "user_b", id), []);
  });

  await t.test("per-user limit", async () => {
    for (let i = 0; i < 50; i++) assert.ok((await repo.saveProject(db, "user_b", parse({ title: `Project number ${i}` }), NOW)).ok);
    assert.deepEqual(await repo.saveProject(db, "user_b", parse({ title: "One too many" }), NOW), { ok: false, error: "limit" });
  });

  await t.test("admin: hide removes it from the owner's list, stats count it, unhide restores it", async () => {
    assert.equal(await repo.adminSetHidden(db, id, true, NOW), true);
    assert.equal(await repo.getMyProject(db, "user_a", id), null);
    assert.equal((await repo.adminStats(db)).hidden, 1);
    assert.equal(await repo.adminSetHidden(db, id, false, NOW), true);
    assert.ok(await repo.getMyProject(db, "user_a", id));
    const stats = await repo.adminStats(db);
    assert.equal(stats.total, 51);
    assert.equal(stats.quoteRequests, 1);
    assert.equal((await repo.adminListProjects(db, { status: "completed" })).length, 1);
  });

  await t.test("inspiration: public only when published; admin can edit, unpublish and delete", async () => {
    const card = inspirationSchema.parse({ service: "painters", imageUrl: "https://example.com/p.webp", imageAlt: "Painted room", titleEn: "Fresh walls" });
    const cardId = await repo.adminSaveInspiration(db, card, NOW);
    assert.equal((await repo.listPublishedInspiration(db)).length, 0, "unpublished stays hidden");
    assert.equal(await repo.adminSetPublished(db, cardId, true, NOW), true);
    assert.deepEqual((await repo.listPublishedInspiration(db)).map((c) => c.id), [cardId]);
    await repo.adminSaveInspiration(db, { ...card, id: cardId, titleEn: "Fresh hallway walls", published: true }, NOW);
    assert.equal((await repo.listPublishedInspiration(db))[0].titleEn, "Fresh hallway walls");
    assert.equal(await repo.adminSetPublished(db, cardId, false, NOW), true);
    assert.equal((await repo.listPublishedInspiration(db)).length, 0);
    assert.equal(await repo.adminDeleteInspiration(db, cardId), true);
    assert.equal(await repo.adminDeleteInspiration(db, cardId), false);
  });
});

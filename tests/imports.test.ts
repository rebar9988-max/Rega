import test from "node:test";
import assert from "node:assert/strict";
import { DATASETS } from "../src/features/imports/datasets";
import { findDuplicate, normHost, normName, normPhone } from "../src/features/imports/dedupe";

test("spelling variants across Latin, Arabic and Kurdish scripts fold together", () => {
  assert.equal(normName("PAR Hospital"), normName("par  hospital"));
  assert.equal(normName("مستشفى زين"), normName("مستشفی زین"));
  assert.equal(normName("Café Ricotta"), normName("cafe ricotta"));
});

test("phone and website match regardless of prefix or www", () => {
  assert.equal(normPhone("+964 751 128 3030"), normPhone("0751 128 3030"));
  assert.equal(normHost("https://www.parhospital.org/"), normHost("http://parhospital.org/about"));
  const existing = [{ name: "Something else", phone: "07511283030", website: null }];
  assert.ok(findDuplicate({ name: "Erbil International Hospital", phone: "+964 751 128 3030" }, existing));
  assert.equal(findDuplicate({ name: "New Clinic", phone: "+964 750 000 0001" }, existing), null);
});

test("datasets: unique keys, an official https source and a verification date on every record; no record duplicates another", () => {
  for (const d of DATASETS) {
    const keys = new Set<string>();
    d.records.forEach((r, i) => {
      assert.ok(!keys.has(r.key), r.key); keys.add(r.key);
      assert.match(r.source, /^https:\/\//, r.key);
      assert.match(r.verifiedAt, /^\d{4}-\d{2}-\d{2}$/, r.key);
      assert.ok(r.address.length >= 3, r.key);
      assert.equal(findDuplicate(r, d.records.slice(0, i)), null, `${r.key} duplicates an earlier record`);
    });
  }
});

test("auto datasets: every record carries an exact OpenStreetMap point (no neighbourhood-level guesses)", () => {
  for (const d of DATASETS.filter((x) => x.auto)) for (const r of d.records) {
    assert.ok(typeof r.lat === "number" && typeof r.lng === "number", `${r.key} lacks a point`);
    assert.match(r.point ?? "", /^https:\/\/www\.openstreetmap\.org\/(node|way|relation)\/\d+$/, r.key);
  }
});

test("chain branches sharing one website are not duplicates when their phones differ; a re-run still finds them", () => {
  const a = { name: "Asiacell Shop Majidi Mall", phone: "+964 773 157 3030", website: "https://www.asiacell.com/" };
  const b = { name: "Asiacell Shop Grand Majidi Erbil", phone: "+964 771 153 8855", website: "https://www.asiacell.com/" };
  assert.equal(findDuplicate(b, [a]), null);
  assert.ok(findDuplicate(a, [a, b]));
});

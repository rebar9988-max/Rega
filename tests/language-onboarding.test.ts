import test from "node:test";
import assert from "node:assert/strict";
import { LOCALES } from "../src/config/locales";
import { CONTINUE_LABEL, detectDeviceLocale, localizedPath, orderedLocales } from "../src/lib/language-onboarding";

test("device language detection maps browser tags to supported locales", () => {
  assert.equal(detectDeviceLocale(["de-DE", "en"]), "de");
  assert.equal(detectDeviceLocale(["ckb-IQ"]), "ckb");
  assert.equal(detectDeviceLocale(["ku-Arab-IQ"]), "ckb");
  assert.equal(detectDeviceLocale(["ku"]), "kmr");
  assert.equal(detectDeviceLocale(["ku-TR"]), "kmr");
  assert.equal(detectDeviceLocale(["ja-JP", "fa_IR"]), "fa");
  assert.equal(detectDeviceLocale(["ja", "zh"]), null);
  assert.equal(detectDeviceLocale([]), null);
});

test("cards: Sorani first, suggested second, all eleven exactly once", () => {
  const o = orderedLocales("de");
  assert.deepEqual(o.slice(0, 2), ["ckb", "de"]);
  assert.equal(new Set(o).size, LOCALES.length);
  assert.deepEqual(orderedLocales(null)[0], "ckb");
  assert.equal(orderedLocales("ckb").length, LOCALES.length);
});

test("every locale has a continue label and a localized path", () => {
  for (const l of LOCALES) assert.ok(CONTINUE_LABEL[l]);
  assert.equal(localizedPath("en", "/"), "/en");
  assert.equal(localizedPath("de", "/jobs", "?q=x"), "/de/jobs?q=x");
});

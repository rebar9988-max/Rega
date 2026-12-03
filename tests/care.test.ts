import test from "node:test";
import assert from "node:assert/strict";
import { canVerify, emptyState, parseState, publicProviders, removeProvider, setProviderStatus, setServiceEnabled, upsertProvider, providerSchema, type CareState } from "../src/features/care/config";

let n = 0;
const id = () => `cp_${(++n).toString(16).padStart(32, "0")}`;
const NOW = "2026-12-03T12:00:00.000Z";
const add = (s: CareState, businessId: string, service: "telemedicine" | "professional", lic?: [string, string]) => {
  const r = upsertProvider(s, { service, businessId, licenseNumber: lic?.[0], licenseAuthority: lic?.[1] }, NOW, id);
  assert.equal(typeof r, "object");
  return r as CareState;
};

test("nothing is public by default: services start switched off and no provider is seeded", () => {
  const s = emptyState();
  assert.equal(s.providers.length, 0);
  for (const v of Object.values(s.services)) assert.equal(v, false);
  assert.deepEqual(parseState(null), s);
});

test("a regulated provider can never be verified without licence number and issuing authority", () => {
  let s = add(emptyState(), "b1", "telemedicine");
  assert.equal(canVerify(s.providers[0]), false);
  assert.equal(setProviderStatus(s, s.providers[0].id, "verified", NOW), "licence");
  s = add(emptyState(), "b1", "telemedicine", ["LAEK-123", "Ärztekammer Berlin"]);
  const v = setProviderStatus(s, s.providers[0].id, "verified", NOW) as CareState;
  assert.equal(v.providers[0].status, "verified");
  assert.equal(v.providers[0].verifiedAt, NOW);
});

test("public list = service switched on AND provider verified; suspension or switch-off hides it at once", () => {
  let s = add(emptyState(), "b1", "telemedicine", ["X1", "Kammer"]);
  s = setProviderStatus(s, s.providers[0].id, "verified", NOW) as CareState;
  assert.equal(publicProviders(s, "telemedicine").length, 0, "service still off");
  s = setServiceEnabled(s, "telemedicine", true);
  assert.equal(publicProviders(s, "telemedicine").length, 1);
  assert.equal(publicProviders(setProviderStatus(s, s.providers[0].id, "suspended", NOW) as CareState, "telemedicine").length, 0);
  assert.equal(publicProviders(setServiceEnabled(s, "telemedicine", false), "telemedicine").length, 0);
});

test("editing the licence of a verified provider sends it back to review; duplicates are refused; remove works", () => {
  let s = add(emptyState(), "b1", "telemedicine", ["X1", "Kammer"]);
  s = setServiceEnabled(setProviderStatus(s, s.providers[0].id, "verified", NOW) as CareState, "telemedicine", true);
  assert.equal(upsertProvider(s, { service: "telemedicine", businessId: "b1" }, NOW, id), "duplicate");
  const edited = upsertProvider(s, { id: s.providers[0].id, service: "telemedicine", businessId: "b1", licenseNumber: "X2", licenseAuthority: "Kammer" }, NOW, id) as CareState;
  assert.equal(edited.providers[0].status, "pending");
  assert.equal(publicProviders(edited, "telemedicine").length, 0);
  assert.equal(removeProvider(edited, edited.providers[0].id).providers.length, 0);
});

test("non-regulated professional services can be verified without a licence", () => {
  const s = add(emptyState(), "b2", "professional");
  assert.equal((setProviderStatus(s, s.providers[0].id, "verified", NOW) as CareState).providers[0].status, "verified");
});

test("stored JSON is read defensively: malformed rows and unknown services are dropped", () => {
  const s = parseState({ services: { telemedicine: true, bogus: true }, providers: [{ id: "x" }, { id: "cp_1", businessId: "b", service: "nope", status: "verified" }, null] });
  assert.equal(s.services.telemedicine, true);
  assert.equal(s.providers.length, 0);
  assert.equal(providerSchema.safeParse({ business: "", service: "telemedicine" }).success, false);
  assert.equal(providerSchema.safeParse({ business: "acme", service: "legal", id: "" }).success, true);
});

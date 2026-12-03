/**
 * Expert services (/care): one section for remote medical consultation, online pharmacy, doctor home visits, legal
 * consultation and professional services. Providers are EXISTING published businesses; the owner adds them in /dr/care.
 * Regulated services (medical, pharmacy, legal) are public only after the owner has recorded and verified a licence;
 * every service is off until the owner switches it on. Nothing is seeded: an empty section shows its empty state.
 * Pure module: safe in server and client components, unit-tested in tests/care.test.ts.
 */
import { z } from "zod";

export const CARE_SERVICES = [
  { key: "telemedicine", icon: "stethoscope", regulated: true },
  { key: "pharmacy", icon: "heart-pulse", regulated: true },
  { key: "homeVisit", icon: "house", regulated: true },
  { key: "legal", icon: "scale", regulated: true },
  { key: "professional", icon: "briefcase-business", regulated: false },
] as const;
export type CareService = (typeof CARE_SERVICES)[number]["key"];
export const CARE_SERVICE_KEYS = CARE_SERVICES.map((s) => s.key) as readonly CareService[];
export const isCareService = (v: unknown): v is CareService => typeof v === "string" && (CARE_SERVICE_KEYS as readonly string[]).includes(v);
export const isRegulated = (s: CareService) => CARE_SERVICES.find((d) => d.key === s)!.regulated;

export const PROVIDER_STATUSES = ["pending", "verified", "rejected", "suspended"] as const;
export type ProviderStatus = (typeof PROVIDER_STATUSES)[number];
export const isProviderStatus = (v: unknown): v is ProviderStatus => typeof v === "string" && (PROVIDER_STATUSES as readonly string[]).includes(v);

export const MAX_PROVIDERS = 500;

export type CareProvider = {
  id: string; businessId: string; service: CareService;
  licenseNumber: string | null; licenseAuthority: string | null;
  status: ProviderStatus; verifiedAt: string | null; note: string | null;
  createdAt: string; updatedAt: string;
};
export type CareState = { services: Record<CareService, boolean>; providers: CareProvider[] };

export const emptyState = (): CareState => ({ services: Object.fromEntries(CARE_SERVICE_KEYS.map((k) => [k, false])) as Record<CareService, boolean>, providers: [] });

/** Tolerant reader of the stored JSON: unknown keys and malformed rows are dropped, never trusted. */
export function parseState(raw: unknown): CareState {
  const state = emptyState();
  if (!raw || typeof raw !== "object") return state;
  const r = raw as { services?: Record<string, unknown>; providers?: unknown };
  for (const k of CARE_SERVICE_KEYS) state.services[k] = r.services?.[k] === true;
  if (Array.isArray(r.providers)) {
    for (const p of r.providers.slice(0, MAX_PROVIDERS)) {
      if (!p || typeof p !== "object") continue;
      const v = p as Record<string, unknown>;
      if (typeof v.id !== "string" || typeof v.businessId !== "string" || !isCareService(v.service) || !isProviderStatus(v.status)) continue;
      const str = (x: unknown) => (typeof x === "string" && x.trim() ? x : null);
      state.providers.push({
        id: v.id, businessId: v.businessId, service: v.service, status: v.status,
        licenseNumber: str(v.licenseNumber), licenseAuthority: str(v.licenseAuthority), verifiedAt: str(v.verifiedAt), note: str(v.note),
        createdAt: str(v.createdAt) ?? "", updatedAt: str(v.updatedAt) ?? "",
      });
    }
  }
  return state;
}

/** A regulated provider can be verified only with a recorded licence number and issuing authority. */
export const canVerify = (p: Pick<CareProvider, "service" | "licenseNumber" | "licenseAuthority">) =>
  !isRegulated(p.service) || Boolean(p.licenseNumber && p.licenseAuthority);

/** Providers the public may see for one service: service switched on, provider verified, licence rule satisfied. */
export function publicProviders(state: CareState, service: CareService): CareProvider[] {
  if (!state.services[service]) return [];
  return state.providers.filter((p) => p.service === service && p.status === "verified" && p.verifiedAt !== null && canVerify(p));
}

/** Pure state transitions used by the /dr actions (the store persists the result). */
export function upsertProvider(state: CareState, input: ProviderInput & { businessId: string }, now: string, newId: () => string): CareState | "limit" | "duplicate" | "notfound" {
  const providers = [...state.providers];
  if (input.id) {
    const i = providers.findIndex((p) => p.id === input.id);
    if (i < 0) return "notfound";
    const prev = providers[i];
    const licenceChanged = prev.licenseNumber !== (input.licenseNumber || null) || prev.licenseAuthority !== (input.licenseAuthority || null) || prev.service !== input.service || prev.businessId !== input.businessId;
    providers[i] = {
      ...prev, businessId: input.businessId, service: input.service, licenseNumber: input.licenseNumber || null, licenseAuthority: input.licenseAuthority || null, note: input.note || null, updatedAt: now,
      // Any change to who/what/licence sends a verified provider back to review: it must be verified again.
      ...(licenceChanged && prev.status === "verified" ? { status: "pending" as const, verifiedAt: null } : {}),
    };
    return { ...state, providers };
  }
  if (providers.length >= MAX_PROVIDERS) return "limit";
  if (providers.some((p) => p.businessId === input.businessId && p.service === input.service)) return "duplicate";
  providers.push({
    id: newId(), businessId: input.businessId, service: input.service, licenseNumber: input.licenseNumber || null, licenseAuthority: input.licenseAuthority || null,
    status: "pending", verifiedAt: null, note: input.note || null, createdAt: now, updatedAt: now,
  });
  return { ...state, providers };
}

export function setProviderStatus(state: CareState, id: string, status: ProviderStatus, now: string): CareState | "notfound" | "licence" {
  const i = state.providers.findIndex((p) => p.id === id);
  if (i < 0) return "notfound";
  const p = state.providers[i];
  if (status === "verified" && !canVerify(p)) return "licence";
  const providers = [...state.providers];
  providers[i] = { ...p, status, verifiedAt: status === "verified" ? now : null, updatedAt: now };
  return { ...state, providers };
}

export const removeProvider = (state: CareState, id: string): CareState => ({ ...state, providers: state.providers.filter((p) => p.id !== id) });
export const setServiceEnabled = (state: CareState, service: CareService, enabled: boolean): CareState => ({ ...state, services: { ...state.services, [service]: enabled } });

const text = (max: number) => z.string().trim().max(max).optional().transform((v) => v || undefined);
export const providerSchema = z.object({
  id: z.string().regex(/^cp_[a-f0-9]{32}$/).optional().or(z.literal("").transform(() => undefined)),
  business: z.string().trim().min(1).max(200),
  service: z.enum(CARE_SERVICE_KEYS as unknown as [CareService, ...CareService[]]),
  licenseNumber: text(120),
  licenseAuthority: text(200),
  note: text(500),
});
export type ProviderInput = { id?: string; service: CareService; licenseNumber?: string; licenseAuthority?: string; note?: string };

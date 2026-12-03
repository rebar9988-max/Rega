import { z } from "zod";
import { isServiceKey, MAX_BUDGET_CENTS, type ServiceKey } from "./config";

const blank = (v: unknown) => (typeof v === "string" && v.trim() === "" ? undefined : v);
const id = z.string().regex(/^[\w-]{4,64}$/);

/** Collapses whitespace, strips control characters; multi-line keeps single newlines. */
export function cleanText(value: string, multiline = false): string {
  // eslint-disable-next-line no-control-regex
  const stripped = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F‪-‮⁦-⁩]/g, "");
  return (multiline ? stripped.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n") : stripped.replace(/\s+/g, " ")).trim();
}

/** "1200", "1.200,50" or "1200.5" (euros) -> cents, or null when not a valid amount. */
export function parseBudgetCents(input: unknown): number | null {
  if (typeof input !== "string") return null;
  const raw = input.trim().replace(/\s/g, "");
  if (!raw) return null;
  const normalized = /,\d{1,2}$/.test(raw) ? raw.replace(/\./g, "").replace(",", ".") : raw.replace(/,/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null;
  const cents = Math.round(Number(normalized) * 100);
  return cents >= 0 && cents <= MAX_BUDGET_CENTS ? cents : null;
}

/** Coordinates are kept at ~1 km precision, like Smart Request. */
export const roundCoord = (v: number) => Math.round(v * 100) / 100;

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((v) => !Number.isNaN(Date.parse(`${v}T00:00:00Z`)), "date");

export const projectSchema = z.object({
  id: z.preprocess(blank, id.optional()),
  service: z.string().refine(isServiceKey, "service").transform((v) => v as ServiceKey),
  title: z.string().transform((v) => cleanText(v)).pipe(z.string().min(3).max(120)),
  description: z.string().optional().transform((v) => (v ? cleanText(v, true) : "")).pipe(z.string().max(2000)),
  budget: z.preprocess(blank, z.string().optional()).refine((v) => v === undefined || parseBudgetCents(v) !== null, "budget"),
  cityId: z.preprocess(blank, id.optional()),
  lat: z.preprocess(blank, z.coerce.number().min(-90).max(90).optional()),
  lng: z.preprocess(blank, z.coerce.number().min(-180).max(180).optional()),
  preferredDate: z.preprocess(blank, date.optional()),
  locale: z.string().min(2).max(8),
}).refine((v) => (v.lat === undefined) === (v.lng === undefined), { message: "location", path: ["lat"] });
export type ProjectInput = z.infer<typeof projectSchema>;

export const inspirationSchema = z.object({
  id: z.preprocess(blank, id.optional()),
  service: z.string().refine(isServiceKey, "service").transform((v) => v as ServiceKey),
  imageUrl: z.string().trim().url().max(500).refine((u) => u.startsWith("https://"), "https"),
  imageAlt: z.string().transform((v) => cleanText(v)).pipe(z.string().min(3).max(160)),
  titleCkb: z.preprocess(blank, z.string().max(120).optional()),
  titleEn: z.preprocess(blank, z.string().max(120).optional()),
  titleDe: z.preprocess(blank, z.string().max(120).optional()),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  published: z.preprocess((v) => v === "on" || v === "1" || v === true, z.boolean()),
}).refine((v) => Boolean(v.titleCkb || v.titleEn || v.titleDe), { message: "title", path: ["titleEn"] });
export type InspirationInput = z.infer<typeof inspirationSchema>;

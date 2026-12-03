/**
 * Projects & Services: the 18 service types and their link to the EXISTING business category tree (no new categories).
 * `category` is a top-level category key from prisma/seed-data/categories.ts; the finders use it to open the existing
 * directory/search, so results are always real businesses (an empty directory shows the empty state, never sample data).
 * Pure module: safe in server and client components.
 */
export const SERVICES = [
  { key: "cleaning", category: "cleaning", icon: "sparkle" },
  { key: "movers", category: "transport-moving", icon: "truck" },
  { key: "plumbers", category: "construction-crafts", icon: "wrench" },
  { key: "electricians", category: "construction-crafts", icon: "bolt" },
  { key: "applianceRepair", category: "construction-crafts", icon: "wrench" },
  { key: "handyman", category: "construction-crafts", icon: "wrench" },
  { key: "contractors", category: "construction-crafts", icon: "hammer" },
  { key: "autoDetailing", category: "auto-garage", icon: "car" },
  { key: "painters", category: "construction-crafts", icon: "brush" },
  { key: "gardening", category: "construction-crafts", icon: "leaf" },
  { key: "landscaping", category: "construction-crafts", icon: "leaf" },
  { key: "furnitureAssembly", category: "construction-crafts", icon: "wrench" },
  { key: "carRepair", category: "auto-garage", icon: "car" },
  { key: "renovation", category: "construction-crafts", icon: "hammer" },
  { key: "heatingCooling", category: "construction-crafts", icon: "bolt" },
  { key: "roofing", category: "construction-crafts", icon: "hammer" },
  { key: "locksmith", category: "construction-crafts", icon: "key" },
  { key: "other", category: null, icon: "grid" },
] as const;
export type ServiceKey = (typeof SERVICES)[number]["key"];
export const SERVICE_KEYS = SERVICES.map((s) => s.key) as readonly ServiceKey[];
export const isServiceKey = (v: unknown): v is ServiceKey => typeof v === "string" && (SERVICE_KEYS as readonly string[]).includes(v);
export const serviceDef = (key: ServiceKey) => SERVICES.find((s) => s.key === key)!;

/**
 * Main service groups (10). Every service key belongs to exactly one group; keys and stored values never change,
 * so existing projects, inspiration cards and filters keep working (no data migration). The UI shows groups as the
 * main categories and the service keys as their sub-services.
 */
export const SERVICE_GROUPS = [
  { key: "cleaning", icon: "sparkle", services: ["cleaning"] },
  { key: "moving", icon: "truck", services: ["movers", "furnitureAssembly"] },
  { key: "plumbingHeating", icon: "drop", services: ["plumbers", "heatingCooling"] },
  { key: "electrical", icon: "bolt", services: ["electricians"] },
  { key: "repairs", icon: "wrench", services: ["applianceRepair", "handyman"] },
  { key: "construction", icon: "home", services: ["contractors", "renovation", "painters", "roofing"] },
  { key: "auto", icon: "car", services: ["carRepair", "autoDetailing"] },
  { key: "garden", icon: "tree", services: ["gardening", "landscaping"] },
  { key: "locksmith", icon: "key", services: ["locksmith"] },
  { key: "other", icon: "briefcase", services: ["other"] },
] as const satisfies readonly { key: string; icon: string; services: readonly ServiceKey[] }[];
export type ServiceGroupKey = (typeof SERVICE_GROUPS)[number]["key"];
export type ServiceGroupIcon = (typeof SERVICE_GROUPS)[number]["icon"];
export const groupOfService = (key: ServiceKey) => SERVICE_GROUPS.find((g) => (g.services as readonly ServiceKey[]).includes(key))!;

export const PROJECT_STATUSES = ["draft", "planned", "active", "completed", "cancelled"] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];
export const isProjectStatus = (v: unknown): v is ProjectStatus => typeof v === "string" && (PROJECT_STATUSES as readonly string[]).includes(v);

/** Allowed manual status moves. A finished or cancelled project can be reopened as a draft only. */
const NEXT: Record<ProjectStatus, readonly ProjectStatus[]> = {
  draft: ["planned", "active", "cancelled"],
  planned: ["draft", "active", "cancelled"],
  active: ["planned", "completed", "cancelled"],
  completed: ["draft"],
  cancelled: ["draft"],
};
export const canMove = (from: ProjectStatus, to: ProjectStatus) => from === to || NEXT[from].includes(to);

export const MAX_PROJECTS_PER_USER = 50;
export const MAX_BUDGET_CENTS = 100_000_000;

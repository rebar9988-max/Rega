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

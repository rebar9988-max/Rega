import "server-only";
import { d1Connection, usesD1, type D1Connection } from "@/lib/d1-connection";
import { log } from "@/lib/logger";
import { isReady } from "./repo";

/**
 * The D1 connection when SmartLife data can be used (D1 runtime with migration 0008 applied), otherwise null.
 * Postgres-only environments (legacy Node/CI) and a not-yet-migrated database get null: pages show their empty state.
 */
export async function smartlifeDb(): Promise<D1Connection | null> {
  if (!usesD1()) return null;
  try {
    const db = d1Connection();
    return (await isReady(db)) ? db : null;
  } catch (error) {
    log.warn("smartlife.db.unavailable", { error: error instanceof Error ? error.message : String(error) });
    return null;
  }
}

/** Calendar day and month in Europe/Berlin (the site's time zone) for revenue KPIs. */
export function berlinDay(now = new Date()): { today: string; month: string } {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  return { today, month: today.slice(0, 7) };
}

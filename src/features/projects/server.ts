import "server-only";
import { d1Connection, usesD1, type D1Connection } from "@/lib/d1-connection";
import { log } from "@/lib/logger";
import { isReady } from "./repo";

/**
 * The D1 connection when Projects data can be used (D1 runtime with migration 0009 applied), otherwise null.
 * Postgres-only environments and a not-yet-migrated database get null: pages show their empty state, never an error.
 */
export async function projectsDb(): Promise<D1Connection | null> {
  if (!usesD1()) return null;
  try {
    const db = d1Connection();
    return (await isReady(db)) ? db : null;
  } catch (error) {
    log.warn("projects.db.unavailable", { error: error instanceof Error ? error.message : String(error) });
    return null;
  }
}

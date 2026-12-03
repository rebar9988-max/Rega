"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireDr } from "@/lib/dr-auth";
import { log } from "@/lib/logger";
import { writeAudit } from "@/lib/audit";
import { datasetById } from "./datasets";
import { existingComparables } from "./server";
import { businessCategoryIds, importRecord, type RecordOutcome } from "./run";

/**
 * Owner-only manual run of one verified dataset (the scheduler applies `auto` datasets by itself). Idempotent: every
 * record is re-checked for duplicates right before it is written. One audit entry records sources and outcomes.
 */
export async function runImportAction(formData: FormData): Promise<void> {
  const user = await requireDr("operations.manage");
  const dataset = datasetById(String(formData.get("dataset") ?? ""));
  if (!dataset) redirect("/dr/imports?error=dataset");
  const categories = await businessCategoryIds(dataset.records.map((r) => r.category));
  const existing = await existingComparables();
  const outcomes: RecordOutcome[] = [];
  for (const r of dataset.records) {
    try { outcomes.push(await importRecord(r, user, categories, existing)); } catch (error) {
      log.error("import.record.failed", { key: r.key, error: error instanceof Error ? error.message : String(error) });
      outcomes.push({ key: r.key, result: "invalid", detail: "error" });
    }
  }
  await writeAudit({
    actorId: user.id, actorEmail: user.email, action: "import.dataset", entity: "import", entityId: dataset.id,
    after: { outcomes, sources: dataset.records.map((r) => ({ key: r.key, source: r.source, verifiedAt: r.verifiedAt })) },
  });
  revalidatePath("/dr/imports");
  const count = (k: RecordOutcome["result"]) => outcomes.filter((o) => o.result === k).length;
  redirect(`/dr/imports?done=${dataset.id}&p=${count("published")}&d=${count("draft")}&x=${count("duplicate")}&i=${count("invalid")}`);
}

"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { currentAccount } from "@/lib/auth-helpers";
import { requireDr } from "@/lib/dr-auth";
import { writeAudit } from "@/lib/audit";
import { allowShared } from "@/lib/rate-limit";
import { isLocale } from "@/config/locales";
import { guardForm } from "@/features/forms/guard";
import { isProjectStatus } from "./config";
import { adminDeleteInspiration, adminSaveInspiration, adminSetHidden, adminSetPublished, saveProject, setMySaved, setMyStatus } from "./repo";
import { projectsDb } from "./server";
import { inspirationSchema, projectSchema } from "./validate";

export type ProjectFormState = { status: "idle" | "ok" | "error"; error?: "invalid" | "rate" | "failed" | "signin" | "limit" | "notfound"; fields?: string[] };

const localeOf = (formData: FormData) => {
  const l = String(formData.get("locale") ?? "");
  return isLocale(l) ? l : "ckb";
};
const fieldsOf = (issues: { path: PropertyKey[] }[]) => [...new Set(issues.map((i) => String(i.path[0])))];

export async function saveProjectAction(_prev: ProjectFormState, formData: FormData): Promise<ProjectFormState> {
  const user = await currentAccount().catch(() => null);
  if (!user) return { status: "error", error: "signin" };
  const guard = await guardForm(formData, `pj-save:${user.id}`, 20);
  if (guard === "spam") return { status: "ok" };
  if (guard === "rate") return { status: "error", error: "rate" };
  const parsed = projectSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: "error", error: "invalid", fields: fieldsOf(parsed.error.issues) };
  const db = await projectsDb();
  if (!db) return { status: "error", error: "failed" };
  const result = await saveProject(db, user.id, parsed.data, new Date().toISOString()).catch(() => null);
  if (!result) return { status: "error", error: "failed" };
  if (!result.ok) return { status: "error", error: result.error };
  const locale = localeOf(formData);
  revalidatePath(`/${locale}/projects`, "layout");
  redirect(`/${locale}/projects/${result.id}`);
}

/** Plain form actions (buttons): the account is re-read and every repository call carries the owner id. */
async function owner(formData: FormData) {
  const user = await currentAccount().catch(() => null);
  const id = String(formData.get("id") ?? "");
  if (!user || !/^[\w-]{4,64}$/.test(id)) return null;
  if (!(await allowShared("FORM_LIMITER", `pj-act:${user.id}`, 60, 3_600_000))) return null;
  return { user, id };
}

export async function setStatusAction(formData: FormData): Promise<void> {
  const who = await owner(formData);
  const to = formData.get("status");
  const db = await projectsDb();
  if (who && db && isProjectStatus(to)) await setMyStatus(db, who.user.id, who.id, to, new Date().toISOString()).catch(() => null);
  revalidatePath(`/${localeOf(formData)}/projects`, "layout");
}

export async function toggleSavedAction(formData: FormData): Promise<void> {
  const who = await owner(formData);
  const db = await projectsDb();
  if (who && db) await setMySaved(db, who.user.id, who.id, formData.get("saved") === "1", new Date().toISOString()).catch(() => null);
  revalidatePath(`/${localeOf(formData)}/projects`, "layout");
}

/* ---------- admin: owner only (operations.manage = SUPER_ADMIN alone), every change audited ---------- */

export async function adminHideProjectAction(formData: FormData): Promise<void> {
  const admin = await requireDr("operations.manage");
  const id = String(formData.get("id") ?? "");
  const hidden = formData.get("hidden") === "1";
  const db = await projectsDb();
  if (db && /^[\w-]{4,64}$/.test(id) && (await adminSetHidden(db, id, hidden, new Date().toISOString()))) {
    await writeAudit({ actorId: admin.id, actorEmail: admin.email, action: hidden ? "project.hide" : "project.unhide", entity: "UserProject", entityId: id });
  }
  revalidatePath("/dr/projects");
}

export async function adminSaveInspirationAction(formData: FormData): Promise<void> {
  const admin = await requireDr("operations.manage");
  const parsed = inspirationSchema.safeParse(Object.fromEntries(formData));
  const db = await projectsDb();
  if (!parsed.success || !db) redirect("/dr/projects?error=1");
  const id = await adminSaveInspiration(db, parsed.data, new Date().toISOString());
  await writeAudit({ actorId: admin.id, actorEmail: admin.email, action: "project.inspiration.save", entity: "ProjectInspiration", entityId: id, after: { service: parsed.data.service, published: parsed.data.published } });
  revalidatePath("/dr/projects");
  revalidatePath("/[locale]/projects", "page");
  redirect("/dr/projects");
}

export async function adminDeleteInspirationAction(formData: FormData): Promise<void> {
  const admin = await requireDr("operations.manage");
  const id = String(formData.get("id") ?? "");
  const db = await projectsDb();
  if (db && /^[\w-]{4,64}$/.test(id) && (await adminDeleteInspiration(db, id))) {
    await writeAudit({ actorId: admin.id, actorEmail: admin.email, action: "project.inspiration.delete", entity: "ProjectInspiration", entityId: id });
  }
  revalidatePath("/dr/projects");
  revalidatePath("/[locale]/projects", "page");
}

export async function adminPublishInspirationAction(formData: FormData): Promise<void> {
  const admin = await requireDr("operations.manage");
  const id = String(formData.get("id") ?? "");
  const published = formData.get("published") === "1";
  const db = await projectsDb();
  if (db && /^[\w-]{4,64}$/.test(id) && (await adminSetPublished(db, id, published, new Date().toISOString()))) {
    await writeAudit({ actorId: admin.id, actorEmail: admin.email, action: published ? "project.inspiration.publish" : "project.inspiration.unpublish", entity: "ProjectInspiration", entityId: id });
  }
  revalidatePath("/dr/projects");
  revalidatePath("/[locale]/projects", "page");
}

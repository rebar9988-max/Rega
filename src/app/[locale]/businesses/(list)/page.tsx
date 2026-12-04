import { permanentRedirect } from "next/navigation";
import { getCategories } from "@/lib/data";

type Sp = Record<string, string | string[] | undefined>;

/**
 * The separate «Businesses» section is merged into Projects & Services (owner decision 2026-12-03): /businesses moves
 * permanently to /projects, which holds the same directory (search, categories, filters, sort, pagination), keeping
 * every query parameter. Old ?category=<id> URLs still go to the readable category page /businesses/<slug> (the
 * middleware does it with a 301 first; this is the fallback when its lookup was unavailable).
 */
export default async function BusinessesPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Sp> }) {
  const { locale } = await params;
  const sp = await searchParams;
  const rest = (skip?: string) => new URLSearchParams(Object.entries(sp).flatMap(([k, v]) => (k !== skip && typeof v === "string" ? [[k, v]] : [])));
  const categoryId = typeof sp.category === "string" ? sp.category : undefined;
  if (categoryId) {
    const category = (await getCategories()).find((c) => c.id === categoryId);
    if (category) {
      const q = rest("category");
      permanentRedirect(`/${locale}/businesses/${category.slug}${q.size ? `?${q}` : ""}`);
    }
  }
  const q = rest();
  permanentRedirect(`/${locale}/projects${q.size ? `?${q}` : ""}`);
}

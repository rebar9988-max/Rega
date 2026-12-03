import { notFound, redirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/ui/PageHeader";
import { isLocale } from "@/config/locales";
import { sectionEnabled } from "@/config/sections";
import { pageMetadata } from "@/lib/seo";
import { currentAccount } from "@/lib/auth-helpers";
import { localizeText } from "@/lib/content";
import { getNearbyCities } from "@/lib/data";
import { isServiceKey } from "@/features/projects/config";
import { projectCopy } from "@/features/projects/i18n";
import { ProjectForm } from "@/features/projects/ProjectForm";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale) || !sectionEnabled("projects")) return {};
  const t = projectCopy(locale);
  return pageMetadata({ locale, path: "/projects/new", title: t.newTitle, description: t.lead, noindex: true });
}

export default async function NewProjectPage({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!isLocale(locale) || !sectionEnabled("projects")) notFound();
  setRequestLocale(locale);
  const user = await currentAccount().catch(() => null);
  if (!user) redirect(`/${locale}/login?next=${encodeURIComponent(`/${locale}/projects/new`)}`);
  const t = projectCopy(locale);
  const tn = await getTranslations("nav");
  const tf = await getTranslations("forms");
  const sp = await searchParams;
  const service = isServiceKey(sp.service) ? sp.service : undefined;
  const cities = await getNearbyCities().catch(() => []);
  return (
    <>
      <PageHeader title={t.newTitle} subtitle={t.lead} crumbs={[{ label: tn("home"), href: "/" }, { label: t.title, href: "/projects" }, { label: t.newTitle }]} />
      <div className="container-page max-w-2xl pb-10">
        <section className="rounded-[var(--radius-card)] border border-line bg-surface/80 p-5 shadow-card backdrop-blur sm:p-6">
          <ProjectForm copy={t} locale={locale} leaveEmpty={tf("leaveEmpty")} values={{ service }} cities={cities.map((c) => ({ id: c.id, label: localizeText(c, "name", locale) }))} />
        </section>
      </div>
    </>
  );
}

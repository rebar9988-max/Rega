/** Group icons and picker groups for Projects & Services. Pure module: safe in server and client components. */
import type { SelectGroup } from "@/components/ui/SearchableSelect";
import { SERVICE_GROUPS, type ServiceGroupIcon } from "./config";
import type { ProjectCopy } from "./i18n";

/** 24×24 stroke icons, currentColor (same style as the site's icon sets; no emoji). */
const PATHS: Record<ServiceGroupIcon, string> = {
  sparkle: "M12 3.5c.6 3.7 1.8 4.9 5.5 5.5-3.7.6-4.9 1.8-5.5 5.5-.6-3.7-1.8-4.9-5.5-5.5 3.7-.6 4.9-1.8 5.5-5.5zM18.5 14.5c.3 1.6.9 2.2 2.5 2.5-1.6.3-2.2.9-2.5 2.5-.3-1.6-.9-2.2-2.5-2.5 1.6-.3 2.2-.9 2.5-2.5z",
  truck: "M2.5 6.5h11v9h-11zM13.5 9.5h4l3 3v3h-7M6 18.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM17 18.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z",
  drop: "M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11zM9.5 14.5a2.5 2.5 0 0 0 2.5 2.5",
  bolt: "M13 2 4 14h7l-1 8 9-12h-7l1-8z",
  wrench: "M14.7 6.3a4 4 0 0 0-5.4 5.2L3.5 17.3a1.8 1.8 0 0 0 2.5 2.5l5.8-5.8a4 4 0 0 0 5.2-5.4l-2.5 2.5-2.3-.4-.4-2.3 2.9-2.1z",
  home: "M3.5 10.5 12 3.5l8.5 7M5.5 9v11.5h13V9M10 20.5v-6h4v6",
  car: "M5 16.5h14M3.5 16.5V13l2-4.5h13l2 4.5v3.5M7 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM17 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM3.5 12.5h17",
  tree: "M12 21v-6M12 3 6.5 10h3L6 15h12l-3.5-5h3L12 3z",
  key: "M8 15.5a4.5 4.5 0 1 1 4.2-6H21v3h-2v2.5h-3V12.5h-3.8A4.5 4.5 0 0 1 8 15.5zM7.5 11h.01",
  briefcase: "M3.5 7.5h17v12h-17zM9 7.5V5.5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3.5 12.5h17M12 12v1.5",
};

export function ServiceGroupIconSvg({ name, className = "size-6" }: { name: ServiceGroupIcon; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d={PATHS[name]} />
    </svg>
  );
}

/** The 10 main groups with their sub-services, labelled in the visitor's language, for the searchable service picker. */
export function serviceSelectGroups(t: ProjectCopy): SelectGroup[] {
  return SERVICE_GROUPS.map((g) => ({
    label: t.groups[g.key],
    icon: <ServiceGroupIconSvg name={g.icon} className="size-3.5" />,
    options: g.services.map((k) => ({ value: k, label: t.services[k] })),
  }));
}

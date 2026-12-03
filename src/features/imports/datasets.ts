/**
 * Verified import datasets. Every record comes from the business's OWN official website or an official government
 * page (cited in `source`, checked on `verifiedAt`); nothing is copied from third-party directories and nothing is
 * guessed: a field the official source does not state is left out. Records without a stated street address are not
 * included (they cannot be located honestly). Coordinates are not stored here: the import looks the named place up in
 * open map data and publishes only when a building/street-level point is found; otherwise the record stays a draft.
 */
export type ImportRecord = {
  /** Stable id inside the dataset (idempotency + audit). */
  key: string;
  name: string;
  /** Top-level category key (prisma/seed-data/categories.ts). */
  category: "health" | "education" | "food" | "legal";
  city: string;
  countryCode: "IQ";
  address: string;
  phone?: string;
  website?: string;
  email?: string;
  /** Weekly hours "HH:MM-HH:MM" or "closed"; omitted = not stated by the source. */
  hours?: Partial<Record<"mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun", string>>;
  hoursMode?: "always";
  source: string;
  verifiedAt: string;
};
export type ImportDataset = { id: string; title: string; records: ImportRecord[] };

const V = "2026-12-03";
const USE = "https://iq.usembassy.gov/medical-facilities-and-specialists-in-erbil/";

export const DATASETS: ImportDataset[] = [
  {
    id: "kurdistan-2026-12",
    title: "Kurdistan Region — verified first batch (2026-12-03)",
    records: [
      { key: "eih-erbil", name: "Erbil International Hospital", category: "health", city: "Erbil", countryCode: "IQ", address: "100 m Road, near Makhmur Square", phone: "+964 751 128 3030", email: "info@eiherbil.com", website: "https://eiherbil.com/", hoursMode: "always", source: "https://eiherbil.com/contact/", verifiedAt: V },
      { key: "shar-erbil", name: "Shar Private Hospital", category: "health", city: "Erbil", countryCode: "IQ", address: "100m Road", phone: "+964 751 727 0909", website: "https://www.shar-hospital.net/", hoursMode: "always", source: "https://www.shar-hospital.net/", verifiedAt: V },
      { key: "zheen-erbil", name: "Zheen International Hospital", category: "health", city: "Erbil", countryCode: "IQ", address: "100 meter Road at Koya intersection", phone: "+964 66 255 2518", website: "https://www.zheen-hospital.com/", source: USE, verifiedAt: V },
      { key: "par-erbil", name: "PAR Hospital", category: "health", city: "Erbil", countryCode: "IQ", address: "60 meter Road at Mamostayan Quarter", phone: "+964 66 210 7001", website: "https://www.parhospital.org/", source: USE, verifiedAt: V },
      { key: "uod-duhok", name: "University of Duhok", category: "education", city: "Duhok", countryCode: "IQ", address: "Zakho Street 38", website: "https://uod.ac/", source: "https://uod.ac/students/accommodation/contact-us/", verifiedAt: V },
      { key: "uos-sulaymaniyah", name: "University of Sulaimani", category: "education", city: "Sulaymaniyah", countryCode: "IQ", address: "New Campus, Kirkuk Main Road", website: "https://univsul.edu.iq/", source: "https://isc.univsul.edu.iq/contact-us/", verifiedAt: V },
      { key: "meatmoot-erbil", name: "Meat Moot Erbil", category: "food", city: "Erbil", countryCode: "IQ", address: "Gulan Street", phone: "+964 750 077 4445", website: "https://meatmoot.com.tr/branches/erbil/", hours: { mon: "12:00-23:30", tue: "12:00-23:30", wed: "12:00-23:30", thu: "12:00-23:30", fri: "12:00-23:30", sat: "12:00-23:30", sun: "12:00-23:30" }, source: "https://meatmoot.com.tr/branches/erbil/", verifiedAt: V },
      { key: "bwr-erbil", name: "Buffalo Wings & Rings Erbil", category: "food", city: "Erbil", countryCode: "IQ", address: "Dream City 189", phone: "+964 750 122 0077", website: "https://erbil.bwr-intl.com/", source: "https://erbil.bwr-intl.com/", verifiedAt: V },
      { key: "dler-erbil", name: "Dler Law Office", category: "legal", city: "Erbil", countryCode: "IQ", address: "Office 59, Floor 16, B2 Building, Parkview", phone: "+964 770 477 2222", website: "https://dlerlawoffice.com/", hours: { sun: "08:00-17:00", mon: "08:00-17:00", tue: "08:00-17:00", wed: "08:00-17:00", thu: "08:00-15:00", fri: "closed", sat: "closed" }, source: "https://dlerlawoffice.com/contact", verifiedAt: V },
    ],
  },
];
export const datasetById = (id: string) => DATASETS.find((d) => d.id === id);

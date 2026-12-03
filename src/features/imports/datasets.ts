/**
 * Verified import datasets. Every record comes from the business's OWN official website or an official government
 * page (cited in `source`, checked on `verifiedAt`); nothing is copied from third-party directories and nothing is
 * guessed: a field the official source does not state is left out. Map points are the OpenStreetMap object of that
 * exact place (© OpenStreetMap contributors, ODbL); a place that resolves only to a neighbourhood is left out. Records without a stated street address are not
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
  /** Exact building/POI point from OpenStreetMap (ODbL), with the OSM object it came from. */
  lat?: number; lng?: number; point?: string;
  source: string;
  verifiedAt: string;
};
/** `auto`: applied by the signed scheduler after merge to main (idempotent; owner instruction 2026-12-03). */
export type ImportDataset = { id: string; title: string; auto?: boolean; records: ImportRecord[] };

const V = "2026-12-03";
const USE = "https://iq.usembassy.gov/medical-facilities-and-specialists-in-erbil/";

export const DATASETS: ImportDataset[] = [
  {
    id: "kurdistan-2026-12",
    title: "Kurdistan Region — verified first batch (2026-12-03)",
    auto: true,
    records: [
      { key: "eih-erbil", name: "Erbil International Hospital", category: "health", city: "Erbil", countryCode: "IQ", address: "100 m Road, near Makhmur Square", phone: "+964 751 128 3030", email: "info@eiherbil.com", website: "https://eiherbil.com/", hoursMode: "always", lat: 36.1576952, lng: 43.9823408, point: "https://www.openstreetmap.org/way/767635501", source: "https://eiherbil.com/contact/", verifiedAt: V },
      { key: "shar-erbil", name: "Shar Private Hospital", category: "health", city: "Erbil", countryCode: "IQ", address: "100m Road", phone: "+964 751 727 0909", website: "https://www.shar-hospital.net/", hoursMode: "always", lat: 36.1608851, lng: 43.9669898, point: "https://www.openstreetmap.org/node/8699264218", source: "https://www.shar-hospital.net/", verifiedAt: V },
      { key: "zheen-erbil", name: "Zheen International Hospital", category: "health", city: "Erbil", countryCode: "IQ", address: "100 meter Road at Koya intersection", phone: "+964 66 255 2518", website: "https://www.zheen-hospital.com/", lat: 36.1944524, lng: 44.044492, point: "https://www.openstreetmap.org/node/3368090884", source: USE, verifiedAt: V },
      { key: "par-erbil", name: "PAR Hospital", category: "health", city: "Erbil", countryCode: "IQ", address: "60 meter Road at Mamostayan Quarter", phone: "+964 66 210 7001", website: "https://www.parhospital.org/", lat: 36.1831311, lng: 44.0266203, point: "https://www.openstreetmap.org/way/992138675", source: USE, verifiedAt: V },
      { key: "uod-duhok", name: "University of Duhok", category: "education", city: "Duhok", countryCode: "IQ", address: "Zakho Street 38", website: "https://uod.ac/", lat: 36.8632502, lng: 42.9206246, point: "https://www.openstreetmap.org/way/514544364", source: "https://uod.ac/students/accommodation/contact-us/", verifiedAt: V },
      { key: "uos-sulaymaniyah", name: "University of Sulaimani", category: "education", city: "Sulaymaniyah", countryCode: "IQ", address: "New Campus, Kirkuk Main Road", website: "https://univsul.edu.iq/", lat: 35.5781041, lng: 45.360949, point: "https://www.openstreetmap.org/relation/7145771", source: "https://isc.univsul.edu.iq/contact-us/", verifiedAt: V },
      { key: "meatmoot-erbil", name: "Meat Moot Erbil", category: "food", city: "Erbil", countryCode: "IQ", address: "Gulan Street", phone: "+964 750 077 4445", website: "https://meatmoot.com.tr/branches/erbil/", hours: { mon: "12:00-23:30", tue: "12:00-23:30", wed: "12:00-23:30", thu: "12:00-23:30", fri: "12:00-23:30", sat: "12:00-23:30", sun: "12:00-23:30" }, lat: 36.2101887, lng: 43.9885925, point: "https://www.openstreetmap.org/node/10701101805", source: "https://meatmoot.com.tr/branches/erbil/", verifiedAt: V },
    ],
  },
];
export const datasetById = (id: string) => DATASETS.find((d) => d.id === id);

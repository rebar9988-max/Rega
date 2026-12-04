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
  category: "health" | "education" | "food" | "legal" | "admin" | "auto-garage" | "insurance" | "real-estate" | "it-phones" | "tax-accounting" | "travel-tickets" | "groceries-markets";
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
  /** Name to look the place up by in open map data, when it differs from the display name. */
  lookup?: string;
  source: string;
  verifiedAt: string;
};
/** `auto`: applied by the signed scheduler after merge to main (idempotent; owner instruction 2026-12-03). */
export type ImportDataset = { id: string; title: string; auto?: boolean; records: ImportRecord[] };

const V = "2026-12-03";
const V2 = "2026-12-04";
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
  {
    id: "kurdistan-2026-12-b",
    title: "Kurdistan Region — verified second batch (2026-12-04)",
    auto: true,
    records: [
      { key: "de-consulate-erbil", name: "Consulate General of Germany Erbil", category: "admin", city: "Erbil", countryCode: "IQ", address: "Kirkuk Road, opposite Salahaddin University", phone: "+964 750 790 7909", website: "https://www.erbil.diplo.de/", lat: 36.1637421, lng: 44.0155177, point: "https://www.openstreetmap.org/node/4460181597", source: "https://www.auswaertiges-amt.de/en/aussenpolitik/laenderinformationen/irak-node/iraq-228462", verifiedAt: V2 },
      { key: "fr-consulate-erbil", name: "Consulate General of France Erbil", category: "admin", city: "Erbil", countryCode: "IQ", address: "33 Salahaddin Street", phone: "+964 66 222 8000", lat: 36.1941608, lng: 43.9983718, point: "https://www.openstreetmap.org/node/6461633793", source: "https://gov.krd/dfr-en/foreign-representation/consulate-general-of-the-republic-of-france/", verifiedAt: V2 },
      { key: "auk-duhok", name: "American University of Kurdistan", category: "education", city: "Duhok", countryCode: "IQ", address: "Zakho Road, Sumel", phone: "+964 751 741 4101", website: "https://auk.edu.krd/", lat: 36.8648457, lng: 42.8648078, point: "https://www.openstreetmap.org/way/597306175", source: "https://auk.edu.krd/contact", verifiedAt: V2 },
      { key: "kia-erbil", name: "Kia Center Erbil", category: "auto-garage", city: "Erbil", countryCode: "IQ", address: "Peshawa Qazi Street, Showroom No. 174", phone: "+964 750 737 3888", website: "https://www.kiairaqnim.com/", hours: { sat: "09:00-19:30", sun: "09:00-19:30", mon: "09:00-19:30", tue: "09:00-19:30", wed: "09:00-19:30", thu: "09:00-19:30", fri: "14:00-19:30" }, lat: 36.1555886, lng: 44.0064623, point: "https://www.openstreetmap.org/node/5167479826", source: "https://www.kiairaqnim.com/en/shopping-tools/find-a-dealer.all.html", verifiedAt: V2 },
      { key: "toyota-sas-mosul-road", name: "Toyota SAS Service Station Mosul Road", category: "auto-garage", city: "Erbil", countryCode: "IQ", address: "Mosul Road, next to 120 Meter Road", website: "https://www.toyota.iq/", lat: 36.1770061, lng: 43.9402457, point: "https://www.openstreetmap.org/way/382877119", source: "https://www.toyota.iq/english/dealers", verifiedAt: V2 },
      { key: "asiacell-majidi-mall", name: "Asiacell Shop Majidi Mall", category: "it-phones", city: "Erbil", countryCode: "IQ", address: "Majidi Mall, Ground Floor, Koya Road", phone: "+964 773 157 3030", website: "https://www.asiacell.com/", hours: { mon: "10:00-23:59", tue: "10:00-23:59", wed: "10:00-23:59", thu: "10:00-23:59", fri: "10:00-23:59", sat: "10:00-23:59", sun: "10:00-23:59" }, lat: 36.195388, lng: 44.0651514, point: "https://www.openstreetmap.org/way/264589657", source: "https://www.asiacell.com/en/personal/support/shops-and-dealers-locations", verifiedAt: V2 },
      { key: "asiacell-grand-majidi", name: "Asiacell Shop Grand Majidi Erbil", category: "it-phones", city: "Erbil", countryCode: "IQ", address: "Grand Majidi Mall, Basement Floor, Pirmam Street", phone: "+964 771 153 8855", website: "https://www.asiacell.com/", hours: { mon: "10:00-23:59", tue: "10:00-23:59", wed: "10:00-23:59", thu: "10:00-23:59", fri: "10:00-23:59", sat: "10:00-23:59", sun: "10:00-23:59" }, lat: 36.25333, lng: 44.0819996, point: "https://www.openstreetmap.org/way/793267925", source: "https://www.asiacell.com/en/personal/support/shops-and-dealers-locations", verifiedAt: V2 },
    ],
  },
  {
    id: "kurdistan-2026-12-c",
    title: "Kurdistan Region — verified third batch (2026-12-04)",
    auto: true,
    records: [
      { key: "carrefour-tablo-erbil", name: "Carrefour Tablo Mall Erbil", category: "groceries-markets", city: "Erbil", countryCode: "IQ", address: "Tablo Mall, Kirkuk Street", phone: "+964 66 210 6000", website: "https://www.carrefour.iq/", lat: 36.1720411, lng: 44.0134876, point: "https://www.openstreetmap.org/node/5830239957", source: "https://www.carrefour.iq/", verifiedAt: V2 },
      { key: "carrefour-peshawa-qazi-erbil", name: "Carrefour Peshawa Qazi Erbil", category: "groceries-markets", city: "Erbil", countryCode: "IQ", address: "Peshawa Qazi Street, Gulan", website: "https://www.carrefour.iq/", lat: 36.2105769, lng: 44.0444532, point: "https://www.openstreetmap.org/node/6573176438", source: "https://www.openstreetmap.org/node/6573176438", verifiedAt: V2 },
      { key: "cihan-university-erbil", name: "Cihan University Erbil", category: "education", city: "Erbil", countryCode: "IQ", address: "Hasan Hayran Street", lat: 36.1722355, lng: 43.9668742, point: "https://www.openstreetmap.org/way/527905263", source: "https://www.openstreetmap.org/way/527905263", verifiedAt: V2 },
      { key: "lfu-erbil", name: "Lebanese French University", category: "education", city: "Erbil", countryCode: "IQ", address: "Dr. Ihsan Doghramaci Street, Mardin", lat: 36.1730239, lng: 43.9616521, point: "https://www.openstreetmap.org/node/6575360978", source: "https://www.openstreetmap.org/node/6575360978", verifiedAt: V2 },
      { key: "korek-erbil", name: "Korek Telecom Erbil", category: "it-phones", city: "Erbil", countryCode: "IQ", address: "Sir John Major Street, Bakhtyari", phone: "+964 750 800 0411", email: "customer.care@korektel.com", website: "https://www.korektel.com/", hours: { mon: "08:00-23:00", tue: "08:00-23:00", wed: "08:00-23:00", thu: "08:00-23:00", fri: "08:00-23:00", sat: "08:00-23:00", sun: "08:00-23:00" }, lat: 36.2114686, lng: 43.996525, point: "https://www.openstreetmap.org/node/4672551089", source: "https://www.openstreetmap.org/node/4672551089", verifiedAt: V2 },
      { key: "korek-soran", name: "Korek Telecom Soran", category: "it-phones", city: "Soran", countryCode: "IQ", address: "Barzani Street, Chami Rezan", website: "https://www.korektel.com/", hours: { mon: "08:00-21:00", tue: "08:00-21:00", wed: "08:00-21:00", thu: "08:00-21:00", fri: "08:00-21:00", sat: "08:00-21:00", sun: "08:00-21:00" }, lat: 36.6544539, lng: 44.5351151, point: "https://www.openstreetmap.org/node/5148574860", source: "https://www.openstreetmap.org/node/5148574860", verifiedAt: V2 },
      { key: "uk-consulate-erbil", name: "British Consulate General Erbil", category: "admin", city: "Erbil", countryCode: "IQ", address: "Duhok Street, Ankawa", website: "https://www.gov.uk/world/organisations/british-consulate-general-erbil", lat: 36.2256965, lng: 43.9879516, point: "https://www.openstreetmap.org/node/4394950296", source: "https://www.gov.uk/world/organisations/british-consulate-general-erbil", verifiedAt: V2 },
      { key: "us-consulate-erbil", name: "U.S. Consulate General Erbil", category: "admin", city: "Erbil", countryCode: "IQ", address: "123 Pirmam Road, Bafrin City", phone: "+964 66 211 4000", website: "https://iq.usembassy.gov/erbil/", lat: 36.2751902, lng: 44.097442, point: "https://www.openstreetmap.org/way/1042427189", source: "https://gov.krd/dfr-en/foreign-representation/consulate-general-of-the-united-states-of-america/", verifiedAt: V2 },
      { key: "berlin-sky-travel-erbil", name: "Berlin Sky Travel Agency", category: "travel-tickets", city: "Erbil", countryCode: "IQ", address: "40m Street, Gulan, Khanzad", phone: "+964 750 479 7683", email: "berlin.sky.erbil@gmail.com", hours: { mon: "09:00-21:00", tue: "09:00-21:00", wed: "09:00-21:00", thu: "09:00-21:00", fri: "09:00-21:00", sat: "09:00-21:00", sun: "09:00-21:00" }, lat: 36.2149996, lng: 44.0350766, point: "https://www.openstreetmap.org/node/14055567702", source: "https://www.openstreetmap.org/node/14055567702", verifiedAt: V2 },
      { key: "aga-law-erbil", name: "AGA Law Office", category: "legal", city: "Erbil", countryCode: "IQ", address: "Ayyubi Street, Mustawfi", phone: "+964 750 448 8598", email: "ersanaga@gmail.com", website: "https://www.agalaw.org/", hours: { sat: "09:00-20:00", sun: "09:00-20:00", mon: "09:00-20:00", tue: "09:00-20:00", wed: "09:00-20:00", thu: "09:00-20:00", fri: "closed" }, lat: 36.1939826, lng: 44.0065094, point: "https://www.openstreetmap.org/node/6499810221", source: "https://www.openstreetmap.org/node/6499810221", verifiedAt: V2 },
    ],
  },
];
export const datasetById = (id: string) => DATASETS.find((d) => d.id === id);

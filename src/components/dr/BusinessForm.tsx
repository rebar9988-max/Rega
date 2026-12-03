"use client";

/**
 * Admin create/edit form: business details, address and a confirmed map location. Everything is validated again
 * on the server (saveBusinessAction); this component only helps the admin fill it in correctly.
 *
 * Owners use three steps: business and contact details, location and opening hours, then photos and review. All panels stay mounted.
 * Valid draft progress is saved through the existing server action; staff keep the single-page form.
 */
import dynamic from "next/dynamic";
import { useCallback, useActionState, useMemo, useRef, useState, useTransition, useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { TRANSPORT_TYPES } from "@/config/travel";
import { LOCALES, LOCALE_META, localeSuffix, type Locale } from "@/config/locales";
import { isValidCoordinate } from "@/lib/coordinates";
import { AddressSearch } from "@/components/location/AddressSearch";
import type { AddressResult } from "@/lib/address-result";
import { isCompletePostalCode, type GeocodeHit, type PostalHit } from "@/lib/geocoder-parse";
import { geocodeAction, postalLookupAction, saveBusinessAction, type BusinessFormState } from "@/app/dr/businesses/actions";
import { parseOpeningHours, WEEK, type HoursMode, type HoursException, type WeekDay } from "@/lib/opening-hours";
import { normalizeWhatsapp } from "@/lib/whatsapp";
import { BusinessImageField } from "./BusinessImageField";
import { PhotosField } from "./PhotosField";
import { BusinessHoursEditor } from "./BusinessHoursEditor";
import { HoursExceptionsEditor } from "./HoursExceptionsEditor";
import { siFacebook, siInstagram, siSnapchat, siTiktok } from "simple-icons";

/** Official brand marks (simple-icons, CC0) beside each social field; Snapchat's ghost is drawn black for contrast. */
const SOCIAL_ICON = { instagram: siInstagram, snapchat: siSnapchat, facebook: siFacebook, tiktok: siTiktok } as const;

const LocationPicker = dynamic(() => import("./LocationPicker").then((m) => m.LocationPicker), {
  ssr: false,
  loading: () => <div className="h-80 animate-pulse rounded-[var(--radius-card)] bg-surface-2" aria-hidden="true" />,
});

export type FormCity = { id: string; name: string; names: string[]; countryCode: string; lat: number | null; lng: number | null };
export type FormInitial = {
  id?: string; name?: string; nameCkb?: string; categoryId?: string; description?: string; descriptionCkb?: string;
  phone?: string; whatsapp?: string; email?: string; website?: string; instagramUrl?: string; snapchatUrl?: string; facebookUrl?: string; tiktokUrl?: string; addressLine1?: string; postalCode?: string; city?: string; countryCode?: string;
  latitude?: number | null; longitude?: number | null; coordsSource?: string | null; coordsVerified?: boolean;
  status?: string;
  hoursMode?: HoursMode; hours?: Partial<Record<WeekDay, string>>; holidaysClosed?: boolean; hoursExceptions?: HoursException[]; logoUrl?: string | null; coverUrl?: string | null; photos?: string[];
  /** Description per language (key = locale code; field name is description<Suffix>). */
  translations?: Partial<Record<Locale, string>>;
  languages?: string[];
  /** Rega24Travel details (from the business tags). */
  transportTypes?: string[]; serviceAreas?: string[];
};

type Step = 1 | 2 | 3;
const STEPS = [1, 2, 3] as const;
type Section = 1 | 2 | 3 | 4 | 5;
/** Line icons for the step headings (24px, currentColor). */
const STEP_ICONS: Record<Section, string> = {
  1: "M4 9h16l-1.5-5h-13zM5 9v11h14V9M9 20v-6h6v6",
  2: "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z",
  3: "M12 22s7-6.1 7-12a7 7 0 0 0-14 0c0 5.9 7 12 7 12zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  4: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
  5: "M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM9 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM21 16l-5-5-9 9",
};
/** A step heading: the red icon tile and title of the design; decorative icon, the legend text names the section. */
function StepTitle({ step, children }: { step: Section; children: React.ReactNode }) {
  return <span className="flex items-center gap-3">
    <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand text-brand-ink">
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={STEP_ICONS[step]} /></svg>
    </span>
    <span>{children}</span>
  </span>;
}

const input = "min-h-12 w-full rounded-xl border border-line bg-surface px-3 text-base outline-none focus:border-brand aria-[invalid=true]:border-brand";

export function BusinessForm({ initial, categories, countries, cities, canPublish, storageReady, maxPhotos, travelCategoryIds = [] }: {
  initial: FormInitial; categories: { id: string; name: string }[]; countries: { code: string; name: string }[];
  cities: FormCity[]; canPublish: boolean; storageReady: boolean; maxPhotos: number;
  /** Categories of Rega24Travel: choosing one shows the transport types and service areas. */
  travelCategoryIds?: string[];
}) {
  const t = useTranslations("bizForm");
  const tm = useTranslations("map");
  const tt = useTranslations("travel");
  const locale = useLocale() as Locale;
  const dir = LOCALE_META[locale].dir;
  const [state, formAction, saving] = useActionState<BusinessFormState, FormData>(saveBusinessAction, undefined);
  const wizard = !canPublish;
  const isDraft = !initial.status || initial.status === "draft";
  const formRef = useRef<HTMLFormElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<Step>(1);
  const [reviewImages, setReviewImages] = useState<string[]>([]);
  const [reviewContact, setReviewContact] = useState<string[]>([]);
  const [stepErrors, setStepErrors] = useState<string[]>([]);
  const attemptedRevision = useRef(0);
  const [dirtyAt, setDirtyAt] = useState(0);
  const [mediaBusy, setMediaBusy] = useState(0);
  const onMediaBusy = useCallback((delta: number) => { setMediaBusy((n) => n + delta); }, []);
  const onMediaChange = useCallback(() => setDirtyAt(Date.now()), []);
  const [categorySearch, setCategorySearch] = useState("");
  const [name, setName] = useState(initial.name ?? "");
  const [wa, setWa] = useState(initial.whatsapp ?? "");
  const [categoryId, setCategoryId] = useState(initial.categoryId ?? "");
  const [country, setCountry] = useState(initial.countryCode ?? "DE");
  const [city, setCity] = useState(initial.city ?? "");
  const [address, setAddress] = useState(initial.addressLine1 ?? "");
  const [postal, setPostal] = useState(initial.postalCode ?? "");
  const [lat, setLat] = useState(initial.latitude != null ? String(initial.latitude) : "");
  const [lng, setLng] = useState(initial.longitude != null ? String(initial.longitude) : "");
  const [source, setSource] = useState(initial.coordsSource ?? "");
  const [confirmed, setConfirmed] = useState(Boolean(initial.coordsVerified));
  const [lookup, setLookup] = useState<{ status: "idle" | "hits" | "not_found" | "unavailable"; hits: GeocodeHit[] }>({ status: "idle", hits: [] });
  const [finding, startFinding] = useTransition();
  /** Postal code -> area: the map flies there and the city is suggested (filled in when empty or filled by an earlier lookup). */
  const [postalHit, setPostalHit] = useState<PostalHit | null>(null);
  const [postalBusy, setPostalBusy] = useState(false);
  const lookedUp = useRef(`${initial.countryCode ?? "DE"}:${(initial.postalCode ?? "").trim()}`);
  const autoCity = useRef<string | null>(null);
  const cityRef = useRef(city);
  cityRef.current = city;
  const citiesRef = useRef(cities);
  citiesRef.current = cities;
  useEffect(() => {
    const code = postal.trim();
    const key = `${country}:${code}`;
    if (key === lookedUp.current) return;
    if (!isCompletePostalCode(code, country)) { lookedUp.current = ""; setPostalHit(null); return; }
    let stale = false;
    const timer = setTimeout(async () => {
      lookedUp.current = key;
      setPostalBusy(true);
      try {
        const res = await postalLookupAction({ postalCode: code, countryCode: country });
        if (stale) return;
        setPostalHit(res.ok ? res.hit : null);
        if (res.ok && res.hit.place && (!cityRef.current.trim() || cityRef.current === autoCity.current)) {
          const known = citiesRef.current.find((c) => c.countryCode === country && c.names.some((n) => n.toLocaleLowerCase() === res.hit.place.toLocaleLowerCase()));
          autoCity.current = known?.name ?? res.hit.place;
          setCity(autoCity.current);
          setDirtyAt(Date.now());
        }
      } catch {
        if (!stale) setPostalHit(null); // the lookup is a convenience: the form works without it
      } finally {
        if (!stale) setPostalBusy(false);
      }
    }, 500);
    return () => { stale = true; clearTimeout(timer); setPostalBusy(false); };
  }, [postal, country]);
  const [, startSubmit] = useTransition();
  const bad = (f: string) => state?.fields?.includes(f) || stepErrors.includes(f) || undefined;
  /** The business as far as it is saved: a draft saved from this form carries its id, so the next save updates it. */
  // Remembered here because a later failed save replaces `state`, and the draft must stay the one being edited.
  const [draftId, setDraftId] = useState<string | undefined>(undefined);
  const [savedAt, setSavedAt] = useState(0);
  if (state?.draft && (state.draft.id !== draftId || state.draft.at !== savedAt)) {
    setDraftId(state.draft.id);
    setSavedAt(state.draft.at);
  }
  const businessId = draftId ?? initial.id;
  const show = (n: number) => !wizard || step === n;
  const unsaved = wizard && dirtyAt > savedAt;

  // Leaving the page with changes that were not saved: the browser asks first.
  useEffect(() => {
    if (!unsaved) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsaved]);

  useEffect(() => {
    if (!wizard || !isDraft || !unsaved || saving || mediaBusy > 0 || name.trim().length < 2) return;
    const timer = setTimeout(() => {
      if (!formRef.current || attemptedRevision.current >= dirtyAt) return;
      const data = new FormData(formRef.current);
      // Avoid saving partially typed optional fields or half an address/coordinate pair.
      const text = (key: string) => String(data.get(key) ?? "").trim();
      const address = text("addressLine1"), city = text("city");
      if ((address || city) && (address.length < 3 || !city)) return;
      if (Boolean(text("latitude")) !== Boolean(text("longitude"))) return;
      if (text("whatsapp") && !normalizeWhatsapp(text("whatsapp"), text("countryCode")).ok) return;
      if ([...formRef.current.elements].some((el) => el instanceof HTMLInputElement && el.value && !el.validity.valid)) return;
      attemptedRevision.current = dirtyAt;
      data.set("intent", "draft"); data.set("draftRevision", String(dirtyAt));
      startSubmit(() => formAction(data));
    }, 1800);
    return () => clearTimeout(timer);
  }, [wizard, isDraft, unsaved, saving, mediaBusy, name, dirtyAt, formAction, startSubmit]);

  const latNum = lat.trim() === "" ? NaN : Number(lat);
  const lngNum = lng.trim() === "" ? NaN : Number(lng);
  const coordsGiven = lat.trim() !== "" || lng.trim() !== "";
  const coordsOk = isValidCoordinate(latNum, lngNum);
  const value = coordsOk ? { lat: latNum, lng: lngNum } : null;
  const countryCities = cities.filter((c) => c.countryCode === country);
  const cityMatch = useMemo(() => countryCities.find((c) => c.names.some((n) => n.toLocaleLowerCase() === city.trim().toLocaleLowerCase())), [countryCities, city]);
  const cityCentre = cityMatch?.lat != null && cityMatch.lng != null ? { lat: cityMatch.lat, lng: cityMatch.lng } : null;

  const waResult = wa.trim() ? normalizeWhatsapp(wa, country) : null;
  /** A city from the list, or a new name the server checks against the address search before adding it. */
  const cityKnownOrNew = Boolean(cityMatch) || city.trim().length >= 2;

  /** What is missing on a step (convenience only: the server checks everything again). */
  function missingOn(n: number): string[] {
    if (n === 1) return [...(name.trim().length < 2 ? ["name"] : []), ...(categoryId ? [] : ["categoryId"]), ...contactInvalid(["website"])];
    if (n === 2) return [
      ...(address.trim().length < 3 ? ["addressLine1"] : []), ...(cityKnownOrNew ? [] : ["city"]), ...(country ? [] : ["countryCode"]),
      ...(coordsOk && confirmed ? [] : ["latitude"]), ...hoursInvalid(),
    ];
    if (n === 3) return contactInvalid(["instagramUrl", "snapchatUrl", "facebookUrl", "tiktokUrl"]);
    return [];
  }
  /** Contact fields that are filled in but not valid: WhatsApp, website and the four social links (each optional). */
  function contactInvalid(keys: string[]): string[] {
    const socialDomains: Record<string, string> = { instagramUrl: "instagram.com", snapchatUrl: "snapchat.com", facebookUrl: "facebook.com", tiktokUrl: "tiktok.com" };
    const invalidUrls = keys.filter((key) => {
      const field = formRef.current?.elements.namedItem(key);
      if (!(field instanceof HTMLInputElement) || !field.value) return false;
      if (!field.validity.valid) return true;
      const domain = socialDomains[key];
      if (!domain) return false;
      try {
        const url = new URL(field.value);
        return url.protocol !== "https:" || !(url.hostname === domain || url.hostname.endsWith(`.${domain}`));
      } catch { return true; }
    });
    return [...(keys.includes("website") && waResult && !waResult.ok ? ["whatsapp"] : []), ...invalidUrls];
  }
  function hoursInvalid(): string[] {
    if (!formRef.current) return [];
    const data = new FormData(formRef.current);
    const hours = parseOpeningHours(Object.fromEntries([
      ...WEEK.map((day) => [day, String(data.get(`hours_${day}`) ?? "")] as const),
      ["mode", String(data.get("hoursMode") ?? "custom")] as const,
    ]));
    return hours.ok ? [] : hours.invalid.map((day) => day === "mode" ? "hoursMode" : `hours_${day}`);
  }

  function goTo(n: Step) {
    if (n === 3 && formRef.current) {
      const data = new FormData(formRef.current);
      setReviewImages([data.get("logoUrl"), data.get("coverUrl"), ...data.getAll("photoUrls")].filter((v): v is string => typeof v === "string" && v.startsWith("https://")));
      setReviewContact(["phone", "email", "whatsapp", "website", "instagramUrl", "snapchatUrl", "facebookUrl", "tiktokUrl"].map((key) => data.get(key)).filter((v): v is string => typeof v === "string" && Boolean(v)));
    }
    setStep(n);
    setStepErrors([]);
    formRef.current?.scrollIntoView?.({ block: "start" });
    requestAnimationFrame(() => panelRef.current?.focus());
  }

  function next() {
    const missing = missingOn(step);
    setStepErrors(missing);
    if (missing.length > 0) return;
    // Progress is kept on the server while the listing is still a draft, so a lost connection or a closed tab costs nothing.
    if (isDraft && formRef.current) {
      const data = new FormData(formRef.current);
      data.set("intent", "draft"); data.set("draftRevision", String(dirtyAt));
      startSubmit(() => formAction(data));
    }
    goTo((step + 1) as Step);
  }

  const reverseVersion = useRef(0);
  const [reverseResults, setReverseResults] = useState<AddressResult[]>([]);
  function selectAddress(result: AddressResult) {
    ++reverseVersion.current;
    setReverseResults([]);
    if (result.countryCode && countries.some(c => c.code === result.countryCode)) setCountry(result.countryCode);
    setAddress([result.street, result.houseNumber].filter(Boolean).join(" "));
    setPostal(result.postalCode);
    setCity(result.city);
    setPostalHit(null);
    lookedUp.current = `${result.countryCode || country}:${result.postalCode}`;
    place(result, "geocoded");
    // Choosing an address from the search is the confirmation: the pin is set and confirmed in one tap.
    setConfirmed(true);
    setDirtyAt(Date.now());
  }
  async function pickMap(v: { lat: number; lng: number }, fillAddress = false) {
    place(v, "manual");
    // Tapping or dragging the pin to the entrance is the confirmation too.
    setConfirmed(true);
    const version = ++reverseVersion.current;
    setReverseResults([]);
    try {
      const response = await fetch(`/api/v1/address?${new URLSearchParams({ lat: String(v.lat), lng: String(v.lng) })}`);
      if (!response.ok) return;
      const body = await response.json();
      if (version !== reverseVersion.current) return;
      const [first] = body.data as AddressResult[];
      if (fillAddress && first) { selectAddress({ ...first, lat: v.lat, lng: v.lng }); return; }
      setReverseResults(body.data);
    } catch { /* Coordinates remain usable when reverse lookup is unavailable. */ }
  }

  /** The device's own position (GPS): sets and confirms the pin and fills in the nearest address while the fields are empty. */
  const [gps, setGps] = useState<"idle" | "busy" | "denied">("idle");
  function useMyLocation() {
    if (!navigator.geolocation) return setGps("denied");
    setGps("busy");
    navigator.geolocation.getCurrentPosition(async (pos) => {
      setGps("idle");
      const v = { lat: Number(pos.coords.latitude.toFixed(6)), lng: Number(pos.coords.longitude.toFixed(6)) };
      const fill = !address.trim();
      await pickMap(v, fill);
    }, () => setGps("denied"), { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
  }

  function place(v: { lat: number; lng: number }, how: "geocoded" | "manual") {
    setLat(String(v.lat));
    setLng(String(v.lng));
    setSource(how);
    setConfirmed(false); // a new position always needs a fresh confirmation
  }

  function find() {
    startFinding(async () => {
      const res = await geocodeAction({ addressLine1: address, postalCode: postal.trim() || undefined, city: city.trim() || undefined, countryCode: country });
      if (!res.ok) return setLookup({ status: res.reason === "not_found" ? "not_found" : "unavailable", hits: [] });
      setLookup({ status: "hits", hits: res.hits });
      const best = res.hits.find((h) => h.precision === "address") ?? res.hits[0];
      place(best, "geocoded");
    });
  }

  return (
    <form
      ref={formRef}
      className="rega-business-form max-w-[800px] space-y-8"
      // The wizard checks each step itself (hidden steps would otherwise block the browser's own validation).
      noValidate={wizard}
      aria-busy={saving}
      onChange={() => setDirtyAt(Date.now())}
      // Dispatch manually (not via the action prop) so a server-side validation error never resets what was typed.
      onSubmit={(e) => {
        e.preventDefault();
        if (mediaBusy > 0) return;
        const data = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
        data.set("draftRevision", String(dirtyAt));
        if (wizard && data.get("intent") === "submit") {
          for (const n of [1, 2, 3] as const) {
            const missing = missingOn(n);
            if (missing.length) { goTo(n); setStepErrors(missing); return; }
          }
        }
        startSubmit(() => formAction(data));
      }}
    >
      {businessId && <input type="hidden" name="id" value={businessId} />}
      {wizard && (
        <nav aria-label={t("wizard.steps")}>
          {/* Three numbered circles on one line, joined by a line that turns red behind finished steps; done steps show a check and can be reopened. Order follows dir (RTL mirrors). */}
          <ol className="grid grid-cols-3" data-testid="wizard-steps">
            {STEPS.map((n) => {
              const done = n < step;
              const dot = <>
                <span aria-hidden="true" className={`relative z-10 grid size-9 place-items-center rounded-full text-sm font-bold ring-4 ring-bg ${step >= n ? "bg-brand text-brand-ink" : "border border-line bg-surface-2 text-muted"}`}>
                  {done ? <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 5 5L20 7" /></svg> : n}
                </span>
                <span className={`mt-1.5 text-center text-[0.7rem] leading-tight sm:text-xs ${step === n ? "font-bold text-ink" : "font-semibold text-muted"}`}>{t(`wizard.step${n}`)}</span>
              </>;
              return (
                <li key={n} aria-current={step === n ? "step" : undefined} data-testid={`wizard-step-${n}`}
                  className={`relative flex min-w-0 flex-col items-center px-0.5 ${n < 3 ? `after:absolute after:top-[1.125rem] after:start-1/2 after:h-0.5 after:w-full ${done ? "after:bg-brand" : "after:bg-line"}` : ""}`}>
                  {done && !saving && mediaBusy === 0
                    ? <button type="button" onClick={() => goTo(n)} className="flex flex-col items-center rounded-lg focus-visible:outline-2 focus-visible:outline-brand">{dot}</button>
                    : <div className="flex flex-col items-center">{dot}</div>}
                </li>
              );
            })}
          </ol>
        </nav>
      )}
      {state?.error && <p role="alert" className="rounded-xl bg-brand-soft px-4 py-3 text-sm font-semibold text-ink" data-testid="form-error">{t(state.error === "draft_changed" ? "wizard.draftChanged" : state.error === "published_incomplete" ? "publishedIncomplete" : state.error === "unverified" ? "unverifiedEmail" : state.error === "city_unknown" ? "cityUnknown" : state.error === "media_invalid" ? "mediaInvalid" : "invalid")}</p>}
      {stepErrors.length > 0 && <p role="alert" className="rounded-xl bg-brand-soft px-4 py-3 text-sm font-semibold text-ink" data-testid="step-error">{t(stepErrors.includes("latitude") && stepErrors.length === 1 ? "wizard.needPin" : "wizard.fixFields")}</p>}
      {state?.draft && !state.error && !unsaved && <p role="status" className="rounded-xl bg-surface-2 px-4 py-3 text-sm font-semibold" data-testid="draft-saved">{t("wizard.draftSaved")}</p>}

      <div ref={panelRef} tabIndex={-1} className="grid gap-8 outline-none">
      <div hidden={!show(1)}>
      <fieldset className="grid gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-5 ">
        <legend className="px-1 text-base font-bold"><StepTitle step={1}>{t("sectionBasics")}</StepTitle></legend>
        <label className="flex flex-col gap-1 text-sm font-semibold">{t("name")}
          <input name="name" required minLength={2} maxLength={200} value={name} onChange={(e) => setName(e.target.value)} className={input} aria-invalid={bad("name")} />
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">{t("nameCkb")}
          <input name="nameCkb" maxLength={200} defaultValue={initial.nameCkb} dir="rtl" className={input} />
        </label>
        <div className="space-y-2">
        <label className="flex flex-col gap-1 text-sm font-semibold">{t("categorySearch")}
          <input type="search" value={categorySearch} onChange={(e) => setCategorySearch(e.target.value)} className={input} autoComplete="off" />
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">{t("category")}
          <select
            name="categoryId"
            required
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className={input}
            aria-invalid={bad("categoryId")}
          >
            <option value="">{t("chooseCategory")}</option>
            {categories.filter((c) => c.id === categoryId || c.name.toLocaleLowerCase().includes(categorySearch.toLocaleLowerCase())).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        </div>
        {/* Rega24Travel details: always marked as sent, so a business leaving travel clears its transport details. */}
        <input type="hidden" name="travelDetails" value="1" />
        {travelCategoryIds.includes(categoryId) && (
          <fieldset className="grid gap-3 rounded-xl border border-line p-3" data-testid="travel-details">
            <legend className="px-1 text-sm font-bold">{tt("detailsTitle")}</legend>
            <div>
              <p className="mb-2 text-sm font-semibold">{tt("transportTypesLabel")}</p>
              <div className="flex flex-wrap gap-2">
                {TRANSPORT_TYPES.map((type) => (
                  <label key={type} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line px-3 text-sm has-[:checked]:border-brand has-[:checked]:bg-brand-soft">
                    <input type="checkbox" name="transportTypes" value={type} defaultChecked={initial.transportTypes?.includes(type)} className="size-4 accent-brand-control" />
                    {tt(`transport.${type}`)}
                  </label>
                ))}
              </div>
            </div>
            <label className="flex flex-col gap-1 text-sm font-semibold">{tt("serviceAreasLabel")}
              <textarea name="serviceAreas" rows={2} maxLength={600} defaultValue={initial.serviceAreas?.join(", ")} placeholder={tt("serviceAreasPlaceholder")} className={`${input} py-2`} />
              <span className="text-xs font-normal text-muted">{tt("serviceAreasHint")}</span>
            </label>
          </fieldset>
        )}
        <details className=" rounded-xl border border-line p-3"><summary className="cursor-pointer text-sm font-semibold">{t("optionalDetails")}</summary>
        <label className="mt-3 flex flex-col gap-1 text-sm font-semibold ">{t("description")}
          <textarea name="description" rows={3} maxLength={8000} defaultValue={initial.description} className={`${input} py-2`} />
        </label>
        <details className="rounded-xl border border-line px-4 py-3 " open={LOCALES.some((l) => initial.translations?.[l])}>
          <summary className="cursor-pointer text-sm font-semibold">{t("translations")}</summary>
          <p className="mt-2 text-xs text-muted">{t("translationsHint")}</p>
          <div className="mt-3 grid gap-4 ">
            {LOCALES.map((l) => (
              <label key={l} className="flex flex-col gap-1 text-sm font-semibold" lang={LOCALE_META[l].htmlLang}>
                <span>{t("descriptionIn", { language: LOCALE_META[l].nativeName })}</span>
                <textarea name={`description${localeSuffix(l)}`} rows={3} maxLength={8000} dir={LOCALE_META[l].dir} defaultValue={initial.translations?.[l] ?? ""} className={`${input} py-2`} />
              </label>
            ))}
          </div>
        </details>
        <fieldset className="">
          <legend className="mb-2 text-sm font-semibold">{t("languagesSpoken")}</legend>
          <div className="flex flex-wrap gap-2">
            {LOCALES.map((l) => (
              <label key={l} className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-line px-3 text-sm has-[:checked]:border-brand has-[:checked]:bg-brand-soft">
                <input type="checkbox" name="languages" value={l} defaultChecked={initial.languages?.includes(l)} className="size-4 accent-brand-control" />
                <span lang={LOCALE_META[l].htmlLang}>{LOCALE_META[l].nativeName}</span>
              </label>
            ))}
          </div>
        </fieldset>
        </details>
      </fieldset>
      </div>

      <div hidden={!show(1)}>
      <fieldset className="grid gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-5 ">
        <legend className="px-1 text-base font-bold"><StepTitle step={2}>{t("sectionContact")}</StepTitle></legend>
        <p className="text-xs text-muted ">{t("publicContactHint")}</p>
        <label className="flex flex-col gap-1 text-sm font-semibold">{t("phone")}
          <input name="phone" type="tel" dir="ltr" maxLength={50} defaultValue={initial.phone} className={input} />
        </label>
        <div className="flex flex-col gap-1">
          <label className="flex flex-col gap-1 text-sm font-semibold">{t("whatsapp")}
            <input name="whatsapp" type="tel" dir="ltr" maxLength={50} placeholder="+49 178 1234567" value={wa} onChange={(e) => setWa(e.target.value)} className={input}
              aria-invalid={bad("whatsapp") || (waResult && !waResult.ok ? true : undefined)} aria-describedby="whatsapp-hint" data-testid="whatsapp" />
          </label>
          <span id="whatsapp-hint" className={`text-xs ${waResult && !waResult.ok ? "font-semibold text-brand-text" : "text-muted"}`} data-testid="whatsapp-hint">
            {waResult && !waResult.ok ? t("whatsappInvalid") : waResult?.ok ? t("whatsappSaved", { number: waResult.value }) : t("whatsappHint")}
          </span>
        </div>
        <label className="flex flex-col gap-1 text-sm font-semibold">{t("email")}
          <input name="email" type="email" dir="ltr" maxLength={200} defaultValue={initial.email} className={input} aria-invalid={bad("email")} />
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">{t("website")}
          <input name="website" type="url" dir="ltr" maxLength={300} placeholder="https://" defaultValue={initial.website} className={input} aria-invalid={bad("website")} />
        </label>
      </fieldset>

      </div>

      <div hidden={!show(2)} className="grid gap-8">
      <fieldset className="space-y-4 rounded-[var(--radius-card)] border border-line bg-surface p-5">
        <legend className="px-1 text-base font-bold"><StepTitle step={3}>{t("sectionLocation")}</StepTitle></legend>
        <div className="grid gap-2">
          <AddressSearch country={country} onSelect={selectAddress} />
          <button type="button" onClick={useMyLocation} disabled={gps === "busy"} data-testid="use-my-location"
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-bold hover:border-brand hover:text-brand-text disabled:opacity-60">
            <svg viewBox="0 0 24 24" className="size-5 text-brand-text" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /><circle cx="12" cy="12" r="7" /></svg>
            {gps === "busy" ? t("finding") : t("useMyLocation")}
          </button>
          {gps === "denied" && <p role="alert" className="text-sm text-brand-text" data-testid="gps-denied">{t("gpsDenied")}</p>}
        </div>
        <div className="grid gap-4  lg:grid-cols-4">
          <label className="flex flex-col gap-1 text-sm font-semibold lg:col-span-2">{t("address")}
            <input name="addressLine1" required minLength={3} maxLength={300} value={address} onChange={(e) => setAddress(e.target.value)} className={input} aria-invalid={bad("addressLine1")} />
          </label>
          <label className="flex flex-col gap-1 text-sm font-semibold">{t("postalCode")}
            <input name="postalCode" maxLength={20} dir="ltr" autoComplete="postal-code" value={postal} onChange={(e) => setPostal(e.target.value)} className={input} aria-busy={postalBusy || undefined} data-testid="postal-code" />
          </label>
          <label className="flex flex-col gap-1 text-sm font-semibold">{t("country")}
            <select name="countryCode" required value={country} onChange={(e) => setCountry(e.target.value)} className={input} aria-invalid={bad("countryCode")}>
              {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
            </select>
          </label>
          <div className="flex flex-col gap-1 lg:col-span-2">
            <label className="flex flex-col gap-1 text-sm font-semibold">{t("city")}
              <input name="city" required maxLength={120} list="city-options" value={city} onChange={(e) => setCity(e.target.value)} className={input} aria-invalid={bad("city")} aria-describedby="city-hint" />
            </label>
            <span id="city-hint" className="text-xs text-muted">{t("cityHint")}</span>
            <datalist id="city-options">{countryCities.map((c) => <option key={c.id} value={c.name} />)}</datalist>
          </div>
          <div className="flex items-end lg:col-span-2">
            <button type="button" onClick={find} disabled={finding || address.trim().length < 3 || !(city.trim() || postal.trim())} data-testid="find-location"
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border-2 border-brand px-4 text-sm font-bold text-brand-text hover:bg-brand hover:text-brand-ink disabled:opacity-50">
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></svg>
              {finding ? t("finding") : t("findLocation")}
            </button>
          </div>
        </div>

        <div aria-live="polite">
          {postalHit && (
            <p data-testid="postal-match" className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line px-3 py-2 text-sm">
              <bdi className="min-w-0 flex-1 font-semibold">{[postal.trim(), postalHit.place].filter(Boolean).join(" · ")}</bdi>
              {postalHit.place && postalHit.place.toLocaleLowerCase() !== city.trim().toLocaleLowerCase() && (
                <button type="button" data-testid="postal-use-city" className="min-h-9 rounded-lg border border-line px-3 text-xs font-semibold hover:border-brand hover:text-brand-text"
                  onClick={() => { autoCity.current = postalHit.place; setCity(postalHit.place); setDirtyAt(Date.now()); }}>{t("useSuggestion")}</button>
              )}
            </p>
          )}
          {(lookup.status === "not_found" || lookup.status === "unavailable") && (
            <p role="alert" data-testid="geocode-message" className="rounded-xl bg-brand-soft px-4 py-3 text-sm font-semibold text-ink">{lookup.status === "not_found" ? t("notFound") : t("geocodeUnavailable")}</p>
          )}
          {lookup.status === "hits" && (
            <div data-testid="geocode-hits">
              <p className="mb-2 text-sm font-semibold">{t("suggestions")}</p>
              <ul className="space-y-2">
                {lookup.hits.map((h, i) => (
                  <li key={i} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line px-3 py-2 text-sm">
                    <span className="min-w-0 flex-1"><bdi>{h.label}</bdi> <span className={`ms-1 text-xs font-semibold ${h.precision === "address" ? "text-[oklch(0.45_0.12_150)]" : "text-brand-text"}`}>· {t(`precision_${h.precision}`)}</span></span>
                    <button type="button" className="min-h-9 rounded-lg border border-line px-3 text-xs font-semibold hover:border-brand hover:text-brand-text" onClick={() => place(h, "geocoded")}>{t("useSuggestion")}</button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <p className="text-sm text-muted">{t("pickerHint")}</p>
        {/* Mounted only while its step is on screen: a map created in a hidden box would have no size. */}
        {show(2) && reverseResults.length > 0 && <div className="rounded-xl border border-line bg-surface p-3"><p className="text-sm">{t("useSuggestion")}</p>{reverseResults.map((result, i) => <button key={i} type="button" className="block min-h-11 w-full p-3 text-start text-sm hover:bg-brand-soft" onClick={() => selectAddress(result)}>{result.label}</button>)}</div>}
        {show(2) && <LocationPicker value={value} focus={postalHit} fallbackCenter={cityCentre} onPick={pickMap} label={t("location")} unavailable={tm("unavailable")} dir={dir} />}

        {coordsOk && confirmed && (
          <p role="status" className="flex items-center gap-3 rounded-xl border border-[oklch(0.45_0.12_150)] bg-surface px-4 py-3 text-sm" data-testid="location-confirmed">
            <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-[oklch(0.45_0.12_150)] text-white">
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 5 5L20 7" /></svg>
            </span>
            <span><span className="font-bold text-[oklch(0.4_0.12_150)]">{t("locationSet")}</span><br /><span className="text-muted">{t("locationSetHint")}</span></span>
          </p>
        )}
        {/* Coordinates are filled in by the search and the map; typing them stays possible for people who have them. */}
        <details className="rounded-xl border border-line" open={canPublish || (coordsGiven && !coordsOk)}>
          <summary className="flex min-h-11 cursor-pointer items-center px-3 text-sm font-semibold">{t("advancedCoords")}</summary>
          <div className="grid gap-4 border-t border-line p-3">
          <label className="flex flex-col gap-1 text-sm font-semibold">{t("latitude")}
            <input name="latitude" inputMode="decimal" dir="ltr" value={lat} onChange={(e) => { setLat(e.target.value); setSource("manual"); setConfirmed(false); }} className={input} aria-invalid={(coordsGiven && !coordsOk) || bad("latitude")} data-testid="lat" />
          </label>
          <label className="flex flex-col gap-1 text-sm font-semibold">{t("longitude")}
            <input name="longitude" inputMode="decimal" dir="ltr" value={lng} onChange={(e) => { setLng(e.target.value); setSource("manual"); setConfirmed(false); }} className={input} aria-invalid={(coordsGiven && !coordsOk) || bad("longitude")} data-testid="lng" />
          </label>
        {coordsGiven && !coordsOk && <p role="alert" className="text-sm font-semibold text-brand-text" data-testid="coords-invalid">{t("coordsInvalid")}</p>}
          </div>
        </details>
        <input type="hidden" name="coordsSource" value={source} />
        {/* Once confirmed (by search, map or this box) only the success note remains, to keep the step short. */}
        {coordsOk && confirmed ? <input type="hidden" name="coordsConfirmed" value="1" /> : (
          <label className="flex items-start gap-3 rounded-xl bg-surface-2 p-3 text-sm">
            <input type="checkbox" name="coordsConfirmed" value="1" checked={confirmed} disabled={!coordsOk} onChange={(e) => setConfirmed(e.target.checked)} className="mt-0.5 size-5 accent-brand-control" data-testid="confirm-location" />
            <span><span className="font-semibold">{t("confirm")}</span><br /><span className="text-muted">{t("confirmHint")}</span></span>
          </label>
        )}
        {coordsOk && confirmed && (
          <button type="button" onClick={() => setConfirmed(false)} className="min-h-10 text-start text-sm font-semibold text-brand-text underline-offset-4 hover:underline" data-testid="location-change">{t("locationChange")}</button>
        )}
      </fieldset>
      </div>

      <div hidden={!show(2)} className="grid gap-8">
      <details open={canPublish || wizard || WEEK.some((day) => bad(`hours_${day}`))} className="rounded-[var(--radius-card)] border border-line bg-surface p-5"><summary className="cursor-pointer text-base font-bold"><StepTitle step={4}>{t("sectionHours")}</StepTitle></summary>
      <fieldset className="mt-3 space-y-4">
        <legend className="sr-only">{t("sectionHours")}</legend>
        <BusinessHoursEditor initial={initial.hours} mode={initial.hoursMode} invalid={bad} />
        <HoursExceptionsEditor initial={initial.hoursExceptions ?? []} holidaysClosed={Boolean(initial.holidaysClosed)} invalid={bad("hoursExceptions")} />
      </fieldset>
      </details>

      </div>

      <div hidden={!show(3)} className="grid gap-8">
      <fieldset className="grid gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-5" data-testid="business-social-links">
        <legend className="px-1 text-base font-bold">{t("socialLinks")}</legend>
        <p className="text-sm text-muted">{t("socialLinksHint")}</p>
        {(["instagram", "snapchat", "facebook", "tiktok"] as const).map((platform) => (
          <label key={platform} className="flex flex-col gap-1 text-sm font-semibold">
            <span className="flex items-center gap-2"><svg viewBox="0 0 24 24" className="size-5 shrink-0" fill={platform === "snapchat" ? "#000" : `#${SOCIAL_ICON[platform].hex}`} aria-hidden="true"><path d={SOCIAL_ICON[platform].path} /></svg>{t(platform)}</span>
            <input name={`${platform}Url`} type="url" dir="ltr" maxLength={300} placeholder={`https://www.${platform}.com/...`} defaultValue={initial[`${platform}Url`]} className={input} aria-invalid={bad(`${platform}Url`)} />
          </label>
        ))}
      </fieldset>
      </div>
      <div hidden={!show(3)} className="grid gap-8">
      <fieldset className="grid gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-5 ">
        <legend className="px-1 text-base font-bold"><StepTitle step={5}>{t("sectionMedia")}</StepTitle></legend>
        <BusinessImageField name="logoUrl" label={t("logo")} initial={initial.logoUrl ?? ""} businessId={businessId} storageReady={storageReady} invalid={bad("logoUrl")} onBusyChange={onMediaBusy} onValueChange={onMediaChange} />
        <BusinessImageField name="coverUrl" label={t("cover")} initial={initial.coverUrl ?? ""} businessId={businessId} storageReady={storageReady} invalid={bad("coverUrl")} wide onBusyChange={onMediaBusy} onValueChange={onMediaChange} />
        <PhotosField label={t("photos")} initial={initial.photos ?? []} max={maxPhotos} businessId={businessId} storageReady={storageReady} onBusyChange={onMediaBusy} onValueChange={onMediaChange} />
      </fieldset>

      </div>
      <div hidden={!show(3)}>
      {wizard && (
        <section aria-labelledby="review-title" className="rounded-[var(--radius-card)] border border-line bg-surface p-5" data-testid="wizard-review">
          <h2 id="review-title" className="mb-3 text-base font-bold">{t("wizard.review")}</h2>
          <dl className="grid gap-x-6 gap-y-2 text-sm ">
            <div><dt className="text-muted">{t("name")}</dt><dd className="font-semibold"><bdi>{name}</bdi></dd></div>
            <div><dt className="text-muted">{t("category")}</dt><dd className="font-semibold"><bdi>{categories.find((c) => c.id === categoryId)?.name ?? "—"}</bdi></dd></div>
            <div><dt className="text-muted">{t("address")}</dt><dd className="font-semibold"><bdi>{[address, postal, city, countries.find((c) => c.code === country)?.name].filter(Boolean).join(", ") || "—"}</bdi></dd></div>
            <div><dt className="text-muted">{t("location")}</dt><dd className="font-semibold">{coordsOk && confirmed ? t("wizard.pinConfirmed") : t("wizard.pinMissing")}</dd></div>
          </dl>
          <p className="mt-3 text-sm" dir="auto">{reviewContact.join(" · ")}</p>
          <ul className="mt-4 flex flex-wrap gap-3">{reviewImages.map((url) => <li key={url}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="" className="size-24 rounded-xl border border-line bg-surface-2 object-contain" />
          </li>)}</ul>
          <p className="mt-3 text-xs text-muted">{t("wizard.reviewHint")}</p>
        </section>
      )}
      </div>
      </div>

      <div className="flex flex-wrap gap-3">
        {wizard && (
          // The design's action row: Back (outline, start) and Continue (red, end) share the width; arrows follow dir.
          <div className="grid w-full grid-cols-2 gap-3">
            {step > 1 ? (
              <button type="button" onClick={() => goTo((step - 1) as Step)} disabled={saving || mediaBusy > 0} data-testid="wizard-back" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-6 text-base font-bold hover:border-brand hover:text-brand-text disabled:opacity-60">
                <svg viewBox="0 0 24 24" className="rtl-flip size-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6" /></svg>{t("wizard.back")}</button>
            ) : <span />}
            {step < 3 ? (
              <button type="button" onClick={next} disabled={saving || mediaBusy > 0} data-testid="wizard-next" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand px-6 text-base font-bold text-brand-ink hover:bg-brand-hover disabled:opacity-60">{t("wizard.next")}
                <svg viewBox="0 0 24 24" className="rtl-flip size-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg></button>
            ) : <span />}
          </div>
        )}
        <button type="submit" name="intent" value={wizard && isDraft ? "draft" : "save"} disabled={saving || mediaBusy > 0 || (wizard && isDraft && name.trim().length < 2)} data-testid={wizard && isDraft ? "save-draft" : "save"} className="min-h-12 rounded-xl border border-line bg-surface px-6 text-sm font-bold hover:border-brand hover:text-brand-text disabled:opacity-60">{wizard && isDraft ? t("wizard.saveDraft") : t("save")}</button>
        {canPublish ? (
          <button type="submit" name="intent" value="publish" disabled={saving || mediaBusy > 0} className="min-h-12 rounded-xl bg-brand px-6 text-sm font-bold text-brand-ink hover:bg-brand-hover disabled:opacity-60">{t("savePublish")}</button>
        ) : (!wizard || step === 3) && (
          <button type="submit" name="intent" value="submit" disabled={saving || mediaBusy > 0 || initial.status === "pending" || initial.status === "published"} data-testid="submit-review" className="min-h-12 rounded-xl bg-brand px-6 text-sm font-bold text-brand-ink hover:bg-brand-hover disabled:opacity-60">{t("submitReview")}</button>
        )}
      </div>
    </form>
  );
}

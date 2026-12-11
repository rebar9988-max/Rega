"use client";

/**
 * Interactive discovery map (MapLibre GL, vector basemap from src/lib/map-config.ts).
 * - Loaded on demand (the library is only fetched when a map is shown).
 * - Businesses are clustered; markers are real <button>s, so they are keyboard and screen-reader accessible.
 * - Shows the search radius and the visitor's own position when they shared it; offers "search this area" after
 *   the visitor moves the map. Pages keep working without it: on any load failure a clean fallback is shown.
 * - Optional (Nearby): name/rating pill markers, a floating "locate me" button, a toolbar over the map and a smooth
 *   flight to the selected marker. Without these props the map looks and behaves as before.
 */
import "maplibre-gl/dist/maplibre-gl.css";
import "./nearby-map.css";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { GeoJSONSource, Map as MlMap, Marker as MlMarker } from "maplibre-gl";
import { MAPLIBRE_WORKER_URL, mapStyleUrl } from "@/lib/map-config";
import { circleRing, zoomForRadius } from "@/lib/geocode";
import { coarsen, distanceKm } from "@/lib/geo";

/** `badge`: short pre-formatted text shown next to the name on pill markers (e.g. a rating). */
export type MapPoint = { id: string; lat: number; lng: number; label: string; badge?: string };
export type MapLabels = {
  fullscreen: string; closeFullscreen: string; map: string; searchArea: string; unavailable: string; unavailableHint: string; you: string;
  cluster: (count: number) => string; zoomIn: string; zoomOut: string;
  gestures: { windows: string; mac: string; mobile: string };
};
type LatLng = { lat: number; lng: number };

/** Beyond this zoom markers are never clustered, except ones at (nearly) identical coordinates. */
const CLUSTER_MAX_ZOOM = 16;
const STORE_ICON = '<svg viewBox="0 0 24 24" class="size-4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9 5.5 4h13L20 9M4 9v11h16V9M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9"/></svg>';

export function DiscoveryMap({
  center, radiusKm, points, selectedId, onSelect, onSelectMany, onSearchArea, user, labels, dir, className = "", children,
  searchPoint, markerStyle = "pin", focusSelected = false, toolbar, locate, fitPadding,
}: {
  center: LatLng; radiusKm?: number; points: MapPoint[]; selectedId: string | null;
  onSelect: (id: string | null) => void; onSelectMany?: (ids: string[]) => void; onSearchArea?: (c: LatLng) => void; user?: LatLng | null;
  labels: MapLabels; dir: "rtl" | "ltr"; className?: string; children?: ReactNode;
  /** "pill": business name (+ badge) in a rounded label instead of a round icon pin. */
  searchPoint?: { lat: number; lng: number; label: string; zoom?: number } | null;
  markerStyle?: "pin" | "pill";
  /** Fly to the selected marker (kept clear of the preview card at the bottom). */
  focusSelected?: boolean;
  /** Floating controls along the top of the map (e.g. quick filters). */
  toolbar?: ReactNode;
  /** Floating "locate me" button under the zoom controls. */
  locate?: { label: string; busy?: boolean; onClick: () => void };
  /** Room kept free when fitting the results (px), so markers never sit under floating controls or cards. */
  fitPadding?: { top: number; bottom: number; x: number };
}) {
  const box = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MlMap | null>(null);
  const libRef = useRef<typeof import("maplibre-gl") | null>(null);
  const markers = useRef(new Map<string, MlMarker>());
  const userMarker = useRef<MlMarker | null>(null);
  const latest = useRef({ onSelect, onSelectMany, onSearchArea, center, radiusKm, labels, selectedId, markerStyle });
  latest.current = { onSelect, onSelectMany, onSearchArea, center, radiusKm, labels, selectedId, markerStyle };
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [moved, setMoved] = useState(false);

  // ---- create the map once
  useEffect(() => {
    let cancelled = false;
    let loaded = false;
    let failTimer: ReturnType<typeof setTimeout> | undefined;
    const markerStore = markers.current;
    (async () => {
      try {
        const lib = await import("maplibre-gl");
        if (cancelled || !box.current) return;
        libRef.current = lib;
        lib.setWorkerUrl(MAPLIBRE_WORKER_URL);
        const { labels: l, center: c, radiusKm: r } = latest.current;
        const map = new lib.Map({
          container: box.current,
          style: mapStyleUrl(),
          center: [c.lng, c.lat],
          zoom: zoomForRadius(r ?? 5),
          maxZoom: 19,
          attributionControl: false,
          cooperativeGestures: true, // page scrolling is never hijacked; ctrl/two fingers to zoom or pan
          dragRotate: false,
          pitchWithRotate: false,
          touchPitch: false,
          locale: {
            "CooperativeGesturesHandler.WindowsHelpText": l.gestures.windows,
            "CooperativeGesturesHandler.MacHelpText": l.gestures.mac,
            "CooperativeGesturesHandler.MobileHelpText": l.gestures.mobile,
            "FullscreenControl.Enter": l.fullscreen,
            "FullscreenControl.Exit": l.closeFullscreen,
            "NavigationControl.ZoomIn": l.zoomIn,
            "NavigationControl.ZoomOut": l.zoomOut,
            "Map.Title": l.map,
          },
        });
        mapRef.current = map;
        map.touchZoomRotate.disableRotation();
        map.addControl(new lib.FullscreenControl(), dir === "rtl" ? "bottom-right" : "bottom-left");
        map.addControl(new lib.NavigationControl({ showCompass: false }), dir === "rtl" ? "top-left" : "top-right");
        map.addControl(new lib.AttributionControl({ compact: true }), dir === "rtl" ? "bottom-left" : "bottom-right");

        const fail = () => { if (!loaded && !cancelled) setStatus("failed"); };
        failTimer = setTimeout(fail, 15_000);
        map.on("error", () => { if (!map.isStyleLoaded()) fail(); });
        map.on("load", () => {
          loaded = true;
          clearTimeout(failTimer);
          map.addSource("rega-radius", { type: "geojson", data: emptyFc() });
          const brand = getComputedStyle(box.current!).getPropertyValue("--brand").trim();
          map.addLayer({ id: "rega-radius-fill", type: "fill", source: "rega-radius", paint: { "fill-color": brand, "fill-opacity": 0.04 } });
          map.addLayer({ id: "rega-radius-line", type: "line", source: "rega-radius", paint: { "line-color": brand, "line-opacity": 0.45, "line-width": 1.5, "line-dasharray": [2, 2] } });
          map.addSource("rega-points", { type: "geojson", data: emptyFc(), cluster: true, clusterRadius: 48, clusterMaxZoom: CLUSTER_MAX_ZOOM });
          // Invisible layer: keeps the clustered source's tiles loaded; the visible markers are HTML buttons.
          map.addLayer({ id: "rega-points-hit", type: "circle", source: "rega-points", paint: { "circle-radius": 1, "circle-opacity": 0 } });
          setStatus("ready");
        });
        map.on("render", () => { if (map.getSource("rega-points") && map.isSourceLoaded("rega-points")) syncMarkers(); });
        map.on("moveend", (e) => {
          if (!("originalEvent" in e) || !e.originalEvent) return; // only moves made by the visitor
          const { center: cc, radiusKm: rr } = latest.current;
          const now = map.getCenter();
          const bounds = map.getBounds();
          const viewKm = distanceKm({ lat: now.lat, lng: bounds.getWest() }, { lat: now.lat, lng: bounds.getEast() });
          // Offer a new search once the visitor has moved a noticeable part of the view (or of the radius).
          setMoved(distanceKm(cc, { lat: now.lat, lng: now.lng }) > Math.max(0.2, Math.min((rr ?? 5) * 0.25, viewKm * 0.2)));
        });
        // A click on the map itself (not on a marker, whose events also reach the map) clears the selection.
        map.on("click", (e) => {
          if ((e.originalEvent.target as HTMLElement | null)?.closest?.(".maplibregl-marker")) return;
          latest.current.onSelect(null);
        });
      } catch {
        if (!cancelled) setStatus("failed"); // no WebGL, blocked worker, ...
      }
    })();

    function syncMarkers() {
      const map = mapRef.current;
      const lib = libRef.current;
      if (!map || !lib) return;
      const seen = new Set<string>();
      for (const f of map.querySourceFeatures("rega-points")) {
        const p = f.properties as { cluster?: boolean; cluster_id?: number; point_count?: number; id?: string; label?: string; badge?: string };
        const key = p.cluster ? `c${p.cluster_id}` : `p${p.id}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const [lng, lat] = (f.geometry as GeoJSON.Point).coordinates;
        let m = markerStore.get(key);
        if (!m) {
          const el = document.createElement("button");
          el.type = "button";
          if (p.cluster) {
            const n = p.point_count ?? 0;
            // MapLibre positions the button with a transform: animate only the inner disc, never the button.
            el.className = "group grid place-items-center rounded-full";
            const disc = document.createElement("span");
            disc.className = `grid ${n < 10 ? "size-11" : n < 100 ? "size-12" : "size-14"} place-items-center rounded-full border-4 border-white/85 bg-brand text-sm font-bold text-brand-ink shadow-lift transition-transform duration-150 group-hover:scale-110 group-focus-visible:scale-110`;
            disc.textContent = String(n);
            el.append(disc);
            // WCAG 2.5.3: the name contains the visible count (the label may use other digits, e.g. Arabic-Indic).
            { const label = latest.current.labels.cluster(n); el.setAttribute("aria-label", label.includes(String(n)) ? label : `${n} · ${label}`); }
            el.addEventListener("click", async (ev) => {
              ev.stopPropagation();
              const source = map.getSource("rega-points") as GeoJSONSource;
              const zoom = await source.getClusterExpansionZoom(p.cluster_id!);
              if (zoom <= CLUSTER_MAX_ZOOM) return void map.easeTo({ center: [lng, lat], zoom });
              // Same building / same coordinates: zooming cannot separate them, so offer the list instead.
              const leaves = await source.getClusterLeaves(p.cluster_id!, 50, 0);
              const ids = leaves.map((f) => String((f.properties as { id?: string }).id)).filter(Boolean);
              const { onSelectMany, onSelect } = latest.current;
              if (onSelectMany) onSelectMany(ids); else onSelect(ids[0] ?? null);
            });
          } else if (latest.current.markerStyle === "pill") {
            el.className = "rega-pin group flex flex-col items-center";
            el.dataset.variant = "pill";
            const body = document.createElement("span");
            body.className = `rega-pill-body ${PILL_IDLE} flex h-8 max-w-[11rem] items-center gap-1.5 rounded-full border ps-1 pe-2.5 text-xs font-bold shadow-lift transition-[transform,background-color,color] duration-200 ease-out group-hover:scale-105 group-focus-visible:scale-105 motion-reduce:transition-none`;
            const icon = document.createElement("span");
            icon.className = `rega-pill-icon ${PILL_ICON_IDLE} grid size-6 shrink-0 place-items-center rounded-full`;
            icon.innerHTML = STORE_ICON.replace('class="size-4"', 'class="size-3.5"');
            const name = document.createElement("span");
            name.className = "truncate";
            name.textContent = p.label ?? "";
            body.append(icon, name);
            if (p.badge) {
              const badge = document.createElement("span");
              badge.className = "rega-pill-badge shrink-0 font-semibold opacity-75";
              badge.textContent = p.badge;
              body.append(badge);
            }
            const tail = document.createElementNS("http://www.w3.org/2000/svg", "svg");
            tail.setAttribute("viewBox", "0 0 12 6");
            tail.setAttribute("aria-hidden", "true");
            tail.setAttribute("class", `rega-pill-tail ${PILL_TAIL_IDLE} -mt-px h-1.5 w-3`);
            tail.innerHTML = '<path d="M0 0h12L6 6z" fill="currentColor"/>';
            el.append(body, tail);
            el.dataset.id = p.id;
            // The visible badge is part of the name too (WCAG 2.5.3).
            el.setAttribute("aria-label", p.badge ? `${p.label ?? ""} ${p.badge}` : p.label ?? "");
            el.addEventListener("click", (ev) => { ev.stopPropagation(); latest.current.onSelect(p.id ?? null); });
          } else {
            el.className = "rega-pin group grid size-9 place-items-center rounded-full";
            el.innerHTML = `<span class="rega-pin-disc grid size-9 place-items-center rounded-full border-2 border-white bg-brand text-brand-ink shadow-lift transition-transform duration-150 group-hover:scale-110 group-focus-visible:scale-110">${STORE_ICON}</span>`;
            el.dataset.id = p.id;
            el.setAttribute("aria-label", p.label ?? "");
            el.addEventListener("click", (ev) => { ev.stopPropagation(); latest.current.onSelect(p.id ?? null); });
          }
          // Pills point at the place with their tail; pins and clusters sit centred on it.
          m = new lib.Marker({ element: el, anchor: el.dataset.variant === "pill" ? "bottom" : "center" }).setLngLat([lng, lat]).addTo(map);
          markerStore.set(key, m);
        }
        paintSelected(m.getElement(), latest.current.selectedId);
      }
      for (const [key, m] of markerStore) if (!seen.has(key)) { m.remove(); markerStore.delete(key); }
    }

    return () => {
      cancelled = true;
      clearTimeout(failTimer);
      for (const m of markerStore.values()) m.remove();
      markerStore.clear();
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [dir]);

  // ---- data: points, fitted to the results (or to the search radius when there are none)
  useEffect(() => {
    const map = mapRef.current;
    const lib = libRef.current;
    if (status !== "ready" || !map || !lib) return;
    // Cluster ids are only meaningful for one data set: rebuild the HTML markers from scratch.
    for (const m of markers.current.values()) m.remove();
    markers.current.clear();
    (map.getSource("rega-points") as GeoJSONSource).setData({
      type: "FeatureCollection",
      features: points.map((p) => ({ type: "Feature", geometry: { type: "Point", coordinates: [p.lng, p.lat] }, properties: { id: p.id, label: p.label, badge: p.badge ?? "" } })),
    });
    if (searchPoint) {
      setMoved(false);
      return; // Loading businesses must not move the selected address off screen.
    }
    if (points.length > 0) {
      const b = new lib.LngLatBounds([center.lng, center.lat], [center.lng, center.lat]);
      for (const p of points) b.extend([p.lng, p.lat]);
      // Shrink the padding on small maps rather than failing to fit.
      const pad = fitPadding ?? { top: 64, bottom: 64, x: 64 };
      const el = map.getContainer();
      const k = Math.min(1, (el.clientHeight * 0.7) / (pad.top + pad.bottom), (el.clientWidth * 0.7) / (2 * pad.x));
      map.fitBounds(b, { padding: { top: pad.top * k, bottom: pad.bottom * k, left: pad.x * k, right: pad.x * k }, maxZoom: 15, duration: 400 });
    } else {
      map.easeTo({ center: [center.lng, center.lat], zoom: zoomForRadius(radiusKm ?? 5), duration: 400 });
    }
    setMoved(false);
    // fitPadding is read when the data changes; a new object per render must not re-fit the map.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, points, center, radiusKm, searchPoint]);

  // ---- search radius overlay
  useEffect(() => {
    const map = mapRef.current;
    if (status !== "ready" || !map) return;
    (map.getSource("rega-radius") as GeoJSONSource).setData(
      radiusKm ? { type: "Feature", geometry: { type: "Polygon", coordinates: [circleRing(center, radiusKm)] }, properties: {} } : emptyFc(),
    );
  }, [status, center, radiusKm]);

  // ---- visitor's own position (only when they shared it)
  useEffect(() => {
    const map = mapRef.current;
    const lib = libRef.current;
    userMarker.current?.remove();
    userMarker.current = null;
    if (status !== "ready" || !map || !lib || !user) return;
    const el = document.createElement("div");
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", labels.you);
    el.className = "relative size-5";
    el.innerHTML = markerStyle === "pill"
      ? '<span class="absolute inset-0 animate-ping rounded-full bg-blue-500/40 motion-reduce:animate-none"></span><span class="absolute inset-0 rounded-full border-[3px] border-white bg-blue-600 shadow-lift"></span>'
      : '<span class="absolute inset-0 animate-ping rounded-full bg-brand/40"></span><span class="absolute inset-0 rounded-full border-[3px] border-white bg-ink shadow-lift"></span>';
    userMarker.current = new lib.Marker({ element: el }).setLngLat([user.lng, user.lat]).addTo(map);
  }, [status, user, labels.you, markerStyle]);

  useEffect(() => {
    const map = mapRef.current, lib = libRef.current;
    if (status !== "ready" || !map || !lib || !searchPoint) return;
    const el = document.createElement("div");
    el.className = "size-7 rounded-full border-4 border-white bg-brand shadow-lift";
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", searchPoint.label);
    const marker = new lib.Marker({ element: el }).setLngLat([searchPoint.lng, searchPoint.lat]).addTo(map);
    map.flyTo({ center: [searchPoint.lng, searchPoint.lat], zoom: searchPoint.zoom ?? 14, duration: 700 });
    return () => { marker.remove(); };
  }, [status, searchPoint]);

  // ---- Escape closes the open preview, wherever focus is
  useEffect(() => {
    if (!selectedId) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") latest.current.onSelect(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId]);

  // ---- selection: highlight, and bring the selection into view (with focusSelected: a smooth flight to it, kept
  //      above the preview card; MapLibre skips the animation for visitors who prefer reduced motion)
  useEffect(() => {
    const map = mapRef.current;
    for (const m of markers.current.values()) paintSelected(m.getElement(), selectedId);
    if (!map || !selectedId) return;
    const p = points.find((x) => x.id === selectedId);
    if (!p) return;
    if (focusSelected) {
      const lift = Math.round(map.getContainer().clientHeight * 0.18);
      map.flyTo({ center: [p.lng, p.lat], zoom: Math.min(16, Math.max(map.getZoom(), 13)), offset: [0, -lift], speed: 1.2, curve: 1.42 });
    } else if (!map.getBounds().contains([p.lng, p.lat])) map.easeTo({ center: [p.lng, p.lat], duration: 400 });
  }, [selectedId, points, focusSelected]);

  return (
    <div
      className={`nearby-map relative isolate overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface-2 shadow-card ${className}`}
      data-testid="discovery-map"
      data-status={status}
    >
      {/* MapLibre makes its container position:relative, so size it from an absolutely positioned parent. */}
      <div className="absolute inset-0"><div ref={box} className="size-full" role="region" aria-label={labels.map} /></div>
      {status === "loading" && <div className="absolute inset-0 animate-pulse bg-surface-2" aria-hidden="true" />}
      {status === "failed" && (
        <div className="absolute inset-0 z-20 grid place-items-center bg-surface-2 p-6 text-center" role="status" data-testid="map-fallback">
          <div className="max-w-xs">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-brand-soft text-brand-text">
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Zm0 0v14m6-12v14" /></svg>
            </span>
            <p className="mt-3 font-semibold">{labels.unavailable}</p>
            <p className="mt-1 text-sm text-muted">{labels.unavailableHint}</p>
          </div>
        </div>
      )}
      {toolbar && status !== "failed" && (
        <div className="pointer-events-none absolute start-3 end-14 top-3 z-10">
          <div className="pointer-events-auto w-fit max-w-full">{toolbar}</div>
        </div>
      )}
      {locate && status === "ready" && (
        <button type="button" onClick={locate.onClick} disabled={locate.busy} aria-label={locate.label} title={locate.label} data-testid="map-locate"
          className="absolute end-2.5 top-28 z-10 grid size-11 place-items-center rounded-full bg-surface text-brand-text shadow-lift ring-1 ring-line transition hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-60">
          <svg viewBox="0 0 24 24" className={`size-5 ${locate.busy ? "animate-pulse" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /><circle cx="12" cy="12" r="8" /></svg>
        </button>
      )}
      {status === "ready" && moved && onSearchArea && (
        <div className={`pointer-events-none absolute inset-x-0 ${toolbar ? "top-16" : "top-3"} z-10 flex justify-center`}>
          <button type="button" data-testid="map-search-area"
            className="pointer-events-auto inline-flex min-h-11 items-center gap-2 rounded-full bg-surface px-4 text-sm font-bold text-ink shadow-lift ring-1 ring-line hover:text-brand-text"
            onClick={() => {
              const c = mapRef.current?.getCenter();
              if (c) onSearchArea({ lat: coarsen(c.lat), lng: coarsen(c.lng) });
              setMoved(false);
            }}>
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></svg>
            {labels.searchArea}
          </button>
        </div>
      )}
      {children && (
        <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex justify-center">
          <div className="pointer-events-auto w-full max-w-md">{children}</div>
        </div>
      )}
    </div>
  );
}

function emptyFc(): GeoJSON.FeatureCollection {
  return { type: "FeatureCollection", features: [] };
}

// Nearby pill colours, swapped as a whole when selected. Teal 700 keeps white text legible.
const PILL_IDLE = "border-line bg-surface text-ink";
const PILL_ON = "scale-110 border-brand bg-brand text-brand-ink";
const PILL_ICON_IDLE = "bg-brand text-brand-ink";
const PILL_ICON_ON = "bg-white text-brand-text";
const PILL_TAIL_IDLE = "text-surface";
const PILL_TAIL_ON = "text-brand-text";

function swap(el: Element | null, off: string, on: string, active: boolean) {
  if (!el) return;
  el.classList.remove(...(active ? off : on).split(" "));
  el.classList.add(...(active ? on : off).split(" "));
}

function paintSelected(el: HTMLElement, selectedId: string | null) {
  if (!el.dataset.id) return;
  const on = el.dataset.id === selectedId;
  el.setAttribute("aria-pressed", String(on));
  if (el.dataset.variant === "pill") {
    swap(el.querySelector(".rega-pill-body"), PILL_IDLE, PILL_ON, on);
    swap(el.querySelector(".rega-pill-icon"), PILL_ICON_IDLE, PILL_ICON_ON, on);
    swap(el.querySelector(".rega-pill-tail"), PILL_TAIL_IDLE, PILL_TAIL_ON, on);
    el.style.zIndex = on ? "50" : "";
    return;
  }
  const disc = el.querySelector(".rega-pin-disc");
  disc?.classList.toggle("scale-125", on);
  disc?.classList.toggle("ring-4", on);
  disc?.classList.toggle("ring-brand/30", on);
  el.style.zIndex = on ? "2" : "";
}

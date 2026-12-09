"use client";

import { useEffect } from "react";

const MIN_PX = 13;

/**
 * Keeps every field hint (placeholder) fully readable on narrow screens (owner V4 approval 2026-12-09: "search text must
 * be shown in full"). When a hint is wider than its field, the hint font steps down to at least 13px; if it still does
 * not fit, a shorter hint is shown (the part after "e.g.:" or the field's own short label) and the full hint stays
 * available as the field's title. The typed text keeps its normal size, so no zoom-on-focus is triggered.
 */
export function PlaceholderFit({ short }: { short: string }) {
  useEffect(() => {
    const ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return;
    let frame = 0;

    const fit = (el: HTMLInputElement) => {
      const current = el.getAttribute("placeholder") ?? "";
      // A new hint from the app (re-render, tab change) replaces the remembered full hint.
      const full = el.dataset.phApplied !== undefined && current !== el.dataset.phApplied ? current : el.dataset.phFull ?? current;
      if (!full) return;
      el.dataset.phFull = full;
      if (el.offsetParent === null) return;
      const cs = getComputedStyle(el);
      const avail = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 2;
      if (avail <= 0) return;
      const base = parseFloat(cs.fontSize);
      const width = (text: string, px: number) => {
        ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${px}px ${cs.fontFamily}`;
        return ctx.measureText(text).width;
      };
      const apply = (text: string, px: number | null) => {
        if (el.placeholder !== text) el.placeholder = text;
        el.dataset.phApplied = text;
        el.dataset.phFit = "";
        if (px && px < base) el.style.setProperty("--ph-size", `${px}px`);
        else el.style.removeProperty("--ph-size");
        if (text !== full) { if (!el.title) { el.title = full; el.dataset.phTitle = ""; } }
        else if (el.dataset.phTitle !== undefined) { el.removeAttribute("title"); delete el.dataset.phTitle; }
      };
      const need = width(full, base);
      if (need <= avail) return apply(full, null);
      const px = Math.max(MIN_PX, Math.floor(base * (avail / need) * 10) / 10);
      if (width(full, px) <= avail) return apply(full, px);
      const afterColon = full.includes(":") ? full.slice(full.indexOf(":") + 1).trim() : "";
      const candidates = [el.dataset.shortPlaceholder, afterColon, el.type === "search" ? `${short}…` : ""].filter(Boolean) as string[];
      for (const c of candidates) {
        if (width(c, base) <= avail) return apply(c, null);
        const cpx = Math.max(MIN_PX, Math.floor(base * (avail / width(c, base)) * 10) / 10);
        if (width(c, cpx) <= avail) return apply(c, cpx);
      }
      apply(full, px);
    };

    const run = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => document.querySelectorAll<HTMLInputElement>("input[placeholder]").forEach(fit));
    };
    run();
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    fonts?.ready.then(run).catch(() => {});
    const resize = new ResizeObserver(run);
    resize.observe(document.documentElement);
    const mutations = new MutationObserver((records) => {
      if (records.some((r) => (r.type === "childList" && r.addedNodes.length) || (r.type === "attributes" && (r.target as HTMLInputElement).getAttribute("placeholder") !== (r.target as HTMLInputElement).dataset.phApplied))) run();
    });
    mutations.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["placeholder"] });
    return () => { cancelAnimationFrame(frame); resize.disconnect(); mutations.disconnect(); };
  }, [short]);
  return null;
}

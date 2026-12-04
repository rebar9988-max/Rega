#!/usr/bin/env node
/**
 * Calls the Worker's signed scheduler route (/api/internal/crm-cron) the same way the Cron Trigger does, and prints
 * its JSON result. Used after a successful deploy so verified import datasets are applied at once and their per-record
 * outcomes are visible in the Actions log. Needs AUTH_SECRET (the existing GitHub secret also synced to the Worker);
 * prints no secret. Repeats while records are pending (max --max calls). Exit 1 on an unexpected response.
 */
import { webcrypto as crypto } from "node:crypto";

const base = process.env.BASE_URL || "https://www.rega24.com";
const secret = process.env.AUTH_SECRET;
const max = Number(process.argv.find((a) => a.startsWith("--max="))?.slice(6) ?? 25);
if (!secret) { console.error("::error::AUTH_SECRET is not set"); process.exit(1); }

const enc = new TextEncoder();
async function sign() {
  const ts = String(Math.floor(Date.now() / 1000));
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(`rega24-crm-cron:${ts}`)));
  return `${ts}.${[...sig].map((b) => b.toString(16).padStart(2, "0")).join("")}`;
}

for (let i = 1; i <= max; i++) {
  const res = await fetch(`${base}/api/internal/crm-cron`, { method: "POST", headers: { "x-rega-crm-cron": await sign() } });
  const text = await res.text();
  if (res.status === 404) { console.error("::error::404: signature rejected — the GitHub AUTH_SECRET differs from the Worker's (run worker-secrets-sync)"); process.exit(1); }
  if (!res.ok) { console.error(`::error::HTTP ${res.status}: ${text.slice(0, 300)}`); process.exit(1); }
  const body = JSON.parse(text);
  console.log(`call ${i}: ${JSON.stringify(body.imported)}`);
  if (!body.imported || body.imported.pending <= 0) break;
  await new Promise((r) => setTimeout(r, 3000));
}

/**
 * Authenticates the scheduled-trigger call to /api/internal/crm-cron without a new secret: the Worker's `scheduled`
 * handler signs a timestamp with the existing AUTH_SECRET (HMAC-SHA-256, domain-separated) and the route verifies it.
 * A caller from the internet cannot forge it, and a captured header is useless after MAX_AGE_SECONDS.
 */
export const CRON_HEADER = "x-rega-crm-cron";
export const CRON_PATH = "/api/internal/crm-cron";
export const MAX_AGE_SECONDS = 120;

const enc = new TextEncoder();

async function hmacHex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function signCron(secret: string, nowMs = Date.now()): Promise<string> {
  const ts = String(Math.floor(nowMs / 1000));
  return `${ts}.${await hmacHex(secret, `rega24-crm-cron:${ts}`)}`;
}

export async function verifyCron(secret: string | undefined, header: string | null, nowMs = Date.now()): Promise<boolean> {
  if (!secret || !header) return false;
  const m = /^(\d{9,12})\.([0-9a-f]{64})$/.exec(header);
  if (!m) return false;
  const age = Math.floor(nowMs / 1000) - Number(m[1]);
  if (age < -MAX_AGE_SECONDS || age > MAX_AGE_SECONDS) return false;
  const expected = await hmacHex(secret, `rega24-crm-cron:${m[1]}`);
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ m[2].charCodeAt(i);
  return diff === 0;
}

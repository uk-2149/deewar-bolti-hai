/**
 * Caps Sarvam calls, so a public link cannot use up the credits.
 *
 * Counts live in this server's memory. A host that runs several copies of the
 * app (Vercel does under load) counts in each copy, and a restart starts from
 * zero. That slows abuse down; it is not a hard spending limit.
 */

const VISITOR_WINDOW_MS = 10 * 60_000;
const DAY_MS = 24 * 60 * 60_000;

// One spoken question takes 2 to 4 calls. Kept roomy because people on the same
// Wi-Fi or mobile network can share one IP address.
const VISITOR_LIMIT = 60;
const DEFAULT_DAILY_LIMIT = 1500;

type Counts = { window: number; visitors: Map<string, number>; day: number; total: number };

// On globalThis because Next.js may load this file once per route.
const shared = globalThis as typeof globalThis & { sarvamCalls?: Counts };

/** Counts one call. Returns a message for the user when it must not be made. */
export function overLimit(visitor: string, now = Date.now()): string | null {
  const counts = (shared.sarvamCalls ??= { window: 0, visitors: new Map(), day: 0, total: 0 });
  const window = Math.floor(now / VISITOR_WINDOW_MS);
  const day = Math.floor(now / DAY_MS);
  if (counts.window !== window) {
    counts.window = window;
    counts.visitors.clear();
  }
  if (counts.day !== day) {
    counts.day = day;
    counts.total = 0;
  }

  const dailyLimit = Number(process.env.SARVAM_DAILY_LIMIT) || DEFAULT_DAILY_LIMIT;
  if (counts.total >= dailyLimit) return "Aaj ki awaaz ki limit poori ho gayi. Kal dobara try karo.";

  const used = counts.visitors.get(visitor) ?? 0;
  if (used >= VISITOR_LIMIT) {
    const minutes = Math.ceil(((window + 1) * VISITOR_WINDOW_MS - now) / 60_000);
    return `Bahut saari requests aa gayi. ${minutes} minute baad dobara try karo.`;
  }
  counts.visitors.set(visitor, used + 1);
  counts.total++;
  return null;
}

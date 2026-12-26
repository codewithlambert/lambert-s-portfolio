import type { IncomingMessage, ServerResponse } from "node:http";

/** The only addresses this will ever open. Nothing from the request is used. */
const SITES = [
  "https://lynktern.pro",
  "https://chachow.vercel.app",
  "https://adaatelier.vercel.app",
  "https://bahdelcs.vercel.app",
  "https://aesthura.vercel.app",
  "https://classiqstore.pxxl.click",
];

async function knock(url: string) {
  const started = Date.now();
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000), headers: { "user-agent": "tug, lambert's uptime check" } });
    await res.body?.cancel();
    // Some sites turn robots away with a 401, 403 or 429. That's still an answer, so the site is standing.
    return { url, up: res.status < 500 && res.status !== 404, status: res.status, ms: Date.now() - started };
  } catch (e) {
    return { url, up: false, status: 0, why: String((e as { cause?: { code?: string } }).cause?.code ?? (e as Error).name), ms: Date.now() - started };
  }
}

/** One bad moment on the network isn't an outage, so a site is only down after two misses. */
async function check(url: string) {
  const first = await knock(url);
  return first.up ? first : knock(url);
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== "GET") {
    res.statusCode = 405;
    return res.end();
  }
  const sites = await Promise.all(SITES.map(check));
  res.setHeader("content-type", "application/json");
  // One real check a minute, however many people are looking.
  res.setHeader("cache-control", "public, max-age=0, s-maxage=60, stale-while-revalidate=60");
  res.end(JSON.stringify({ checked: Date.now(), sites }));
}

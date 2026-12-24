// Opens every external link the site shows and prints a Markdown report (see .github/workflows/link-report.yml).
// Usage: npm run check-links
// Exits with 1 when a link is dead or leads to another site, and 0 when there is nothing to do.
//
// Requests to one server go one at a time with a pause between them. Pages are not downloaded: the connection is
// released as soon as the status is known.
import { EVENTS } from "../lib/events-data";
import { FACILITIES } from "../lib/data";
import { todayJst } from "../lib/util";
import {
  classifyError,
  classifyResponse,
  collectLinks,
  formatReport,
  groupByHost,
  needsWork,
  type LinkResult,
} from "./lib/link-check";

const TIMEOUT_MS = 15_000;
const HOSTS_AT_ONCE = 8;
const PAUSE_MS = 500;
// What a browser sends when a reader opens a link. Several sites answer 403 without these.
const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/155.0.0.0 Safari/537.36",
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
  "Accept-Language": "ja,en;q=0.8",
  "Sec-Fetch-Dest": "document",
  "Sec-Fetch-Mode": "navigate",
  "Sec-Fetch-Site": "none",
  "Upgrade-Insecure-Requests": "1",
  // Tells the site who is asking, without a personal contact.
  From: "https://github.com/tktk7l9/acro-finder",
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function open(url: string): Promise<LinkResult> {
  try {
    const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(TIMEOUT_MS) });
    await res.body?.cancel();
    return classifyResponse(url, res.url, res.status);
  } catch (error) {
    return classifyError(url, error);
  }
}

/** A server that did not answer gets a second try after a pause. */
async function check(url: string): Promise<LinkResult> {
  const first = await open(url);
  if (first.verdict !== "unanswered") return first;
  await sleep(5_000);
  return open(url);
}

const today = todayJst();
const links = collectLinks(FACILITIES, EVENTS, today);
const hosts = groupByHost(links.map((l) => l.url));
const results: LinkResult[] = [];

async function lane(): Promise<void> {
  for (let host = hosts.shift(); host; host = hosts.shift()) {
    for (const url of host) {
      results.push(await check(url));
      await sleep(PAUSE_MS);
    }
  }
}
await Promise.all(Array.from({ length: HOSTS_AT_ONCE }, lane));

results.sort((a, b) => a.url.localeCompare(b.url));
process.stdout.write(formatReport(results, links, today));
process.exitCode = results.some((r) => needsWork(r, links)) ? 1 : 0;

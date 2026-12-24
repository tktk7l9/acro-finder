// Pure parts of scripts/check-links.ts: which links the site shows, what an answer means, and the report.
import type { AcroEvent } from "../../lib/events-data";
import type { Facility } from "../../lib/types";

export type LinkKind = "web" | "image" | "event";

export interface Link {
  url: string;
  kind: LinkKind;
  /** Whose link it is, as the report names it: id and name. */
  owner: string;
}

/**
 * - "alive": the page opens at the address we link to, or on the same site.
 * - "moved": it opens, but on another site. A closed facility's domain often ends up as an advert page.
 * - "dead": 404/410, an unknown host name, a bad certificate.
 * - "unanswered": the server did not say (5xx, timeout, refused or dropped connection).
 * - "blocked": the site turned the script away; a browser most likely opens it.
 */
export type LinkVerdict = "alive" | "moved" | "dead" | "unanswered" | "blocked";

export interface LinkResult {
  url: string;
  verdict: LinkVerdict;
  reason: string;
}

/** Every external address the site shows: official sites, their images, and the pages of events not yet over. */
export function collectLinks(
  facilities: readonly Facility[],
  events: readonly AcroEvent[],
  today: string,
): Link[] {
  const links: Link[] = [];
  for (const f of facilities) {
    const owner = `${f.id} ${f.nameJa}`;
    if (f.links.web) links.push({ url: f.links.web, kind: "web", owner });
    if (f.image) links.push({ url: f.image, kind: "image", owner });
  }
  for (const e of events) {
    if (e.url && (e.endDate ?? e.date) >= today) links.push({ url: e.url, kind: "event", owner: `${e.id} ${e.titleJa}` });
  }
  return links;
}

/** One list of addresses per host, so that the requests to one server can go one at a time. */
export function groupByHost(urls: readonly string[]): string[][] {
  const groups = new Map<string, string[]>();
  for (const url of new Set(urls)) {
    const host = new URL(url).hostname;
    const group = groups.get(host);
    if (group) group.push(url);
    else groups.set(host, [url]);
  }
  return [...groups.values()];
}

const bareHost = (url: string) => new URL(url).hostname.replace(/^www\./, "");

/** True when a redirect ended on another site. Moving between http/https, or to or from www, is the same site. */
export function leftTheSite(url: string, finalUrl: string): boolean {
  return bareHost(url) !== bareHost(finalUrl);
}

/** Statuses a site uses to turn away a client it does not trust, whether or not the page exists. */
const TURNED_AWAY: ReadonlySet<number> = new Set([400, 401, 403, 406, 429]);

export function classifyResponse(url: string, finalUrl: string, status: number): LinkResult {
  if (status < 400) {
    return leftTheSite(url, finalUrl)
      ? { url, verdict: "moved", reason: `→ ${finalUrl}` }
      : { url, verdict: "alive", reason: `HTTP ${status}` };
  }
  const reason = `HTTP ${status}`;
  if (TURNED_AWAY.has(status)) return { url, verdict: "blocked", reason };
  return { url, verdict: status >= 500 ? "unanswered" : "dead", reason };
}

/** The code (ENOTFOUND, CERT_HAS_EXPIRED...) that Node keeps in the cause of its bare "fetch failed". */
function errorCode(error: Error): string | undefined {
  const code = (error.cause as { code?: unknown } | undefined)?.code;
  return typeof code === "string" ? code : undefined;
}

/** Failures of the connection, which say nothing about the page. */
const NO_ANSWER: ReadonlySet<string> = new Set([
  "ECONNREFUSED",
  "ECONNRESET",
  "ETIMEDOUT",
  "EPIPE",
  "EAI_AGAIN",
  "UND_ERR_SOCKET",
  "UND_ERR_CONNECT_TIMEOUT",
]);

/** The server left out the intermediate certificate. Browsers fetch it themselves and open the page. */
const INCOMPLETE_CHAIN: ReadonlySet<string> = new Set([
  "UNABLE_TO_VERIFY_LEAF_SIGNATURE",
  "UNABLE_TO_GET_ISSUER_CERT_LOCALLY",
]);

export function classifyError(url: string, error: unknown): LinkResult {
  if (!(error instanceof Error)) return { url, verdict: "unanswered", reason: String(error) };
  if (error.name === "TimeoutError") return { url, verdict: "unanswered", reason: "timed out" };
  const code = errorCode(error);
  if (code === undefined) return { url, verdict: "unanswered", reason: error.message };
  if (NO_ANSWER.has(code)) return { url, verdict: "unanswered", reason: code };
  if (INCOMPLETE_CHAIN.has(code)) return { url, verdict: "blocked", reason: code };
  return { url, verdict: "dead", reason: code };
}

const KIND_LABEL: Record<LinkKind, string> = { web: "公式サイト", image: "写真", event: "イベントのページ" };

const SECTIONS: { verdict: LinkVerdict; title: string; note: string }[] = [
  { verdict: "dead", title: "開けない", note: "閉店や移転かもしれない。公式のSNSと地図で確かめてから、直すか掲載をやめる。" },
  { verdict: "moved", title: "別のサイトに転送される", note: "移転なら新しい URL に直す。広告のページなら、ドメインが手放されている。" },
  { verdict: "unanswered", title: "応答がない", note: "一時的なことが多い。2か月続いたら確かめる。" },
  { verdict: "blocked", title: "自動では確かめられない", note: "ブラウザでは開けることが多い。対応は不要。" },
];

/** A dead or moved link needs someone to look. A redirected image still shows, so it does not count. */
export function needsWork(result: LinkResult, links: readonly Link[]): boolean {
  if (result.verdict === "dead") return true;
  return result.verdict === "moved" && links.some((l) => l.url === result.url && l.kind !== "image");
}

/** The report as Markdown, which the workflow turns into an Issue. */
export function formatReport(results: readonly LinkResult[], links: readonly Link[], today: string): string {
  const count = (verdict: LinkVerdict) => results.filter((r) => r.verdict === verdict).length;
  const lines = [
    `# 外部リンクの点検（${today}）`,
    "",
    `${results.length}件を確認。開ける ${count("alive")}件${SECTIONS.map((s) => `、${s.title} ${count(s.verdict)}件`).join("")}。`,
  ];
  for (const { verdict, title, note } of SECTIONS) {
    const found = results.filter((r) => r.verdict === verdict);
    if (found.length === 0) continue;
    lines.push("", `## ${title}`, "", note, "");
    for (const r of found) {
      const owners = links.filter((l) => l.url === r.url).map((l) => `${l.owner}（${KIND_LABEL[l.kind]}）`);
      lines.push(`- ${owners.join("、")}: ${r.url} — ${r.reason}`);
    }
  }
  return `${lines.join("\n")}\n`;
}

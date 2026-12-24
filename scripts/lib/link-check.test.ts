// @vitest-environment node
import { describe, expect, it } from "vitest";
import { EVENTS, type AcroEvent } from "../../lib/events-data";
import { FACILITIES } from "../../lib/data";
import type { Facility } from "../../lib/types";
import {
  classifyError,
  classifyResponse,
  collectLinks,
  formatReport,
  groupByHost,
  leftTheSite,
  needsWork,
  type Link,
} from "./link-check";

const facility = (over: Partial<Facility>): Facility => ({ ...FACILITIES[0], image: undefined, links: {}, ...over });
const event = (over: Partial<AcroEvent>): AcroEvent => ({ ...EVENTS[0], endDate: undefined, url: undefined, ...over });

/** What Node's fetch rejects with: a bare "fetch failed" whose cause carries the code. */
const fetchFailed = (code: string) => new TypeError("fetch failed", { cause: Object.assign(new Error(code), { code }) });

describe("collectLinks", () => {
  it("takes the official site and the photo of a facility, not its social accounts", () => {
    const f = facility({
      id: "f01",
      nameJa: "テスト体育館",
      image: "https://gym.example/photo.jpg",
      links: { web: "https://gym.example/", instagram: "@gym" },
    });
    expect(collectLinks([f, facility({ id: "f02" })], [], "2026-12-24")).toEqual([
      { url: "https://gym.example/", kind: "web", owner: "f01 テスト体育館" },
      { url: "https://gym.example/photo.jpg", kind: "image", owner: "f01 テスト体育館" },
    ]);
  });

  it("takes the page of an event until its last day", () => {
    const events = [
      event({ id: "e1", titleJa: "昨日まで", date: "2026-12-22", endDate: "2026-12-23", url: "https://a.example/1" }),
      event({ id: "e2", titleJa: "今日まで", date: "2026-12-22", endDate: "2026-12-24", url: "https://a.example/2" }),
      event({ id: "e3", titleJa: "今日だけ", date: "2026-12-24", url: "https://a.example/3" }),
      event({ id: "e4", titleJa: "ページなし", date: "2027-01-10" }),
    ];
    expect(collectLinks([], events, "2026-12-24").map((l) => l.owner)).toEqual(["e2 今日まで", "e3 今日だけ"]);
  });

  it("finds the links of the real data, all of them readable as addresses", () => {
    const links = collectLinks(FACILITIES, EVENTS, "2026-01-01");
    expect(links.length).toBeGreaterThan(200);
    expect(() => groupByHost(links.map((l) => l.url))).not.toThrow();
  });
});

describe("groupByHost", () => {
  it("keeps one list per server and each address once", () => {
    expect(groupByHost(["https://a.example/1", "https://b.example/", "https://a.example/2", "https://a.example/1"])).toEqual([
      ["https://a.example/1", "https://a.example/2"],
      ["https://b.example/"],
    ]);
  });
});

describe("leftTheSite", () => {
  it("does not mind www, https or another path", () => {
    expect(leftTheSite("http://gym.example/", "https://www.gym.example/top")).toBe(false);
    expect(leftTheSite("https://www.gym.example/", "https://gym.example/")).toBe(false);
  });

  it("notices another domain", () => {
    expect(leftTheSite("https://gym.example/", "https://parking.example/?d=gym")).toBe(true);
  });
});

describe("classifyResponse", () => {
  const url = "https://gym.example/";

  it("tells an open page from one that moved to another site", () => {
    expect(classifyResponse(url, url, 200)).toEqual({ url, verdict: "alive", reason: "HTTP 200" });
    expect(classifyResponse(url, "https://parking.example/", 200)).toEqual({
      url,
      verdict: "moved",
      reason: "→ https://parking.example/",
    });
  });

  it.each([
    [404, "dead"],
    [410, "dead"],
    [403, "blocked"],
    [429, "blocked"],
    [500, "unanswered"],
    [503, "unanswered"],
  ])("reads HTTP %i as %s", (status, verdict) => {
    expect(classifyResponse(url, url, status)).toEqual({ url, verdict, reason: `HTTP ${status}` });
  });
});

describe("classifyError", () => {
  const url = "https://gym.example/";

  it.each([
    ["ENOTFOUND", "dead"],
    ["CERT_HAS_EXPIRED", "dead"],
    ["ECONNRESET", "unanswered"],
    ["ECONNREFUSED", "unanswered"],
    ["UNABLE_TO_VERIFY_LEAF_SIGNATURE", "blocked"],
  ])("reads %s as %s", (code, verdict) => {
    expect(classifyError(url, fetchFailed(code))).toEqual({ url, verdict, reason: code });
  });

  it("does not call a page dead after a timeout or an error without a code", () => {
    expect(classifyError(url, new DOMException("aborted", "TimeoutError"))).toMatchObject({
      verdict: "unanswered",
      reason: "timed out",
    });
    expect(classifyError(url, new Error("redirect count exceeded"))).toMatchObject({
      verdict: "unanswered",
      reason: "redirect count exceeded",
    });
    expect(classifyError(url, "boom")).toMatchObject({ verdict: "unanswered", reason: "boom" });
  });
});

describe("the report", () => {
  const links: Link[] = [
    { url: "https://a.example/", kind: "web", owner: "f01 あ" },
    { url: "https://b.example/", kind: "web", owner: "f02 い" },
    { url: "https://b.example/", kind: "web", owner: "f03 う" },
    { url: "https://c.example/x.jpg", kind: "image", owner: "f04 え" },
    { url: "https://d.example/", kind: "event", owner: "e01 お" },
  ];
  const alive = { url: "https://a.example/", verdict: "alive", reason: "HTTP 200" } as const;
  const dead = { url: "https://b.example/", verdict: "dead", reason: "HTTP 404" } as const;
  const movedImage = { url: "https://c.example/x.jpg", verdict: "moved", reason: "→ https://cdn.example/x.jpg" } as const;
  const movedEvent = { url: "https://d.example/", verdict: "moved", reason: "→ https://ads.example/" } as const;

  it("asks for work on dead links and on pages that moved to another site", () => {
    expect([alive, dead, movedImage, movedEvent].map((r) => needsWork(r, links))).toEqual([false, true, false, true]);
  });

  it("counts every verdict and names everyone who uses a dead link", () => {
    const report = formatReport([alive, dead], links, "2026-12-24");
    expect(report).toContain("# 外部リンクの点検（2026-12-24）");
    expect(report).toContain("2件を確認。開ける 1件、開けない 1件、別のサイトに転送される 0件");
    expect(report).toContain("- f02 い（公式サイト）、f03 う（公式サイト）: https://b.example/ — HTTP 404");
    expect(report).not.toContain("## 応答がない");
  });
});

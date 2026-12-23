import { describe, expect, it } from "vitest";
import { generateStaticParams, GET } from "@/app/events/[file]/route";
import { EVENTS, type AcroEvent } from "./events-data";
import { eventsToIcs } from "./ics";

const now = new Date("2026-12-23T09:30:15.123Z");
const event: AcroEvent = {
  id: "e99",
  title: "TEST JAM",
  titleJa: "テストジャム",
  type: "jam",
  typeLabel: "ジャム",
  date: "2026-12-31",
  featured: false,
  cover: "ok-lime",
  description: "集まって練習する会。",
};
// Undo the line folding, as a calendar app does.
const unfold = (ics: string) => ics.replace(/\r\n /g, "").split("\r\n");

describe("eventsToIcs", () => {
  it("writes an all-day entry whose end is the day after the last day", () => {
    const lines = unfold(eventsToIcs([event, { ...event, id: "e98", endDate: "2027-01-02" }], now));
    expect(lines).toContain("DTSTAMP:20261223T093015Z");
    expect(lines).toContain("DTSTART;VALUE=DATE:20261231");
    expect(lines).toContain("DTEND;VALUE=DATE:20270101");
    expect(lines).toContain("DTEND;VALUE=DATE:20270103");
    expect(lines).toContain("UID:e99@acro-finder.saitotakuya0719.workers.dev");
    expect(lines).toContain("SUMMARY:テストジャム");
  });

  it("puts the published details in the description and leaves out what is not known", () => {
    const full = {
      ...event,
      venue: "体育館, 2階",
      time: "10:00〜",
      fee: "¥1,000",
      feeNote: "当日払い",
      deadline: "2026-12-20",
      url: "https://example.com/jam",
    };
    const lines = unfold(eventsToIcs([full], now));
    expect(lines).toContain("LOCATION:体育館\\, 2階");
    expect(lines).toContain("URL:https://example.com/jam");
    expect(lines).toContain(
      "DESCRIPTION:集まって練習する会。\\n時間: 10:00〜\\n料金: ¥1\\,000（当日払い）\\n申込締切: 2026-12-20\\n" +
        "最新の情報は主催者の発表を確認してください。https://example.com/jam",
    );
    const bare = unfold(eventsToIcs([{ ...event, fee: "無料" }], now));
    expect(bare.some((l) => l.startsWith("LOCATION"))).toBe(false);
    expect(bare).toContain(
      "DESCRIPTION:集まって練習する会。\\n料金: 無料\\n" +
        "最新の情報は主催者の発表を確認してください。https://acro-finder.saitotakuya0719.workers.dev/events",
    );
  });

  it("keeps every line of the real feed within 75 octets, without cutting a character", () => {
    const ics = eventsToIcs(EVENTS, now);
    for (const line of ics.split("\r\n")) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    expect(ics).not.toContain("\uFFFD");
    expect(unfold(ics).filter((l) => l === "BEGIN:VEVENT")).toHaveLength(EVENTS.length);
  });
});

describe("GET /events/[file]", () => {
  const get = (file: string) => GET(new Request("https://example.com"), { params: Promise.resolve({ file }) });

  it("serves one file per event and the feed", async () => {
    expect(generateStaticParams()).toHaveLength(EVENTS.length + 1);
    const feed = await get("all.ics");
    expect(feed.headers.get("Content-Type")).toBe("text/calendar; charset=utf-8");
    expect((await feed.text()).match(/BEGIN:VEVENT/g)).toHaveLength(EVENTS.length);
    expect((await (await get("e39.ics")).text()).match(/BEGIN:VEVENT/g)).toHaveLength(1);
  });

  it("answers 404 for an unknown file", async () => {
    expect((await get("e00.ics")).status).toBe(404);
  });
});

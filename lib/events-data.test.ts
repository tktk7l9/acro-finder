import { describe, it, expect } from "vitest";
import { FACILITIES } from "./data";
import { EVENTS, EVENT_TYPES, EVENT_STATUS, eventStatus } from "./events-data";

const TYPES = ["comp", "jam", "ws", "shoot"];
const STATUSES = ["open", "soon", "planned", "near", "live", "full", "closed", "past"];

describe("EVENTS", () => {
  it("has real events with unique ids", () => {
    expect(EVENTS.length).toBeGreaterThanOrEqual(10);
    expect(new Set(EVENTS.map((e) => e.id)).size).toBe(EVENTS.length);
  });

  it("has well-formed fields on every event", () => {
    for (const e of EVENTS) {
      expect(e.id).toMatch(/^e\d{2}$/);
      expect(e.title.length).toBeGreaterThan(0);
      expect(e.titleJa.length).toBeGreaterThan(0);
      expect(TYPES).toContain(e.type);
      expect(STATUSES).toContain(eventStatus(e, "2026-06-25"));
      expect(e.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(e.description.length).toBeGreaterThan(0);
    }
  });

  it("links every event from 2026-12-23 on to a page with the details", () => {
    for (const e of EVENTS.filter((e) => (e.endDate ?? e.date) >= "2026-12-23")) {
      expect(e.url, e.id).toMatch(/^https:\/\//);
    }
  });

  it("points facilityId at a facility that exists", () => {
    const ids = new Set(FACILITIES.map((f) => f.id));
    for (const e of EVENTS) if (e.facilityId) expect(ids, e.id).toContain(e.facilityId);
  });

  it("keeps the dates in order", () => {
    for (const e of EVENTS) {
      if (e.endDate) expect(e.endDate > e.date, e.id).toBe(true);
      if (e.deadline) expect(e.deadline <= e.date, e.id).toBe(true);
    }
  });

  it("keeps capacity consistent when both fields are present", () => {
    for (const e of EVENTS) {
      if (e.capacity != null && e.entered != null) {
        expect(e.entered).toBeLessThanOrEqual(e.capacity);
      }
    }
  });
});

describe("event constants", () => {
  it("EVENT_TYPES starts with 'all' plus 4 types", () => {
    expect(EVENT_TYPES[0].key).toBe("all");
    expect(EVENT_TYPES).toHaveLength(5);
  });
  it("EVENT_STATUS covers every status with a label", () => {
    for (const s of STATUSES) {
      expect(EVENT_STATUS[s as keyof typeof EVENT_STATUS].label.length).toBeGreaterThan(0);
    }
  });
});

describe("eventStatus", () => {
  // Strip the real end date so each case controls the dates it tests.
  const base = { ...EVENTS[0], endDate: undefined, deadline: undefined };
  it("is past once the (end) date is before today", () => {
    expect(eventStatus({ ...base, date: "2025-01-01", endDate: undefined }, "2026-06-25")).toBe(
      "past",
    );
  });
  it("only says how close an event without a deadline is", () => {
    expect(eventStatus({ ...base, date: "2026-07-09" }, "2026-06-25")).toBe("near");
    expect(eventStatus({ ...base, date: "2026-07-10" }, "2026-06-25")).toBe("planned");
  });
  it("follows the deadline when it is known", () => {
    const e = { ...base, date: "2026-07-20", deadline: "2026-07-03" };
    expect(eventStatus(e, "2026-06-25")).toBe("open");
    expect(eventStatus(e, "2026-06-26")).toBe("soon");
    expect(eventStatus(e, "2026-07-03")).toBe("soon");
    expect(eventStatus(e, "2026-07-04")).toBe("closed");
  });
  // On 2026-12-23 this event was shown as 締切間近 although applications had closed on 12-10.
  it("does not call a closed application period 締切間近", () => {
    const finalMission = EVENTS.find((e) => e.id === "e39")!;
    expect(eventStatus(finalMission, "2026-12-23")).toBe("closed");
  });
  it("is live from the first day to the last", () => {
    const e = { ...base, date: "2026-06-24", endDate: "2026-06-26" };
    expect(eventStatus(e, "2026-06-24")).toBe("live");
    expect(eventStatus(e, "2026-06-26")).toBe("live");
    expect(eventStatus(e, "2026-06-27")).toBe("past");
  });
  it("respects an explicit status until the event is over", () => {
    const e = { ...base, date: "2026-07-20", status: "full" as const };
    expect(eventStatus(e, "2026-06-25")).toBe("full");
    expect(eventStatus(e, "2026-07-21")).toBe("past");
  });
  it("treats the All Japan XTC 2026 event as upcoming", () => {
    const xtc = EVENTS.find((e) => e.id === "e13")!;
    expect(eventStatus(xtc, "2026-06-25")).toBe("planned");
  });
});

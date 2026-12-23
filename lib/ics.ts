import type { AcroEvent } from "./events-data";
import { SITE_NAME, SITE_URL } from "./site";
import { addDaysIso } from "./util";

// iCalendar (RFC 5545) output for the event pages: one file per event ("カレンダーに追加") and one feed with
// every event, which a calendar app can subscribe to. The files are prerendered by app/events/[file]/route.ts.

/** The feed with every event. */
export const FEED_FILE = "all.ics";

export function eventFile(id: string): string {
  return `${id}.ics`;
}

// Backslash, semicolon and comma are special in TEXT values; line breaks are written as "\n".
function escapeText(value: string): string {
  return value.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\r?\n/g, "\\n");
}

// Content lines hold at most 75 octets. Longer ones continue on the next line after a space, and the cut must
// not fall inside a multi-byte character.
function fold(line: string): string {
  const parts: string[] = [];
  let part = "";
  let size = 0;
  for (const char of line) {
    const bytes = new TextEncoder().encode(char).length;
    // The continuation's leading space counts toward its 75 octets.
    if (size + bytes > (parts.length === 0 ? 75 : 74)) {
      parts.push(part);
      part = "";
      size = 0;
    }
    part += char;
    size += bytes;
  }
  parts.push(part);
  return parts.join("\r\n ");
}

const compactDate = (iso: string) => iso.replace(/-/g, "");

function description(e: AcroEvent): string {
  const deadline = e.deadline ? `申込締切: ${e.deadline}` : "";
  const fee = e.fee ? `料金: ${e.fee}${e.feeNote ? `（${e.feeNote}）` : ""}` : "";
  const time = e.time ? `時間: ${e.time}` : "";
  const source = `最新の情報は主催者の発表を確認してください。${e.url ?? `${SITE_URL}/events`}`;
  return [e.description, time, fee, deadline, source].filter(Boolean).join("\n");
}

// Times are published as free text (or not at all), so every entry is an all-day one. DTEND is exclusive.
function vevent(e: AcroEvent, stamp: string): string[] {
  return [
    "BEGIN:VEVENT",
    `UID:${e.id}@${new URL(SITE_URL).hostname}`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${compactDate(e.date)}`,
    `DTEND;VALUE=DATE:${compactDate(addDaysIso(e.endDate ?? e.date, 1))}`,
    `SUMMARY:${escapeText(e.titleJa)}`,
    ...(e.venue ? [`LOCATION:${escapeText(e.venue)}`] : []),
    `DESCRIPTION:${escapeText(description(e))}`,
    `URL:${e.url ?? `${SITE_URL}/events`}`,
    "TRANSP:TRANSPARENT",
    "END:VEVENT",
  ];
}

export function eventsToIcs(events: AcroEvent[], now: Date): string {
  const stamp = now.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ACRO-FINDER//Events//JA",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${SITE_NAME} パルクール・トリッキングのイベント`,
    "X-WR-TIMEZONE:Asia/Tokyo",
    ...events.flatMap((e) => vevent(e, stamp)),
    "END:VCALENDAR",
  ];
  return `${lines.map(fold).join("\r\n")}\r\n`;
}

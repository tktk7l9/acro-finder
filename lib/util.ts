export function formatDistance(km: number): string {
  return km < 100 ? `${km.toFixed(1)} km` : `${Math.round(km)} km`;
}

// True when a data field carries real information. The dataset uses "—" as a
// "not published" placeholder; printing it as a value is noise (SHIG 1).
export function hasValue(v: string | undefined | null): v is string {
  return !!v && !/^[\s—\-–]*$/.test(v);
}

// `tel:` href for a Japanese phone number as written in the data ("03-5879-2291").
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

// Numeric value of a price string, used for sorting. Only the FIRST amount is
// taken — strings like "月額 ¥9,800〜 / 入会金 ¥3,000" must not have their
// digits concatenated into one huge number. Missing/unparseable prices sort last.
export function priceValue(price?: string): number {
  if (!price) return Number.MAX_SAFE_INTEGER;
  const match = price.match(/\d[\d,]*/);
  if (!match) return Number.MAX_SAFE_INTEGER;
  return parseInt(match[0].replace(/,/g, ""), 10);
}

// Normalize text for search: fold full-width letters and half-width kana (NFKC),
// lowercase, and fold hiragana into katakana so a query typed in either kana
// matches data written in the other (e.g. the query "とらんぽりん" matches the
// tag "トランポリン").
export function normalizeForSearch(s: string): string {
  return s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[ぁ-ゖ]/g, (c) =>
      String.fromCharCode(c.charCodeAt(0) + 0x60),
    );
}

// True when `text` contains every word of the query, in any order ("渋谷 トランポリン").
// Splitting also drops the space a phone keyboard leaves after a word.
export function matchesSearch(text: string, query: string): boolean {
  const words = normalizeForSearch(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const normalized = normalizeForSearch(text);
  return words.every((w) => normalized.includes(w));
}

export function todayLabel(): string {
  return ["日", "月", "火", "水", "木", "金", "土"][new Date().getDay()];
}

// Current date in JST as YYYY-MM-DD. Derived from the absolute timestamp so the
// value is identical on server and client (avoids SSR/CSR hydration mismatches).
export function todayJst(): string {
  return new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

// Add `days` to a YYYY-MM-DD string, returning YYYY-MM-DD (timezone-stable).
export function addDaysIso(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

interface LatLng {
  lat: number;
  lng: number;
}

const MONTH_SHORT = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const MONTH_EN = [
  "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
  "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER",
];
const DOW = ["日", "月", "火", "水", "木", "金", "土"];

// Parse a "YYYY-MM-DD" string in a timezone-stable way (avoids SSR/client
// hydration mismatches from Date locale parsing).
export function fmtEventDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const dayIdx = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return {
    year: y,
    monthNum: m,
    day: d,
    monthShort: MONTH_SHORT[m - 1],
    monthEn: MONTH_EN[m - 1],
    monthKey: `${y}-${String(m).padStart(2, "0")}`,
    monthLabel: `${y}年 ${m}月`,
    dayName: DOW[dayIdx],
    dayIdx,
  };
}

// Tokyo Station: the base point for each facility's stored `distance` and the
// map's position before the browser shares a real location.
export const TOKYO_STATION: LatLng = { lat: 35.681, lng: 139.767 };

// Stored distances keep the precision formatDistance shows: 0.1 km under
// 100 km, whole kilometers beyond.
export function roundDistanceKm(km: number): number {
  return km < 100 ? Math.round(km * 10) / 10 : Math.round(km);
}

// Great-circle distance in kilometers (haversine).
export function haversineKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

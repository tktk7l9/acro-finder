import { EVENTS } from "@/lib/events-data";
import { eventFile, eventsToIcs, FEED_FILE } from "@/lib/ics";

// Prerendered at build time; scripts/export-static.mjs copies the files into public/events/, so they are served
// as Workers static assets like the pages.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return [FEED_FILE, ...EVENTS.map((e) => eventFile(e.id))].map((file) => ({ file }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const events = file === FEED_FILE ? EVENTS : EVENTS.filter((e) => eventFile(e.id) === file);
  if (events.length === 0) return new Response("Not found", { status: 404 });
  return new Response(eventsToIcs(events, new Date()), {
    headers: { "Content-Type": "text/calendar; charset=utf-8" },
  });
}

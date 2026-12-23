import type { AcroEvent, EventStatus } from "@/lib/events-data";
import { eventFile } from "@/lib/ics";

interface Props {
  event: AcroEvent;
  status: EventStatus;
}

/** Where to read more and sign up, the venue's own page here, and a calendar file while the event is ahead. */
export function EventLinks({ event, status }: Props) {
  const upcoming = status !== "past";
  if (!event.url && !event.facilityId && !upcoming) return null;
  return (
    <div className="event-links">
      {event.url && (
        <a href={event.url} target="_blank" rel="noopener noreferrer">
          詳細と申込方法（{new URL(event.url).hostname === "pt-village.com" ? "PTvillage" : "公式サイト"}）
          <span aria-hidden="true">↗</span>
          <span className="sr-only">新しいタブで開く</span>
        </a>
      )}
      {event.facilityId && <a href={`/facilities/${event.facilityId}`}>会場の施設ページ</a>}
      {upcoming && <a href={`/events/${eventFile(event.id)}`}>カレンダーに追加</a>}
    </div>
  );
}

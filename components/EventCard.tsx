import type { AcroEvent } from "@/lib/events-data";
import { EVENT_STATUS, eventStatus } from "@/lib/events-data";
import { fmtEventDate } from "@/lib/util";
import { CapacityBar } from "./CapacityBar";
import { EventLinks } from "./EventLinks";

interface Props {
  event: AcroEvent;
  /** JST date (YYYY-MM-DD) the status is derived for. */
  today: string;
}

export function EventCard({ event, today }: Props) {
  const f = fmtEventDate(event.date);
  const last = event.endDate ? fmtEventDate(event.endDate) : null;
  const dl = event.deadline ? fmtEventDate(event.deadline) : null;
  const st = eventStatus(event, today);
  const status = EVENT_STATUS[st];
  const hasBottom = event.venue || event.capacity != null || dl;
  const hasRight =
    event.fee || event.feeNote || (event.capacity != null && event.entered != null);

  return (
    <div className={`event-card ${st === "past" ? "past" : ""}`}>
      <div className="event-date">
        <div className="d">{f.day}</div>
        <div className="m">{f.monthShort}</div>
        <div className={`day ${f.dayIdx === 6 ? "sat" : f.dayIdx === 0 ? "sun" : ""}`}>
          {f.dayName}
        </div>
        {last && (
          <div className="until">
            〜{last.monthNum}/{last.day}（{last.dayName}）
          </div>
        )}
      </div>
      <div className="event-body">
        <div className="event-type-row">
          <span className="event-type" data-type={event.type}>
            {event.typeLabel}
          </span>
          <span className={`event-status ${status.class}`}>{status.label}</span>
          {event.time && (
            <span
              style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--ink-3)" }}
            >
              {event.time}
            </span>
          )}
        </div>
        <h2 className="event-title">{event.title}</h2>
        <p className="event-title-ja">{event.titleJa}</p>
        <p className="event-desc">{event.description}</p>
        {hasBottom && (
          <div className="event-bottom">
            {event.venue && <span className="venue">{event.venue}</span>}
            {event.capacity != null && <span>定員 {event.capacity}</span>}
            {dl && (
              <span>
                申込締切 {dl.monthNum}/{dl.day}
              </span>
            )}
          </div>
        )}
        {event.tags && event.tags.length > 0 && (
          <div className="event-tags" style={{ marginTop: 6 }}>
            {event.tags.map((t) => (
              <span key={t} className="tag">
                {t}
              </span>
            ))}
          </div>
        )}
        <EventLinks event={event} status={st} />
      </div>
      {hasRight && (
        <div className="event-right">
          {event.fee && <div className="event-fee">{event.fee}</div>}
          {event.feeNote && <div className="event-fee-note">{event.feeNote}</div>}
          {event.capacity != null && event.entered != null && (
            <CapacityBar entered={event.entered} capacity={event.capacity} />
          )}
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { TopNav } from "./TopNav";
import { EVENT_TYPES, EVENTS, eventStatus } from "@/lib/events-data";
import { FEED_FILE } from "@/lib/ics";
import { SITE_URL } from "@/lib/site";
import { fmtEventDate, matchesSearch, todayJst } from "@/lib/util";
import { EventCard } from "./EventCard";
import { FeaturedEvent } from "./FeaturedEvent";
import { BrandLink } from "./BrandLink";

type StatusFilter = "all" | "open" | "past";

const STATUS_OPTIONS: { key: StatusFilter; label: string }[] = [
  { key: "all", label: "すべて" },
  { key: "open", label: "開催予定" },
  { key: "past", label: "開催済み" },
];

// `builtOn` is the JST date the static page was built. The first render uses it so
// that it matches the HTML; on a later day the statuses and the order would differ
// and hydration would fail. The real date takes over right after mounting.
export function EventsFeed({ builtOn }: { builtOn: string }) {
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");

  const [today, setToday] = useState(builtOn);
  useEffect(() => setToday(todayJst()), []);
  const featured = useMemo(
    () => EVENTS.find((e) => e.featured && eventStatus(e, today) !== "past"),
    [today],
  );

  const filtered = useMemo(() => {
    const list = EVENTS.filter((e) => {
      if (typeFilter !== "all" && e.type !== typeFilter) return false;
      const st = eventStatus(e, today);
      if (statusFilter === "open" && st === "past") return false;
      if (statusFilter === "past" && st !== "past") return false;
      return matchesSearch(
        `${e.title} ${e.titleJa} ${e.description} ${e.venue ?? ""} ${(e.tags ?? []).join(" ")}`,
        query,
      );
    });
    // Upcoming first (soonest first), then past (most recent first).
    list.sort((a, b) => {
      const ap = eventStatus(a, today) === "past";
      const bp = eventStatus(b, today) === "past";
      if (ap !== bp) return ap ? 1 : -1;
      return ap ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date);
    });
    return list;
  }, [typeFilter, statusFilter, query, today]);

  const grouped = useMemo(() => {
    const m = new Map<
      string,
      { key: string; label: string; en: string; num: number; events: typeof EVENTS }
    >();
    for (const e of filtered) {
      const f = fmtEventDate(e.date);
      if (!m.has(f.monthKey)) {
        m.set(f.monthKey, {
          key: f.monthKey,
          label: f.monthLabel,
          en: f.monthEn,
          num: f.monthNum,
          events: [],
        });
      }
      m.get(f.monthKey)!.events.push(e);
    }
    return Array.from(m.values());
  }, [filtered]);

  const typeCounts = useMemo(() => {
    const c: Record<string, number> = { all: EVENTS.length };
    for (const e of EVENTS) c[e.type] = (c[e.type] || 0) + 1;
    return c;
  }, []);

  const clearAll = () => {
    setQuery("");
    setTypeFilter("all");
    setStatusFilter("all");
  };

  const showFeatured =
    featured &&
    statusFilter !== "past" &&
    typeFilter === "all" &&
    !query;

  return (
    <div className="events-app">
      <header className="topbar">
        <BrandLink />
        <TopNav active="events" badges={{ events: EVENTS.length }} />
        <div className="search">
          <span className="search-icon">⌕</span>
          <input
            type="search"
            aria-label="イベントを検索"
            placeholder="大会名・会場・タグで検索"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </header>

      <div className="events-main">
        <aside className="events-sidebar" aria-label="絞り込み">
          <div className="sidebar-section">
            <h2 className="sidebar-title">Status / 状態</h2>
            <div className="filter-list">
              {STATUS_OPTIONS.map((s) => (
                <button
                  type="button"
                  key={s.key}
                  className={`filter-row ${statusFilter === s.key ? "active" : ""}`}
                  aria-pressed={statusFilter === s.key}
                  onClick={() => setStatusFilter(s.key)}
                  style={
                    {
                      "--ind": statusFilter === s.key ? "var(--accent)" : "var(--ink-4)",
                    } as CSSProperties
                  }
                >
                  <span className="lbl">{s.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="sidebar-section">
            <h2 className="sidebar-title">Type / 種別</h2>
            <div className="filter-list">
              {EVENT_TYPES.map((t) => (
                <button
                  type="button"
                  key={t.key}
                  className={`filter-row ${typeFilter === t.key ? "active" : ""}`}
                  aria-pressed={typeFilter === t.key}
                  // A type with no events can only lead to an empty list (SHIG 13).
                  disabled={!typeCounts[t.key]}
                  onClick={() => setTypeFilter(t.key)}
                  style={{ "--ind": t.color } as CSSProperties}
                >
                  <span className="lbl">{t.label}</span>
                  <span className="count">{typeCounts[t.key] || 0}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="sidebar-section">
            <p
              style={{
                fontSize: 11,
                lineHeight: 1.7,
                color: "var(--ink-4)",
                margin: 0,
              }}
            >
              全国のパルクール・トリッキング大会・イベント情報。今後の開催と過去の記録。出典:
              PTvillage 大会・イベントアーカイブ。
            </p>
            {/* webcal: opens the calendar app with a "subscribe" prompt on iPhone, iPad and Mac. */}
            <p className="calendar-note">
              <a href={`webcal://${new URL(SITE_URL).host}/events/${FEED_FILE}`}>
                すべてのイベントをカレンダーで購読する
              </a>
              <br />
              Google カレンダーでは「他のカレンダー」の「URL で追加」に、次の URL を貼り付けます。
              <br />
              <span className="url">{`${SITE_URL}/events/${FEED_FILE}`}</span>
            </p>
          </div>
        </aside>

        {/* On wide screens the feed is the scroll container and holds no
            control of its own, so it must be focusable to scroll by keyboard. */}
        <main className="events-feed" tabIndex={0}>
          <div className="feed-header">
            <h1 className="feed-title">
              EVENTS &amp; COMPETITIONS
              <span className="ja">パルクール・トリッキング大会カレンダー</span>
            </h1>
            <div className="feed-stats">
              <div className="feed-stat">
                <div className="v">
                  <span className="accent">{filtered.length}</span>
                </div>
                <div className="k">Total</div>
              </div>
              <div className="feed-stat">
                <div className="v">{filtered.filter((e) => e.type === "comp").length}</div>
                <div className="k">Comps</div>
              </div>
              <div className="feed-stat">
                <div className="v">
                  {filtered.filter((e) => eventStatus(e, today) !== "past").length}
                </div>
                <div className="k">Upcoming</div>
              </div>
            </div>
          </div>

          {showFeatured && featured && <FeaturedEvent event={featured} today={today} />}

          {filtered.length === 0 && (
            <div className="empty" style={{ padding: "80px 20px" }}>
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  color: "var(--ink-4)",
                  fontSize: 11,
                  letterSpacing: "0.2em",
                  marginBottom: 14,
                }}
              >
                NO EVENTS FOUND
              </div>
              <p>条件に一致するイベントがありません。</p>
              <p>キーワードを短くするか、状態・種別の絞り込みを外してみてください。</p>
              <button className="btn" onClick={clearAll}>
                条件をすべて解除
              </button>
            </div>
          )}

          {grouped.map((g) => (
            <section key={g.key}>
              <div className="month-divider">
                <span className="num">{g.num}</span>
                <span className="lbl">
                  <span className="en">
                    {g.en} {g.key.slice(0, 4)}
                  </span>
                  <span className="ja">{g.label}</span>
                </span>
                <span className="count">{g.events.length} 件</span>
              </div>
              <div>
                {g.events.map((e) => (
                  <EventCard key={e.id} event={e} today={today} />
                ))}
              </div>
            </section>
          ))}
        </main>
      </div>
    </div>
  );
}

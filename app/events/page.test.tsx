import { describe, it, expect, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import EventsPage, { metadata } from "./page";

describe("events page", () => {
  it("renders the events feed", () => {
    render(<EventsPage />);
    expect(screen.getByRole("link", { name: "ACRO/FINDER アクロバット練習施設" })).toBeInTheDocument();
    expect(screen.getByPlaceholderText("大会名・会場・タグで検索")).toBeInTheDocument();
  });

  it("hydrates cleanly on a later day than the build, then shows that day's statuses", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-06-25T03:00:00Z") });
    const page = EventsPage();
    const container = document.createElement("div");
    container.innerHTML = renderToString(page);
    document.body.append(container);
    const past = () => container.querySelectorAll(".event-card.past").length;
    const pastAtBuild = past();

    vi.setSystemTime(new Date("2026-12-22T03:00:00Z"));
    const onRecoverableError = vi.fn();
    const root = await act(async () => hydrateRoot(container, page, { onRecoverableError }));
    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(past()).toBeGreaterThan(pastAtBuild);
    await act(async () => root.unmount());
    container.remove();
    vi.useRealTimers();
  });

  it("has a canonical URL", () => {
    expect(metadata.alternates?.canonical).toBe("/events");
  });

  it("has a title", () => {
    expect(metadata.title).toBe("イベント・大会フィード");
  });
});

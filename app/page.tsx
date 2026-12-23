import type { Metadata } from "next";
import { MapApp } from "@/components/MapApp";
import { EVENTS } from "@/lib/events-data";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return <MapApp eventCount={EVENTS.length} />;
}

"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import { MarkerClusterGroup } from "leaflet.markercluster";
import "leaflet/dist/leaflet.css";
import type { Facility } from "@/lib/types";
import { formatDistance } from "@/lib/util";
import { loadTileIntoCanvas } from "@/lib/canvas-tile";
import {
  JAPAN_BOUNDS as JAPAN_BOUNDS_TUPLE,
  MAX_ZOOM,
  MIN_ZOOM,
  clusterRadius,
} from "@/lib/map-view";

const GSI_PALE_URL = "https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png";

// Abort functions of tiles whose image is still downloading.
const pendingTiles = new WeakMap<HTMLElement, () => void>();

function abortTile(el: HTMLElement): boolean {
  const abort = pendingTiles.get(el);
  if (!abort) return false;
  pendingTiles.delete(el);
  abort();
  return true;
}

// GridLayer internals that L.TileLayer also relies on for aborting.
type GridLayerInternals = L.GridLayer & {
  _tiles: Record<string, { el: HTMLElement; coords: L.Coords }>;
  _tileZoom?: number;
};
const gridRemoveTile = (L.GridLayer.prototype as unknown as {
  _removeTile(this: L.GridLayer, key: string): void;
})._removeTile;

// Basemap layer that paints each tile into a <canvas> rather than an <img>, so a
// tile never becomes the page's LCP element (see lib/canvas-tile.ts).
const CanvasTileLayer = L.GridLayer.extend({
  createTile(this: L.GridLayer, coords: L.Coords, done: L.DoneCallback) {
    const tile = document.createElement("canvas");
    const size = this.getTileSize();
    tile.width = size.x;
    tile.height = size.y;
    const abort = loadTileIntoCanvas(tile, L.Util.template(GSI_PALE_URL, coords), (err, el) => {
      pendingTiles.delete(tile);
      done(err, el);
    });
    pendingTiles.set(tile, abort);
    return tile;
  },
  // Like L.TileLayer: on a zoom change, drop tiles of other zoom levels that
  // are still downloading, so a pinch-zoom does not wait on stale requests.
  _abortLoading(this: GridLayerInternals) {
    for (const key of Object.keys(this._tiles)) {
      const { el, coords } = this._tiles[key];
      if (coords.z === this._tileZoom || !abortTile(el)) continue;
      L.DomUtil.remove(el);
      delete this._tiles[key];
      this.fire("tileabort", { tile: el, coords });
    }
  },
  // Like L.TileLayer: cancel the download of a tile that leaves the view.
  _removeTile(this: GridLayerInternals, key: string) {
    const tile = this._tiles[key];
    if (tile) abortTile(tile.el);
    gridRemoveTile.call(this, key);
  },
}) as new (options?: L.GridLayerOptions) => L.GridLayer;

// Bounding box of Japan's four main islands, used for the default view.
const JAPAN_BOUNDS = L.latLngBounds(
  L.latLng(...JAPAN_BOUNDS_TUPLE[0]),
  L.latLng(...JAPAN_BOUNDS_TUPLE[1]),
);

interface Props {
  facilities: Facility[];
  activeId: string | null;
  onSelect: (id: string) => void;
  userPos: { lat: number; lng: number };
  showUser: boolean;
  focusPref?: { lat: number; lng: number } | null;
  // Called once the first view's basemap tiles are drawn, or as soon as the map
  // moves away from the initial view — the page then drops its static
  // placeholder (see lib/map-view.ts).
  onBasemapReady?: () => void;
}

// Zoom level used when recentering on a selected prefecture.
const PREF_ZOOM = 10;

// Numbered facility pin. The number reflects the facility's position in the
// (filtered) list, so it is refreshed whenever that order changes.
function facilityIcon(num: number): L.DivIcon {
  return L.divIcon({
    className: "acro-pin",
    html: `<div class="marker-pin"><span>${num}</span></div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
  });
}

export function InteractiveMap({
  facilities,
  activeId,
  onSelect,
  userPos,
  showUser,
  focusPref,
  onBasemapReady,
}: Props) {
  const mapElRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef(new Map<string, { marker: L.Marker; num: number }>());
  const clusterRef = useRef<MarkerClusterGroup | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const lineRef = useRef<L.Polyline | null>(null);
  const onSelectRef = useRef(onSelect);
  // Keep the marker click handler's callback current without re-binding every
  // marker — the ref is refreshed after each render.
  const onBasemapReadyRef = useRef(onBasemapReady);
  useEffect(() => {
    onSelectRef.current = onSelect;
    onBasemapReadyRef.current = onBasemapReady;
  });
  const prevUserPos = useRef<{ lat: number; lng: number } | null>(null);

  // Initialize the Leaflet map once. GSI (地理院) "pale" tiles carry Japanese
  // place names plus prefecture / municipality boundaries; a CSS invert filter
  // (see .gsi-dark) turns the light basemap into a dark one.
  useEffect(() => {
    if (!mapElRef.current || mapRef.current) return;
    const map = L.map(mapElRef.current, {
      zoomControl: false,
      minZoom: MIN_ZOOM,
      maxZoom: MAX_ZOOM,
    }).fitBounds(JAPAN_BOUNDS);
    const basemap = new CanvasTileLayer({
      className: "gsi-dark",
      maxZoom: MAX_ZOOM,
      maxNativeZoom: MAX_ZOOM,
      attribution:
        '<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noreferrer">地理院タイル</a>',
    }).addTo(map);
    // Drop the placeholder once the first view's tiles are in. If every tile
    // failed (GSI unreachable), keep it: a static map beats an empty box.
    let tilesDrawn = 0;
    const countTile = () => {
      tilesDrawn += 1;
    };
    const basemapReady = () => {
      basemap.off("tileload", countTile);
      basemap.off("load", onFirstLoad);
      map.off("movestart zoomstart", basemapReady);
      onBasemapReadyRef.current?.();
    };
    const onFirstLoad = () => {
      if (tilesDrawn > 0) basemapReady();
    };
    basemap.on("tileload", countTile);
    basemap.on("load", onFirstLoad);
    map.on("movestart zoomstart", basemapReady);

    // Cluster nearby facility markers so dense urban areas stay legible.
    // markercluster 2 animates in script, so there is no stylesheet to import;
    // the default icon styles are not needed because iconCreateFunction draws ours.
    const clusterGroup = new MarkerClusterGroup({
      showCoverageOnHover: false,
      // Clusters are buttons named for screen readers ("N markers" by default).
      clusterLabel: (cluster) => `${cluster.getChildCount()} 件の施設`,
      maxClusterRadius: clusterRadius,
      disableClusteringAtZoom: 13,
      spiderfyOnMaxZoom: true,
      iconCreateFunction: (cluster) =>
        L.divIcon({
          className: "acro-cluster",
          html: `<div class="cluster-pin"><span>${cluster.getChildCount()}</span></div>`,
          iconSize: [40, 40],
          iconAnchor: [20, 20],
        }),
    });
    // markercluster 2 ships types written for Leaflet 2, which do not line up
    // with @types/leaflet 1.9 at the Map boundary; it supports Leaflet 1.9 at
    // runtime (its README), so cast there only.
    map.addLayer(clusterGroup as unknown as L.Layer);
    clusterRef.current = clusterGroup;
    mapRef.current = map;
    // Pinned to a local so the cleanup uses the same Map instance the effect
    // saw on commit (silences the react-hooks/exhaustive-deps warning).
    const markers = markersRef.current;
    return () => {
      map.remove();
      mapRef.current = null;
      clusterRef.current = null;
      // Drop the marker cache so it is rebuilt against the fresh cluster
      // (Strict Mode remounts, and any future map re-init).
      markers.clear();
    };
  }, []);

  // Facility markers — diffed against the previous (filtered) list so only the
  // markers that actually changed are touched. Rebuilding all of them on every
  // keystroke made the cluster recalculation the dominant cost.
  useEffect(() => {
    const cluster = clusterRef.current;
    if (!cluster) return;
    const store = markersRef.current;
    const nextIds = new Set(facilities.map((f) => f.id));

    // Remove markers no longer in the filtered list.
    const stale: L.Marker[] = [];
    store.forEach((entry, id) => {
      if (!nextIds.has(id)) {
        stale.push(entry.marker);
        store.delete(id);
      }
    });
    if (stale.length) cluster.removeLayers(stale);

    // Add new markers; renumber kept markers whose position shifted.
    const fresh: L.Marker[] = [];
    facilities.forEach((f, i) => {
      const num = i + 1;
      const entry = store.get(f.id);
      if (entry) {
        if (entry.num !== num) {
          entry.marker.setIcon(facilityIcon(num));
          entry.num = num;
        }
        return;
      }
      const marker = L.marker([f.lat, f.lng], { icon: facilityIcon(num) });
      marker.bindTooltip(f.name, {
        direction: "top",
        offset: [0, -34],
        className: "acro-tooltip",
      });
      marker.on("click", () => onSelectRef.current(f.id));
      store.set(f.id, { marker, num });
      fresh.push(marker);
    });
    if (fresh.length) cluster.addLayers(fresh);
  }, [facilities]);

  // Bring the selected facility into view (SHIG 66): a card picked in the list,
  // or a `?f=` deep link from a facility page, should show its pin — opening a
  // cluster if needed — instead of leaving the map where it was.
  useEffect(() => {
    if (!activeId) return;
    const entry = markersRef.current.get(activeId);
    const cluster = clusterRef.current;
    if (!entry || !cluster) return;
    cluster.zoomToShowLayer(entry.marker, () => {
      const map = mapRef.current;
      if (!map) return;
      // On wide screens the detail panel covers the right side of the map, so
      // centre the pin in the part that stays visible.
      const panel = document.querySelector(".detail");
      const offset = panel && window.innerWidth > 720 ? panel.getBoundingClientRect().width / 2 : 0;
      const target = map.containerPointToLatLng(
        map.latLngToContainerPoint(entry.marker.getLatLng()).add([offset, 0]),
      );
      map.panTo(target, { animate: true });
    });
    // Only a new selection should move the map — not every keystroke that
    // re-filters the list while a facility stays selected.
  }, [activeId]);

  // Highlight the active marker.
  useEffect(() => {
    markersRef.current.forEach((entry, id) => {
      const active = id === activeId;
      entry.marker.getElement()?.classList.toggle("active", active);
      entry.marker.setZIndexOffset(active ? 1000 : 0);
    });
  }, [activeId, facilities]);

  // User marker + dashed distance line to the active facility.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    userMarkerRef.current?.remove();
    userMarkerRef.current = null;
    lineRef.current?.remove();
    lineRef.current = null;

    if (showUser) {
      userMarkerRef.current = L.marker([userPos.lat, userPos.lng], {
        interactive: false,
        zIndexOffset: 500,
        icon: L.divIcon({
          className: "acro-pin acro-pin-user",
          html: `<div class="marker-pin"><span>◉</span></div>`,
          iconSize: [36, 36],
          iconAnchor: [18, 18],
        }),
      }).addTo(map);
    }

    const active = activeId ? facilities.find((f) => f.id === activeId) : undefined;
    if (showUser && active) {
      const line = L.polyline(
        [
          [userPos.lat, userPos.lng],
          [active.lat, active.lng],
        ],
        { color: "#cee85b", weight: 2, dashArray: "5 6", opacity: 0.7, interactive: false },
      ).addTo(map);
      line.bindTooltip(formatDistance(active.distance), {
        permanent: true,
        direction: "center",
        className: "acro-dist",
      });
      lineRef.current = line;
    }
  }, [showUser, userPos, activeId, facilities]);

  // Fly to the user only when the position actually changes (i.e. a real
  // geolocation result) — not on the initial mount or Strict Mode re-runs.
  useEffect(() => {
    const prev = prevUserPos.current;
    prevUserPos.current = userPos;
    if (!prev || (prev.lat === userPos.lat && prev.lng === userPos.lng)) return;
    mapRef.current?.flyTo([userPos.lat, userPos.lng], 12, { duration: 1.2 });
  }, [userPos]);

  // Recenter the map on the selected prefecture.
  useEffect(() => {
    if (focusPref) {
      mapRef.current?.flyTo([focusPref.lat, focusPref.lng], PREF_ZOOM, { duration: 1.2 });
    }
  }, [focusPref]);

  const handleRecenter = () => {
    mapRef.current?.fitBounds(JAPAN_BOUNDS);
  };

  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
      <div ref={mapElRef} style={{ position: "absolute", inset: 0 }} />
      <div className="map-controls">
        <button
          className="map-ctrl-btn"
          title="拡大"
          aria-label="拡大"
          onClick={() => mapRef.current?.zoomIn()}
        >
          ＋
        </button>
        <button
          className="map-ctrl-btn"
          title="縮小"
          aria-label="縮小"
          onClick={() => mapRef.current?.zoomOut()}
        >
          −
        </button>
        <button
          className="map-ctrl-btn"
          title="日本全体を表示"
          aria-label="日本全体を表示"
          onClick={handleRecenter}
        >
          ◎
        </button>
      </div>
    </div>
  );
}

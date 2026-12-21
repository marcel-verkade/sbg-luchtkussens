"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import type { LatLngTuple, Map as LeafletMap } from "leaflet";
import { adminCopy, type ReservationStatus } from "@/app/beheer/_lib/copy";
import { statusStyles } from "@/app/beheer/_components/status";

export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  status: ReservationStatus;
  title: string;
  lines: string[];
  href: string;
  linkLabel: string;
}

/** Spreads markers that share a spot (same postcode or town) in a small circle, so all stay clickable. */
function spread(markers: MapMarker[]): (MapMarker & { pos: LatLngTuple })[] {
  const groups = new Map<string, MapMarker[]>();
  for (const m of markers) {
    const key = `${m.lat.toFixed(5)},${m.lng.toFixed(5)}`;
    groups.set(key, [...(groups.get(key) ?? []), m]);
  }
  return [...groups.values()].flatMap((group) =>
    group.map((m, i) => {
      if (group.length === 1) return { ...m, pos: [m.lat, m.lng] as LatLngTuple };
      const angle = (2 * Math.PI * i) / group.length;
      const r = 0.0025; // ≈ 250 m
      return { ...m, pos: [m.lat + r * Math.sin(angle), m.lng + (r * Math.cos(angle)) / 0.62] as LatLngTuple };
    }),
  );
}

/** Popup content built from DOM nodes (textContent), so customer input can never inject HTML. */
function popupNode(m: MapMarker): HTMLElement {
  const root = document.createElement("div");
  root.className = "grid gap-0.5 text-sm";
  const title = document.createElement("strong");
  title.textContent = m.title;
  root.append(title);
  for (const line of m.lines) {
    const p = document.createElement("span");
    p.textContent = line;
    root.append(p);
  }
  const link = document.createElement("a");
  link.href = m.href;
  link.textContent = m.linkLabel;
  link.className = "mt-1 font-medium";
  root.append(link);
  return root;
}

export function DeploymentMap({
  depot,
  radiusKm,
  markers,
}: {
  depot: { lat: number; lng: number; label: string };
  radiusKm: number;
  markers: MapMarker[];
}) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: LeafletMap | undefined;
    let cancelled = false;
    // Leaflet touches `window`, so it is loaded in the browser only.
    import("leaflet").then((L) => {
      if (cancelled || !container.current) return;
      map = L.map(container.current, {
        // Wheel, two-finger scroll and touchpad pinch (a wheel event with ctrlKey) zoom the map.
        // Leaflet calls preventDefault on them, so a pinch no longer zooms the whole page.
        scrollWheelZoom: true,
        // Touchpads send many small wheel deltas: fractional zoom steps keep pinching smooth.
        zoomSnap: 0.25,
        zoomDelta: 0.5,
        wheelPxPerZoomLevel: 60,
        wheelDebounceTime: 20,
      });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>-bijdragers',
      }).addTo(map);

      const depotPos: LatLngTuple = [depot.lat, depot.lng];
      L.circle(depotPos, {
        radius: radiusKm * 1000,
        color: "#14284b",
        weight: 1.5,
        dashArray: "6 6",
        fillColor: "#14284b",
        fillOpacity: 0.04,
        interactive: false,
      }).addTo(map);
      // Fixed label on the circle's northern edge (a hover tooltip followed the pointer everywhere inside it).
      const edge: LatLngTuple = [depot.lat + radiusKm / 111.32, depot.lng];
      L.marker(edge, {
        interactive: false,
        keyboard: false,
        icon: L.divIcon({
          className: "",
          html: `<span style="display:inline-block;transform:translate(-50%,-50%);white-space:nowrap;padding:2px 8px;border-radius:9999px;background:#14284b;color:#fff;font:500 12px/1.4 sans-serif;box-shadow:0 1px 3px rgb(0 0 0 / .3)">${adminCopy.map.radius(radiusKm)}</span>`,
          iconSize: [0, 0],
        }),
      }).addTo(map);

      L.marker(depotPos, {
        title: depot.label,
        icon: L.divIcon({
          className: "",
          html: '<div style="width:28px;height:28px;border-radius:8px;background:#14284b;border:2px solid #fff;box-shadow:0 1px 4px rgb(0 0 0 / .4);display:flex;align-items:center;justify-content:center;color:#fff;font:600 13px/1 sans-serif">D</div>',
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        }),
        zIndexOffset: 1000,
      })
        .addTo(map)
        .bindPopup(depot.label);

      for (const m of spread(markers)) {
        L.circleMarker(m.pos, {
          radius: 9,
          color: "#fff",
          weight: 2,
          fillColor: statusStyles[m.status].marker,
          fillOpacity: 1,
        })
          .addTo(map)
          .bindTooltip(m.title)
          .bindPopup(() => popupNode(m));
      }

      // Whole delivery area in view (computed from the depot: a circle has no bounds before the map has a view).
      map.fitBounds(L.latLng(depotPos).toBounds(radiusKm * 2000), { padding: [12, 12] });
    });
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [depot.lat, depot.lng, depot.label, radiusKm, markers]);

  return (
    <div className="relative z-0 h-[480px] w-full overflow-hidden rounded-xl border bg-muted sm:h-[560px]">
      <p className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">{adminCopy.map.loading}</p>
      {/* Leaflet owns this element's children; React leaves it empty. */}
      <div ref={container} role="region" aria-label={adminCopy.map.title} className="absolute inset-0" />
    </div>
  );
}

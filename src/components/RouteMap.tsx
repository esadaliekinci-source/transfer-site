"use client";

import { useReducedMotion } from "framer-motion";
import { MapPinOff } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import type { LatLng } from "@/lib/types";
import { useI18n } from "./I18nProvider";

/* eslint-disable @typescript-eslint/no-explicit-any */

let googleReady: Promise<void> | null = null;

/** Loads the Maps JavaScript API once. The browser key must be restricted to your domain in Google Cloud. */
function loadGoogleMaps(apiKey: string): Promise<void> {
  if (!googleReady) {
    googleReady = (async () => {
      const { Loader } = await import("@googlemaps/js-api-loader");
      const loader = new Loader({ apiKey, version: "weekly" });
      await Promise.all([
        loader.importLibrary("maps"),
        loader.importLibrary("geometry"),
        loader.importLibrary("marker"),
      ]);
    })().catch((error) => {
      googleReady = null;
      throw error;
    });
  }
  return googleReady;
}

function makePin(letter: string, color: string): HTMLElement {
  const el = document.createElement("div");
  el.className =
    "flex h-9 w-9 items-center justify-center rounded-full border-2 border-white text-sm font-bold text-[#060A14] shadow-lg";
  el.style.background = color;
  el.textContent = letter;
  return el;
}

function makeCar(): HTMLElement {
  const el = document.createElement("div");
  el.className =
    "flex h-8 w-12 items-center justify-center rounded-xl bg-[#060A14]/90 px-1 shadow-lg ring-2 ring-[#D4AF5A]";
  const img = document.createElement("img");
  img.src = "/vehicles/sedan.svg";
  img.alt = "";
  img.className = "h-6 w-auto";
  el.appendChild(img);
  return el;
}

type Props = {
  origin: LatLng;
  destination: LatLng;
  polyline: string;
  fromLabel: string;
  toLabel: string;
  className?: string;
};

/** Interactive route map: animated route line and a car driving along the real road geometry. */
export default function RouteMap({ origin, destination, polyline, fromLabel, toLabel, className }: Props) {
  const { dict } = useI18n();
  const reduce = useReducedMotion();
  const container = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY;
    if (!key) {
      setStatus("error");
      return;
    }

    let cancelled = false;
    let raf = 0;
    const disposers: (() => void)[] = [];
    setStatus("loading");

    (async () => {
      try {
        await loadGoogleMaps(key);
        if (cancelled || !container.current) return;

        const g = (window as any).google.maps;
        container.current.innerHTML = "";
        const map = new g.Map(container.current, {
          center: origin,
          zoom: 9,
          mapId: process.env.NEXT_PUBLIC_GOOGLE_MAP_ID || "DEMO_MAP_ID",
          colorScheme: "DARK",
          disableDefaultUI: true,
          zoomControl: true,
          gestureHandling: "cooperative",
          clickableIcons: false,
        });

        const path: any[] = g.geometry.encoding.decodePath(polyline);
        const bounds = new g.LatLngBounds();
        path.forEach((p: any) => bounds.extend(p));
        map.fitBounds(bounds, 56);

        const casing = new g.Polyline({
          map,
          path: [],
          strokeColor: "#000000",
          strokeOpacity: 0.35,
          strokeWeight: 9,
          zIndex: 1,
        });
        const line = new g.Polyline({
          map,
          path: [],
          strokeColor: "#D4AF5A",
          strokeOpacity: 1,
          strokeWeight: 5,
          zIndex: 2,
        });

        const { AdvancedMarkerElement } = g.marker;
        const startMarker = new AdvancedMarkerElement({
          map,
          position: origin,
          content: makePin("A", "#F0DCA0"),
          title: fromLabel,
        });
        const endMarker = new AdvancedMarkerElement({
          map,
          position: destination,
          content: makePin("B", "#D4AF5A"),
          title: toLabel,
        });
        const carMarker = reduce
          ? null
          : new AdvancedMarkerElement({ map, position: path[0], content: makeCar(), zIndex: 10 });

        disposers.push(() => {
          line.setMap(null);
          casing.setMap(null);
          startMarker.map = null;
          endMarker.map = null;
          if (carMarker) carMarker.map = null;
        });

        setStatus("ready");

        if (reduce) {
          line.setPath(path);
          casing.setPath(path);
          return;
        }

        const total = path.length;
        const drawMs = 1800;
        const drawStart = performance.now();

        const startDriving = () => {
          const loopMs = 8000;
          const driveStart = performance.now();
          const tick = (now: number) => {
            const progress = ((now - driveStart) % loopMs) / loopMs;
            const index = Math.min(total - 1, Math.floor(progress * total));
            if (carMarker) carMarker.position = path[index];
            raf = requestAnimationFrame(tick);
          };
          raf = requestAnimationFrame(tick);
        };

        const draw = (now: number) => {
          const t = Math.min(1, (now - drawStart) / drawMs);
          const eased = 1 - Math.pow(1 - t, 3);
          const part = path.slice(0, Math.max(2, Math.floor(eased * total)));
          line.setPath(part);
          casing.setPath(part);
          if (carMarker) carMarker.position = part[part.length - 1];
          if (t < 1) raf = requestAnimationFrame(draw);
          else startDriving();
        };
        raf = requestAnimationFrame(draw);
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      disposers.forEach((dispose) => dispose());
    };
  }, [polyline, origin, destination, fromLabel, toLabel, reduce]);

  return (
    <div className={cn("relative min-h-[320px] overflow-hidden rounded-3xl border border-white/10 bg-navy-800", className)}>
      <div ref={container} className="absolute inset-0" />
      {status === "loading" && (
        <div className="absolute inset-0 overflow-hidden bg-navy-800">
          <div className="absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent via-white/5 to-transparent" />
        </div>
      )}
      {status === "error" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-navy-800 p-6 text-center">
          <MapPinOff className="h-8 w-8 text-white/40" />
          <p className="text-sm text-white/60">{dict.wizard.mapUnavailable}</p>
        </div>
      )}
    </div>
  );
}

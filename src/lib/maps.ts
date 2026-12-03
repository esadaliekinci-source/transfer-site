import "server-only";
import { siteConfig } from "./config";
import { TtlCache } from "./cache";
import type { LatLng, Place } from "./types";

/**
 * Server-side Google Maps integration (the secret key never reaches the browser).
 *  - Places API (New): address / hotel / district autocomplete
 *  - Routes API: real driving distance, duration and route geometry
 */
export type MapsErrorCode = "maps_not_configured" | "no_route" | "maps_upstream";

export class MapsError extends Error {
  constructor(
    public code: MapsErrorCode,
    message?: string,
  ) {
    super(message ?? code);
  }
}

function apiKey(): string {
  const key = process.env.GOOGLE_MAPS_SERVER_API_KEY;
  if (!key) throw new MapsError("maps_not_configured");
  return key;
}

// ---------------------------------------------------------------- Autocomplete

export type Suggestion = { placeId: string; main: string; secondary: string; text: string };

const autocompleteCache = new TtlCache<Suggestion[]>(5 * 60_000, 500);

export async function autocomplete(
  input: string,
  language: string,
  sessionToken?: string,
): Promise<Suggestion[]> {
  const cacheKey = `${language}|${input.toLowerCase()}`;
  const cached = autocompleteCache.get(cacheKey);
  if (cached) return cached;

  const res = await fetch("https://places.googleapis.com/v1/places:autocomplete", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Goog-Api-Key": apiKey() },
    body: JSON.stringify({
      input,
      languageCode: language,
      includedRegionCodes: [siteConfig.placesRegion],
      locationBias: {
        circle: {
          center: { latitude: siteConfig.mapCenter.lat, longitude: siteConfig.mapCenter.lng },
          radius: 50000,
        },
      },
      ...(sessionToken ? { sessionToken } : {}),
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);

  if (!res || !res.ok) throw new MapsError("maps_upstream", `places ${res?.status ?? "network"}`);

  const data = (await res.json()) as {
    suggestions?: {
      placePrediction?: {
        placeId: string;
        text?: { text?: string };
        structuredFormat?: { mainText?: { text?: string }; secondaryText?: { text?: string } };
      };
    }[];
  };

  const out: Suggestion[] = (data.suggestions ?? [])
    .map((s) => s.placePrediction)
    .filter((p): p is NonNullable<typeof p> => Boolean(p?.placeId))
    .map((p) => ({
      placeId: p.placeId,
      text: p.text?.text ?? "",
      main: p.structuredFormat?.mainText?.text ?? p.text?.text ?? "",
      secondary: p.structuredFormat?.secondaryText?.text ?? "",
    }))
    .filter((s) => s.text);

  autocompleteCache.set(cacheKey, out);
  return out;
}

// ---------------------------------------------------------------------- Routes

export type RouteResult = {
  distanceKm: number;
  durationSeconds: number;
  polyline: string;
  origin: LatLng;
  destination: LatLng;
};

function waypoint(p: Place) {
  if (p.placeId) return { placeId: p.placeId };
  if (p.lat !== undefined && p.lng !== undefined) {
    return { location: { latLng: { latitude: p.lat, longitude: p.lng } } };
  }
  return { address: p.label };
}

const routeCache = new TtlCache<RouteResult>(60 * 60_000, 500);

export async function computeRoute(from: Place, to: Place): Promise<RouteResult> {
  const origin = waypoint(from);
  const destination = waypoint(to);
  const cacheKey = JSON.stringify([origin, destination]);
  const cached = routeCache.get(cacheKey);
  if (cached) return cached;

  const res = await fetch("https://routes.googleapis.com/directions/v2:computeRoutes", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey(),
      "X-Goog-FieldMask":
        "routes.distanceMeters,routes.duration,routes.polyline.encodedPolyline,routes.legs.startLocation,routes.legs.endLocation",
    },
    body: JSON.stringify({
      origin,
      destination,
      travelMode: "DRIVE",
      routingPreference: "TRAFFIC_UNAWARE",
      units: "METRIC",
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  }).catch(() => null);

  if (!res) throw new MapsError("maps_upstream", "routes network");
  if (res.status === 400 || res.status === 404) throw new MapsError("no_route", `routes ${res.status}`);
  if (!res.ok) throw new MapsError("maps_upstream", `routes ${res.status}`);

  const data = (await res.json()) as {
    routes?: {
      distanceMeters?: number;
      duration?: string;
      polyline?: { encodedPolyline?: string };
      legs?: {
        startLocation?: { latLng?: { latitude: number; longitude: number } };
        endLocation?: { latLng?: { latitude: number; longitude: number } };
      }[];
    }[];
  };

  const route = data.routes?.[0];
  const start = route?.legs?.[0]?.startLocation?.latLng;
  const end = route?.legs?.[route.legs.length - 1]?.endLocation?.latLng;
  if (!route || !route.distanceMeters || !route.polyline?.encodedPolyline || !start || !end) {
    throw new MapsError("no_route");
  }

  const result: RouteResult = {
    distanceKm: Math.round(route.distanceMeters / 100) / 10,
    durationSeconds: parseInt(route.duration ?? "0", 10) || 0,
    polyline: route.polyline.encodedPolyline,
    origin: { lat: start.latitude, lng: start.longitude },
    destination: { lat: end.latitude, lng: end.longitude },
  };
  routeCache.set(cacheKey, result);
  return result;
}

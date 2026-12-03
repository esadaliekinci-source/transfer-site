import type { Place } from "./types";

/** One-tap places shown in the autocomplete dropdown before the user types. */
export const PRESET_PLACES: Place[] = [
  { label: "İzmir Adnan Menderes Havalimanı", lat: 38.2924, lng: 27.157 },
  { label: "Konak, İzmir", lat: 38.4189, lng: 27.1287 },
  { label: "Alsancak, İzmir", lat: 38.435, lng: 27.145 },
  { label: "Çeşme", lat: 38.3236, lng: 26.3028 },
  { label: "Alaçatı, Çeşme", lat: 38.282, lng: 26.375 },
  { label: "Kuşadası", lat: 37.8579, lng: 27.261 },
  { label: "Bodrum", lat: 37.0344, lng: 27.4305 },
];

const [AIRPORT, KONAK, , CESME, ALACATI, KUSADASI, BODRUM] = PRESET_PLACES;

/** Popular routes shown on the home page (also good for SEO). */
export const POPULAR_ROUTES: { from: Place; to: Place }[] = [
  { from: AIRPORT, to: CESME },
  { from: AIRPORT, to: ALACATI },
  { from: AIRPORT, to: KUSADASI },
  { from: AIRPORT, to: BODRUM },
  { from: AIRPORT, to: KONAK },
  { from: KONAK, to: AIRPORT },
];

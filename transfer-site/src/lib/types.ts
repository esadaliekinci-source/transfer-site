export type Place = {
  label: string;
  placeId?: string;
  lat?: number;
  lng?: number;
};

export type LatLng = { lat: number; lng: number };

export type QuoteVehicle = {
  id: string;
  name: string;
  capacity: number;
  luggageCapacity: number;
  image: string;
  price: number;
  available: boolean;
};

export type Quote = {
  distanceKm: number;
  durationSeconds: number;
  polyline: string;
  origin: LatLng;
  destination: LatLng;
  vehicles: QuoteVehicle[];
  quoteToken: string;
};

/** Wizard state kept in sessionStorage between the home page, /transfer and /booking. */
export type Draft = {
  from?: Place | null;
  to?: Place | null;
  date?: string;
  time?: string;
  passengers?: number;
  quote?: Quote | null;
  vehicleId?: string | null;
  autoQuote?: boolean;
};

export type BookingStatus = "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";

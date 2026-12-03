/** "from_airport": airport -> destination. "to_airport": destination -> airport. Same fixed price both ways. */
export type Direction = "from_airport" | "to_airport";

export type DestinationOption = { id: string; name: string };

export type QuoteVehicle = {
  id: string;
  name: string;
  capacity: number;
  luggageCapacity: number;
  image: string;
  /** Fixed price in TL, or null when no online price has been set for this vehicle on this route. */
  price: number | null;
  /** Fits the number of passengers. */
  available: boolean;
};

export type Quote = {
  direction: Direction;
  destination: DestinationOption;
  vehicles: QuoteVehicle[];
  quoteToken: string;
};

/** Wizard state kept in sessionStorage between the home page, /transfer and /booking. */
export type Draft = {
  direction?: Direction;
  destination?: DestinationOption | null;
  date?: string;
  time?: string;
  passengers?: number;
  quote?: Quote | null;
  vehicleId?: string | null;
  autoQuote?: boolean;
};

export type BookingStatus = "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";

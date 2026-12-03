/**
 * Price = basePrice + distanceKm * pricePerKm, never below minimumPrice.
 * The result is rounded UP to `rounding` TL (1 = nearest TL).
 * This is the ONLY place prices are calculated; the server uses it for quotes and bookings.
 */
export type PricedVehicle = {
  id: string;
  name: string;
  capacity: number;
  luggageCapacity: number;
  basePrice: number;
  pricePerKm: number;
  minimumPrice: number;
  image: string;
};

export function calculatePrice(
  vehicle: Pick<PricedVehicle, "basePrice" | "pricePerKm" | "minimumPrice">,
  distanceKm: number,
  rounding = 10,
): number {
  const raw = vehicle.basePrice + distanceKm * vehicle.pricePerKm;
  const rounded = rounding > 1 ? Math.ceil(raw / rounding - 1e-9) * rounding : Math.round(raw);
  return Math.max(rounded, vehicle.minimumPrice);
}

export function evaluateVehicles(
  vehicles: PricedVehicle[],
  distanceKm: number,
  passengers: number,
  rounding = 10,
) {
  return vehicles.map((v) => ({
    id: v.id,
    name: v.name,
    capacity: v.capacity,
    luggageCapacity: v.luggageCapacity,
    image: v.image,
    price: calculatePrice(v, distanceKm, rounding),
    available: passengers <= v.capacity,
  }));
}

export const formatNumber = (n: number) => n.toLocaleString("tr-TR");
export const formatPrice = (n: number) => `${formatNumber(n)} TL`;

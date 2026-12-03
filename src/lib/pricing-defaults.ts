/**
 * Starting prices used ONLY by the database seed (prisma/seed.ts).
 * After the first seed, prices live in the database and are edited from /admin.
 */
export const MEGANE_BASE_PRICE = 500;
export const MEGANE_PRICE_PER_KM = 30;

export const VITO_BASE_PRICE = 700;
export const VITO_PRICE_PER_KM = 40;

export const SPRINTER_BASE_PRICE = 1000;
export const SPRINTER_PRICE_PER_KM = 50;

export const MINIMUM_PRICE = 1500;

export const DEFAULT_VEHICLES = [
  {
    id: "veh_megane",
    name: "Renault Megane",
    capacity: 5,
    luggageCapacity: 5,
    basePrice: MEGANE_BASE_PRICE,
    pricePerKm: MEGANE_PRICE_PER_KM,
    minimumPrice: MINIMUM_PRICE,
    image: "/vehicles/megane.jpg",
    sortOrder: 1,
  },
  {
    id: "veh_vito",
    name: "Mercedes Vito",
    capacity: 7,
    luggageCapacity: 7,
    basePrice: VITO_BASE_PRICE,
    pricePerKm: VITO_PRICE_PER_KM,
    minimumPrice: MINIMUM_PRICE,
    image: "/vehicles/vito.jpg",
    sortOrder: 2,
  },
  {
    id: "veh_sprinter",
    name: "Mercedes Sprinter",
    capacity: 13,
    luggageCapacity: 13,
    basePrice: SPRINTER_BASE_PRICE,
    pricePerKm: SPRINTER_PRICE_PER_KM,
    minimumPrice: MINIMUM_PRICE,
    image: "/vehicles/sprinter.jpg",
    sortOrder: 3,
  },
];

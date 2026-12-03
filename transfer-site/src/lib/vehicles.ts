import { unstable_cache } from "next/cache";
import { prisma } from "./db";

/** Active vehicles for public pages. Cached for 5 minutes and refreshed instantly when admin edits (tag "vehicles"). */
export const getActiveVehicles = unstable_cache(
  async () =>
    prisma.vehicle.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }, { capacity: "asc" }],
      select: {
        id: true,
        name: true,
        capacity: true,
        luggageCapacity: true,
        basePrice: true,
        pricePerKm: true,
        minimumPrice: true,
        image: true,
      },
    }),
  ["vehicles-active"],
  { tags: ["vehicles"], revalidate: 300 },
);

export const VEHICLES_TAG = "vehicles";

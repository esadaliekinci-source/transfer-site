import { unstable_cache } from "next/cache";
import { prisma } from "./db";

export const VEHICLES_TAG = "vehicles";
export const DESTINATIONS_TAG = "destinations";

/** Active vehicles for public pages. Cached for 5 minutes and refreshed instantly when admin edits (tag "vehicles"). */
export const getActiveVehicles = unstable_cache(
  async () =>
    prisma.vehicle.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }, { capacity: "asc" }],
      select: { id: true, name: true, capacity: true, luggageCapacity: true, image: true },
    }),
  ["vehicles-active"],
  { tags: [VEHICLES_TAG], revalidate: 300 },
);

/** Active destinations for the route pickers (tag "destinations", refreshed when admin edits). */
export const getActiveDestinations = unstable_cache(
  async () =>
    prisma.destination.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true },
    }),
  ["destinations-active"],
  { tags: [DESTINATIONS_TAG], revalidate: 300 },
);

import { PrismaClient } from "@prisma/client";
import { DEFAULT_VEHICLES } from "../src/lib/defaults";
import { VITO_PRICE_LIST } from "../src/lib/routes-data";

const prisma = new PrismaClient();

async function seedVehicles() {
  const count = await prisma.vehicle.count();
  if (count === 0) {
    await prisma.vehicle.createMany({ data: DEFAULT_VEHICLES });
    console.log(`Seeded ${DEFAULT_VEHICLES.length} vehicles.`);
    return;
  }
  // Existing data is never overwritten, except default vehicles that still use the old placeholder SVG artwork.
  for (const v of DEFAULT_VEHICLES) {
    const res = await prisma.vehicle.updateMany({
      where: { id: v.id, image: { endsWith: ".svg" } },
      data: { image: v.image },
    });
    if (res.count) console.log(`Updated image of ${v.name}.`);
  }
  console.log(`Vehicles: ${count} already in the database, left untouched.`);
}

async function seedRoutes() {
  const count = await prisma.destination.count();
  if (count > 0) {
    console.log(`Routes: ${count} destination(s) already in the database, prices left untouched.`);
    return;
  }
  const vito = await prisma.vehicle.findFirst({ where: { name: "Mercedes Vito" } });
  const sorted = [...VITO_PRICE_LIST].sort((a, b) => a.name.localeCompare(b.name, "tr"));
  for (const [i, d] of sorted.entries()) {
    await prisma.destination.create({
      data: {
        name: d.name,
        sortOrder: i,
        prices: vito ? { create: { vehicleId: vito.id, price: d.price } } : undefined,
      },
    });
  }
  console.log(`Seeded ${sorted.length} destinations${vito ? " with Mercedes Vito prices" : " (no Vito found, so no prices)"}.`);
}

async function main() {
  await seedVehicles();
  await seedRoutes();
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

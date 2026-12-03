import { PrismaClient } from "@prisma/client";
import { DEFAULT_VEHICLES } from "../src/lib/pricing-defaults";

const prisma = new PrismaClient();

async function main() {
  const count = await prisma.vehicle.count();
  if (count > 0) {
    console.log(`Seed skipped: ${count} vehicle(s) already in the database.`);
    return;
  }
  await prisma.vehicle.createMany({ data: DEFAULT_VEHICLES });
  console.log(`Seeded ${DEFAULT_VEHICLES.length} vehicles.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

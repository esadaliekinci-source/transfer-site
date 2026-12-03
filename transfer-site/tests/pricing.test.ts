import test from "node:test";
import assert from "node:assert/strict";
import { calculatePrice, evaluateVehicles, type PricedVehicle } from "../src/lib/pricing.ts";

const megane = { basePrice: 500, pricePerKm: 30, minimumPrice: 1500 };
const vito = { basePrice: 700, pricePerKm: 40, minimumPrice: 1500 };
const sprinter = { basePrice: 1000, pricePerKm: 50, minimumPrice: 1500 };

test("price = base + km * perKm", () => {
  assert.equal(calculatePrice(megane, 95, 1), 3350);
  assert.equal(calculatePrice(vito, 95, 1), 4500);
  assert.equal(calculatePrice(sprinter, 95, 1), 5750);
});

test("minimum price applies to short trips", () => {
  assert.equal(calculatePrice(megane, 20, 1), 1500); // 500 + 600 = 1100 < 1500
  assert.equal(calculatePrice(sprinter, 5, 10), 1500);
});

test("rounding goes up to the next step and ignores float noise", () => {
  assert.equal(calculatePrice(megane, 95.3, 10), 3360); // 3359 -> 3360
  assert.equal(calculatePrice(megane, 95.3, 1), 3359);
  // 1.1 * 100 = 110.00000000000001 in floating point; it must still round to 110, not 120
  assert.equal(calculatePrice({ basePrice: 0, pricePerKm: 1.1, minimumPrice: 0 }, 100, 10), 110);
  assert.equal(calculatePrice({ basePrice: 0, pricePerKm: 0.1, minimumPrice: 0 }, 3, 10), 10);
});

test("capacity filter disables vehicles that are too small", () => {
  const vehicles: PricedVehicle[] = [
    { id: "a", name: "A", capacity: 5, luggageCapacity: 5, image: "/a.svg", ...megane },
    { id: "b", name: "B", capacity: 7, luggageCapacity: 7, image: "/b.svg", ...vito },
    { id: "c", name: "C", capacity: 13, luggageCapacity: 13, image: "/c.svg", ...sprinter },
  ];
  const six = evaluateVehicles(vehicles, 95, 6, 1);
  assert.deepEqual(
    six.map((v) => v.available),
    [false, true, true],
  );
  const fourteen = evaluateVehicles(vehicles, 95, 14, 1);
  assert.ok(fourteen.every((v) => !v.available));
  assert.equal(six[1].price, 4500);
});

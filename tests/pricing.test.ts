import test from "node:test";
import assert from "node:assert/strict";
import { evaluateVehicles, routeLabels } from "../src/lib/pricing.ts";
import { POPULAR_DESTINATIONS, VITO_PRICE_LIST } from "../src/lib/routes-data.ts";

const vehicles = [
  { id: "m", name: "Renault Megane", capacity: 5, luggageCapacity: 5, image: "/m.jpg" },
  { id: "v", name: "Mercedes Vito", capacity: 7, luggageCapacity: 7, image: "/v.jpg" },
  { id: "s", name: "Mercedes Sprinter", capacity: 13, luggageCapacity: 13, image: "/s.jpg" },
];

test("price is a plain lookup; vehicles without a price get null", () => {
  const out = evaluateVehicles(vehicles, new Map([["v", 4000]]), 2);
  assert.deepEqual(out.map((v) => v.price), [null, 4000, null]);
});

test("availability follows passenger capacity", () => {
  const out = evaluateVehicles(vehicles, new Map([["v", 4000]]), 6);
  assert.deepEqual(out.map((v) => v.available), [false, true, true]);
  assert.deepEqual(evaluateVehicles(vehicles, new Map(), 14).map((v) => v.available), [false, false, false]);
});

test("route labels follow the direction", () => {
  assert.deepEqual(routeLabels("from_airport", "Çeşme"), { from: "İzmir Adnan Menderes Havalimanı", to: "Çeşme" });
  assert.deepEqual(routeLabels("to_airport", "Çeşme"), { from: "Çeşme", to: "İzmir Adnan Menderes Havalimanı" });
});

test("client price list is complete and consistent", () => {
  assert.equal(VITO_PRICE_LIST.length, 48);
  const names = VITO_PRICE_LIST.map((d) => d.name);
  assert.equal(new Set(names).size, names.length, "duplicate destination");
  for (const d of VITO_PRICE_LIST) {
    assert.ok(Number.isInteger(d.price) && d.price >= 1000, `bad price for ${d.name}`);
  }
  for (const n of POPULAR_DESTINATIONS) assert.ok(names.includes(n), `popular destination missing: ${n}`);
  const price = (n: string) => VITO_PRICE_LIST.find((d) => d.name === n)?.price;
  assert.equal(price("Konak"), 1750);
  assert.equal(price("Bodrum"), 10000);
  assert.equal(price("Fethiye"), 14000);
  assert.equal(price("Burhaniye"), 8750);
});

import { describe, expect, it } from "vitest";
import { computeTotals, type CartLine } from "./pricing";

const line = (unitPrice: number, quantity: number): CartLine => ({ key: "k", productId: "p", name: "n", image: "", sizeId: "s", sizeName: "s", addOns: [], unitPrice, quantity });

describe("computeTotals", () => {
  it("charges no tax", () => {
    expect(computeTotals([line(1000, 2)], 0, { settings: { mode: "fixed", fee: 200, freeOver: 0 } })).toMatchObject({ subtotal: 2000, tax: 0, deliveryFee: 200, total: 2200 });
  });
  it("free delivery mode never charges delivery", () => {
    expect(computeTotals([line(500, 1)], 0, { settings: { mode: "free", fee: 200, freeOver: 0 } })).toMatchObject({ deliveryFee: 0, total: 500 });
  });
  it("threshold mode charges below the amount and is free at or above it", () => {
    const settings = { mode: "threshold" as const, fee: 120, freeOver: 2500 };
    expect(computeTotals([line(2499, 1)], 0, { settings }).deliveryFee).toBe(120);
    expect(computeTotals([line(2500, 1)], 0, { settings }).deliveryFee).toBe(0);
  });
});

describe("physical orders", () => {
  it("never charge delivery", () => {
    expect(computeTotals([line(1000, 1)], 0, { delivery: false })).toMatchObject({ deliveryFee: 0, total: 1000 });
  });
});

import { describe, expect, it } from "vitest";
import { billTotals, changeDue } from "./billing";

describe("billTotals", () => {
  it("applies the discount with no tax", () => {
    expect(billTotals({ subtotal: 2000, delivery_fee: 150 }, 500)).toEqual({ discount: 500, tax: 0, total: 1650 });
  });
  it("never discounts more than the subtotal", () => {
    expect(billTotals({ subtotal: 1000, delivery_fee: 0 }, 5000)).toEqual({ discount: 1000, tax: 0, total: 0 });
  });
});

describe("changeDue", () => {
  it("returns change when enough is received", () => expect(changeDue(1890, 2000)).toBe(110));
  it("returns null when short", () => expect(changeDue(1890, 1500)).toBeNull());
});

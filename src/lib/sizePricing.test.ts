import { describe, expect, it } from "vitest";
import { fromPrice, sizePrice } from "@/data/menu";
describe("size pricing", () => {
  it("uses base price when no sizes", () => { expect(fromPrice({ basePrice: 450, sizes: [] })).toBe(450); expect(sizePrice({ basePrice: 450, sizes: [] }, "")).toBe(450); });
  it("uses the only size price", () => { expect(fromPrice({ basePrice: 0, sizes: [{ id: "a", name: "A", price: 700 }] })).toBe(700); });
  it("uses the smaller size price with 2 sizes", () => { expect(fromPrice({ basePrice: 0, sizes: [{ id: "l", name: "L", price: 900 }, { id: "s", name: "S", price: 600 }] })).toBe(600); });
});

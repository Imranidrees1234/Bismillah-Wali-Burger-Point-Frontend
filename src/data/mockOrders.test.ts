import { describe, expect, it } from "vitest";
import { generateMockOrders } from "./mockOrders";
import { products } from "./menu";

describe("management mock history", () => {
  it("loads history containing no-size products at their base price", () => {
    const orders = generateMockOrders(new Date("2026-11-09T12:00:00Z"));
    expect(orders).toHaveLength(260);
    const noSizeProduct = products.find((p) => p.sizes.length === 0);
    expect(noSizeProduct).toBeDefined();
    const lines = orders.flatMap((o) => o.items).filter((i) => i.productId === noSizeProduct?.id);
    expect(lines.length).toBeGreaterThan(0);
    for (const line of lines) expect(line.unitPrice).toBe(noSizeProduct?.basePrice);
    expect(orders.every((o) => Number.isFinite(o.total))).toBe(true);
  });
});
import { describe, expect, it } from "vitest";
import { filterOrders, defaultFilters, nextStatuses } from "./orderFilters";
import type { Order } from "@/types/order";

const now = new Date("2026-11-05T12:00:00");
const o = (p: Partial<Order>): Order => ({ id: "x", order_number: "BB-1", order_source: "online", status: "pending_billing", customer: { name: "Ali", phone: "0300" }, items: [], subtotal: 0, discount: 0, tax: 0, delivery_fee: 0, total: 0, payment: { method: "Cash", status: "unpaid" }, created_at: now.toISOString(), ...p });

describe("filterOrders", () => {
  it("filters by source", () => {
    const list = [o({ id: "a" }), o({ id: "b", order_source: "physical" })];
    expect(filterOrders(list, { ...defaultFilters, source: "physical" }, now).map((x) => x.id)).toEqual(["b"]);
  });
  it("today excludes yesterday", () => {
    const list = [o({ id: "a", created_at: "2026-11-04T20:00:00" })];
    expect(filterOrders(list, defaultFilters, now)).toHaveLength(0);
  });
});

describe("nextStatuses", () => {
  it("completed and cancelled orders are final", () => {
    expect(nextStatuses("completed")).toEqual([]);
    expect(nextStatuses("cancelled")).toEqual([]);
  });
  it("pending billing can only go to billed or cancelled", () => {
    expect(nextStatuses("pending_billing")).toEqual(["billed", "cancelled"]);
  });
});

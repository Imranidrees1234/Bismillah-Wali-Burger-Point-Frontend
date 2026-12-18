// import { describe, expect, it } from "vitest";
// import { filterOrders, defaultFilters, nextStatuses } from "./orderFilters";
// import type { Order } from "@/types/order";

// const now = new Date("2026-11-05T12:00:00");
// const o = (p: Partial<Order>): Order => ({ id: "x", order_number: "BB-1", order_source: "online", status: "pending_billing", customer: { name: "Ali", phone: "0300" }, items: [], subtotal: 0, discount: 0, tax: 0, delivery_fee: 0, total: 0, payment: { method: "Cash", status: "unpaid" }, created_at: now.toISOString(), ...p });

// describe("filterOrders", () => {
//   it("filters by source", () => {
//     const list = [o({ id: "a" }), o({ id: "b", order_source: "physical" })];
//     expect(filterOrders(list, { ...defaultFilters, source: "physical" }, now).map((x) => x.id)).toEqual(["b"]);
//   });
//   it("today excludes yesterday", () => {
//     const list = [o({ id: "a", created_at: "2026-11-04T20:00:00" })];
//     expect(filterOrders(list, defaultFilters, now)).toHaveLength(0);
//   });
// });

// describe("nextStatuses", () => {
//   it("completed and cancelled orders are final", () => {
//     expect(nextStatuses("completed")).toEqual([]);
//     expect(nextStatuses("cancelled")).toEqual([]);
//   });
//   it("pending billing can only go to billed or cancelled", () => {
//     expect(nextStatuses("pending_billing")).toEqual(["billed", "cancelled"]);
//   });
// });
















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

describe("filterOrders custom date + time range", () => {
  const list = [
    o({ id: "morning", created_at: "2026-11-05T09:15:00" }),
    o({ id: "noon", created_at: "2026-11-05T12:30:30" }),
    o({ id: "night", created_at: "2026-11-05T22:00:00" }),
  ];
  const run = (from?: string, to?: string) => filterOrders(list, { ...defaultFilters, range: "custom", ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) }, now).map((x) => x.id);
  it("filters by time inside one day", () => {
    expect(run("2026-11-05T10:00", "2026-11-05T13:00")).toEqual(["noon"]);
  });
  it("end minute is inclusive", () => {
    expect(run("2026-11-05T12:30", "2026-11-05T12:30")).toEqual(["noon"]);
  });
  it("open ended sides and empty range", () => {
    expect(run("2026-11-05T12:00")).toEqual(["noon", "night"]);
    expect(run(undefined, "2026-11-05T10:00")).toEqual(["morning"]);
    expect(run()).toHaveLength(3);
  });
  it("reversed range returns nothing", () => {
    expect(run("2026-11-05T13:00", "2026-11-05T10:00")).toEqual([]);
  });
});

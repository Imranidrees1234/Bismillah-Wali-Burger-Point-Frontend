// import { describe, expect, it } from "vitest";
// import { dashboardStats, staffPerformance } from "./analytics";
// import type { Order } from "@/types/order";
// import { team } from "@/data/team";

// const now = new Date("2026-11-05T15:00:00");
// const o = (p: Partial<Order>): Order => ({
//   id: Math.random().toString(), order_number: "x", order_source: "online", status: "completed",
//   customer: { name: "a", phone: "1" }, items: [], subtotal: 0, discount: 0, tax: 0, delivery_fee: 0, total: 1000,
//   payment: { method: "Cash", status: "paid" }, created_at: now.toISOString(), ...p,
// });

// describe("dashboardStats", () => {
//   const orders = [
//     o({}),
//     o({ order_source: "physical", status: "cancelled", total: 500 }),
//     o({ status: "pending_billing", created_at: "2026-11-01T12:00:00" }),
//   ];
//   const s = dashboardStats(orders, now);
//   it("counts online and physical orders together", () => {
//     expect([s.total, s.online, s.physical]).toEqual([3, 2, 1]);
//   });
//   it("excludes cancelled orders from revenue", () => {
//     expect(s.todayRevenue).toBe(1000);
//     expect(s.monthRevenue).toBe(2000);
//   });
// });

// describe("staffPerformance", () => {
//   it("excludes the admin and ranks by revenue", () => {
//     const rows = staffPerformance([o({ order_source: "physical", created_by: "u-s2", total: 3000 })], team);
//     expect(rows.some((r) => r.role === "admin")).toBe(false);
//     expect(rows[0]?.id).toBe("u-s2");
//   });
// });

















import { describe, expect, it } from "vitest";
import { dashboardStats, staffPerformance } from "./analytics";
import type { Order } from "@/types/order";
import { team } from "@/data/team";

const now = new Date("2026-11-05T15:00:00");
const o = (p: Partial<Order>): Order => ({
  id: Math.random().toString(), order_number: "x", order_source: "online", status: "completed",
  customer: { name: "a", phone: "1" }, items: [], subtotal: 0, discount: 0, tax: 0, delivery_fee: 0, total: 1000,
  payment: { method: "Cash", status: "paid" }, created_at: now.toISOString(), ...p,
});

describe("dashboardStats", () => {
  const orders = [
    o({}),
    o({ order_source: "physical", status: "cancelled", total: 500 }),
    o({ status: "pending_billing", created_at: "2026-11-01T12:00:00" }),
  ];
  const s = dashboardStats(orders, now);
  it("counts online and physical orders together", () => {
    expect([s.total, s.online, s.physical]).toEqual([3, 2, 1]);
  });
  it("excludes cancelled orders from revenue", () => {
    expect(s.todayRevenue).toBe(1000);
    expect(s.monthRevenue).toBe(2000);
  });
});

describe("staffPerformance", () => {
  it("excludes the admin and ranks by revenue", () => {
    const rows = staffPerformance([o({ order_source: "physical", created_by: "u-s2", total: 3000 })], team);
    expect(rows.some((r) => r.role === "admin")).toBe(false);
    expect(rows[0]?.id).toBe("u-s2");
  });
});

import { filterByRange, salesOverRange } from "./analytics";
describe("custom range analytics", () => {
  const list = [
    o({ id: "a", created_at: "2026-11-05T09:10:00", total: 100 }),
    o({ id: "b", created_at: "2026-11-05T09:50:00", total: 200, order_source: "physical" }),
    o({ id: "c", created_at: "2026-11-05T11:00:00", total: 300, status: "cancelled" }),
  ];
  it("filterByRange respects time", () => {
    expect(filterByRange(list, "2026-11-05T09:30", "2026-11-05T12:00").map((x) => x.id)).toEqual(["b", "c"]);
  });
  it("salesOverRange groups hourly for short ranges and skips cancelled", () => {
    const rows = salesOverRange(list, "2026-11-05T09:00", "2026-11-05T11:30", now);
    expect(rows).toHaveLength(3);
    expect([rows[0]?.online, rows[0]?.physical]).toEqual([100, 200]);
    expect([rows[2]?.online, rows[2]?.physical]).toEqual([0, 0]);
  });
  it("groups daily for long ranges", () => {
    expect(salesOverRange(list, "2026-11-01T00:00", "2026-11-05T23:59", now)).toHaveLength(5);
  });
});

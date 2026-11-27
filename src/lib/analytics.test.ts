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

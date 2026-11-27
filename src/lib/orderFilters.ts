import type { Order, OrderSource, OrderStatus } from "@/types/order";
import type { PaymentMethod } from "@/data/menu";

export interface OrderFilters {
  source: OrderSource | "all";
  status: OrderStatus | "all";
  payment: PaymentMethod | "all";
  range: "today" | "7d" | "30d" | "all";
  q: string;
}
export const defaultFilters: OrderFilters = { source: "all", status: "all", payment: "all", range: "today", q: "" };

export function filterOrders(orders: Order[], f: OrderFilters, now = new Date()): Order[] {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  if (f.range === "7d") start.setDate(start.getDate() - 6);
  if (f.range === "30d") start.setDate(start.getDate() - 29);
  const q = f.q.trim().toLowerCase();
  return orders.filter((o) =>
    (f.source === "all" || o.order_source === f.source) &&
    (f.status === "all" || o.status === f.status) &&
    (f.payment === "all" || o.payment.method === f.payment) &&
    (f.range === "all" || new Date(o.created_at) >= start) &&
    (!q || o.order_number.toLowerCase().includes(q) || o.customer.name.toLowerCase().includes(q) || o.customer.phone.includes(q)),
  );
}

/** Allowed next statuses: Pending Billing → Billed → Completed; cancel before completion. */
export function nextStatuses(s: OrderStatus): OrderStatus[] {
  if (s === "pending_billing") return ["billed", "cancelled"];
  if (s === "billed") return ["completed", "cancelled"];
  return [];
}

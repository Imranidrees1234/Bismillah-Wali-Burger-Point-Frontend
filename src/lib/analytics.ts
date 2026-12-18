// import type { Order } from "@/types/order";
// import type { TeamMember } from "@/data/team";

// const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
// const isRevenue = (o: Order) => o.status !== "cancelled";

// export function dashboardStats(orders: Order[], now = new Date()) {
//   const today = dayKey(now);
//   const todays = orders.filter((o) => dayKey(new Date(o.created_at)) === today);
//   const month = orders.filter((o) => {
//     const d = new Date(o.created_at);
//     return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
//   });
//   const sum = (list: Order[]) => list.filter(isRevenue).reduce((s, o) => s + o.total, 0);
//   return {
//     total: orders.length,
//     today: todays.length,
//     online: orders.filter((o) => o.order_source === "online").length,
//     physical: orders.filter((o) => o.order_source === "physical").length,
//     pending: orders.filter((o) => o.status === "pending_billing" || o.status === "billed").length,
//     completed: orders.filter((o) => o.status === "completed").length,
//     cancelled: orders.filter((o) => o.status === "cancelled").length,
//     todayRevenue: sum(todays),
//     monthRevenue: sum(month),
//   };
// }

// export function dailySales(orders: Order[], days: number, now = new Date()) {
//   const out: { date: string; online: number; physical: number }[] = [];
//   for (let i = days - 1; i >= 0; i--) {
//     const d = new Date(now);
//     d.setDate(d.getDate() - i);
//     const k = dayKey(d);
//     const list = orders.filter((o) => isRevenue(o) && dayKey(new Date(o.created_at)) === k);
//     out.push({
//       date: d.toLocaleDateString("en-PK", { day: "numeric", month: "short" }),
//       online: list.filter((o) => o.order_source === "online").reduce((s, o) => s + o.total, 0),
//       physical: list.filter((o) => o.order_source === "physical").reduce((s, o) => s + o.total, 0),
//     });
//   }
//   return out;
// }

// export function topProducts(orders: Order[], limit = 5) {
//   const map = new Map<string, { name: string; qty: number; revenue: number }>();
//   for (const o of orders.filter(isRevenue))
//     for (const l of o.items) {
//       const e = map.get(l.productId) ?? { name: l.name, qty: 0, revenue: 0 };
//       e.qty += l.quantity;
//       e.revenue += l.unitPrice * l.quantity;
//       map.set(l.productId, e);
//     }
//   return [...map.values()].sort((a, b) => b.qty - a.qty).slice(0, limit);
// }

// export function staffPerformance(orders: Order[], members: TeamMember[]) {
//   return members
//     .filter((m) => m.role !== "admin")
//     .map((m) => {
//       const mine = orders.filter((o) => o.created_by === m.id && isRevenue(o));
//       return { id: m.id, name: m.name, role: m.role, orders: mine.length, revenue: mine.reduce((s, o) => s + o.total, 0) };
//     })
//     .sort((a, b) => b.revenue - a.revenue);
// }

// export function paymentBreakdown(orders: Order[]) {
//   const map = new Map<string, number>();
//   for (const o of orders.filter(isRevenue)) map.set(o.payment.method, (map.get(o.payment.method) ?? 0) + o.total);
//   return [...map.entries()].map(([method, total]) => ({ method, total }));
// }














import type { Order } from "@/types/order";
import type { TeamMember } from "@/data/team";
import { isWithinRange, parseLocalDateTime } from "@/lib/dateRange";

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
const isRevenue = (o: Order) => o.status !== "cancelled";

export function dashboardStats(orders: Order[], now = new Date()) {
  const today = dayKey(now);
  const todays = orders.filter((o) => dayKey(new Date(o.created_at)) === today);
  const month = orders.filter((o) => {
    const d = new Date(o.created_at);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  });
  const sum = (list: Order[]) => list.filter(isRevenue).reduce((s, o) => s + o.total, 0);
  return {
    total: orders.length,
    today: todays.length,
    online: orders.filter((o) => o.order_source === "online").length,
    physical: orders.filter((o) => o.order_source === "physical").length,
    pending: orders.filter((o) => o.status === "pending_billing" || o.status === "billed").length,
    completed: orders.filter((o) => o.status === "completed").length,
    cancelled: orders.filter((o) => o.status === "cancelled").length,
    todayRevenue: sum(todays),
    monthRevenue: sum(month),
  };
}

export function dailySales(orders: Order[], days: number, now = new Date()) {
  const out: { date: string; online: number; physical: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const k = dayKey(d);
    const list = orders.filter((o) => isRevenue(o) && dayKey(new Date(o.created_at)) === k);
    out.push({
      date: d.toLocaleDateString("en-PK", { day: "numeric", month: "short" }),
      online: list.filter((o) => o.order_source === "online").reduce((s, o) => s + o.total, 0),
      physical: list.filter((o) => o.order_source === "physical").reduce((s, o) => s + o.total, 0),
    });
  }
  return out;
}

export function topProducts(orders: Order[], limit = 5) {
  const map = new Map<string, { name: string; qty: number; revenue: number }>();
  for (const o of orders.filter(isRevenue))
    for (const l of o.items) {
      const e = map.get(l.productId) ?? { name: l.name, qty: 0, revenue: 0 };
      e.qty += l.quantity;
      e.revenue += l.unitPrice * l.quantity;
      map.set(l.productId, e);
    }
  return [...map.values()].sort((a, b) => b.qty - a.qty).slice(0, limit);
}

export function staffPerformance(orders: Order[], members: TeamMember[]) {
  return members
    .filter((m) => m.role !== "admin")
    .map((m) => {
      const mine = orders.filter((o) => o.created_by === m.id && isRevenue(o));
      return { id: m.id, name: m.name, role: m.role, orders: mine.length, revenue: mine.reduce((s, o) => s + o.total, 0) };
    })
    .sort((a, b) => b.revenue - a.revenue);
}

export function paymentBreakdown(orders: Order[]) {
  const map = new Map<string, number>();
  for (const o of orders.filter(isRevenue)) map.set(o.payment.method, (map.get(o.payment.method) ?? 0) + o.total);
  return [...map.entries()].map(([method, total]) => ({ method, total }));
}

/** Orders whose created_at falls inside the custom date+time range (empty ends are open). */
export function filterByRange(orders: Order[], from?: string, to?: string) {
  return orders.filter((o) => isWithinRange(o.created_at, from, to));
}

/**
 * Sales by source over a custom range. Ranges up to 48 hours are grouped per hour,
 * longer ones per day (max 366 days shown).
 */
export function salesOverRange(orders: Order[], from?: string, to?: string, now = new Date()) {
  const times = orders.map((o) => new Date(o.created_at).getTime()).filter((t) => !Number.isNaN(t));
  let start = parseLocalDateTime(from) ?? new Date(times.length ? Math.min(...times) : now.getTime());
  const end = parseLocalDateTime(to) ?? now;
  if (end.getTime() < start.getTime()) return [];
  const hourly = end.getTime() - start.getTime() <= 48 * 3600_000;
  if (!hourly && end.getTime() - start.getTime() > 366 * 86400_000) { start = new Date(end); start.setDate(start.getDate() - 365); }
  const floor = (d: Date) => { const x = new Date(d); if (hourly) x.setMinutes(0, 0, 0); else x.setHours(0, 0, 0, 0); return x; };
  const key = (d: Date) => (hourly ? `${dayKey(d)}-${d.getHours()}` : dayKey(d));
  const buckets = new Map<string, { online: number; physical: number }>();
  for (const o of orders) {
    if (!isRevenue(o) || !isWithinRange(o.created_at, from, to)) continue;
    const k = key(new Date(o.created_at));
    const b = buckets.get(k) ?? { online: 0, physical: 0 };
    b[o.order_source] += o.total;
    buckets.set(k, b);
  }
  const out: { date: string; online: number; physical: number }[] = [];
  for (let d = floor(start); d.getTime() <= end.getTime(); hourly ? d.setTime(d.getTime() + 3600_000) : d.setDate(d.getDate() + 1)) {
    const b = buckets.get(key(d)) ?? { online: 0, physical: 0 };
    out.push({
      date: hourly
        ? d.toLocaleString("en-PK", { day: "numeric", month: "short", hour: "numeric" })
        : d.toLocaleDateString("en-PK", { day: "numeric", month: "short" }),
      ...b,
    });
  }
  return out;
}

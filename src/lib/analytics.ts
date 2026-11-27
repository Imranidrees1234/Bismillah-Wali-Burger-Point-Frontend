import type { Order } from "@/types/order";
import type { TeamMember } from "@/data/team";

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

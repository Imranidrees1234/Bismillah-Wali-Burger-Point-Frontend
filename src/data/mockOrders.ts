import { products, paymentMethods } from "@/data/menu";
import { team } from "@/data/team";
import type { Order, OrderStatus } from "@/types/order";
import { deliveryFeeFor, type CartLine } from "@/lib/pricing";

// Deterministic generator so the dashboard shows the same realistic history on every load.
function rng(seed: number) {
  return () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
}

const names = ["Ali Raza", "Hina Shah", "Zain Ul Abideen", "Fatima Noor", "Hamza Iqbal", "Mehwish Ali", "Saad Qureshi", "Areeba Tariq", "Walk-in Customer", "Omer Farooq"];
const staff = team.filter((t) => t.role !== "admin");

export function generateMockOrders(now = new Date(), count = 260): Order[] {
  const r = rng(42);
  const pick = <T,>(a: readonly T[]) => a[Math.floor(r() * a.length)] as T;
  const orders: Order[] = [];
  for (let i = 0; i < count; i++) {
    const daysAgo = Math.floor(Math.pow(r(), 1.4) * 60);
    const d = new Date(now);
    d.setDate(d.getDate() - daysAgo);
    d.setHours(11 + Math.floor(r() * 14), Math.floor(r() * 60), 0, 0);
    if (d > now) d.setTime(now.getTime() - Math.floor(r() * 3600_000));

    const source = r() < 0.55 ? "online" : "physical";
    const items: CartLine[] = Array.from({ length: 1 + Math.floor(r() * 3) }, (_, j) => {
      const p = pick(products.filter((x) => x.available));
      const size = p.sizes.length ? pick(p.sizes) : undefined;
      const qty = 1 + Math.floor(r() * 2);
      return { key: `${i}-${j}`, productId: p.id, name: p.name, image: p.image, sizeId: size?.id ?? "default", sizeName: size?.name ?? "Regular", addOns: [], unitPrice: size?.price ?? p.basePrice, quantity: qty };
    });
    const subtotal = items.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
    const discount = r() < 0.15 ? Math.round(subtotal * 0.1) : 0;
    const tax = 0;
    const delivery_fee = source === "online" ? deliveryFeeFor(subtotal) : 0;

    let status: OrderStatus = "completed";
    const roll = r();
    if (daysAgo === 0) status = roll < 0.3 ? "pending_billing" : roll < 0.5 ? "billed" : roll < 0.93 ? "completed" : "cancelled";
    else if (roll < 0.06) status = "cancelled";

    const method = source === "online" && r() < 0.5 ? "Cash" : pick(paymentMethods);
    orders.push({
      id: `mock-${i}`,
      order_number: `BB-${String(500 + count - i)}`,
      order_source: source,
      status,
      customer: { name: source === "physical" && r() < 0.5 ? "Walk-in Customer" : pick(names), phone: `03${Math.floor(r() * 9)}${String(Math.floor(r() * 1e8)).padStart(8, "0")}`, address: source === "online" ? "Gulberg, Lahore" : undefined },
      items, subtotal, discount, tax, delivery_fee, total: subtotal - discount + tax + delivery_fee,
      payment: { method, status: status === "completed" ? "paid" : "unpaid" },
      created_by: source === "physical" ? pick(staff).id : undefined,
      created_at: d.toISOString(),
    });
  }
  return orders.sort((a, b) => b.created_at.localeCompare(a.created_at));
}

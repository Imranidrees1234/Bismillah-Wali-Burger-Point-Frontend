import type { Order } from "@/types/order";

/** Recompute an order's totals with a bill-time discount. No tax is charged. */
export function billTotals(order: Pick<Order, "subtotal" | "delivery_fee">, discount: number) {
  const d = Math.min(Math.max(0, Math.round(discount || 0)), order.subtotal);
  return { discount: d, tax: 0, total: order.subtotal - d + order.delivery_fee };
}

/** Change to return; null when the amount received is not enough. */
export function changeDue(total: number, received: number): number | null {
  return received >= total ? received - total : null;
}

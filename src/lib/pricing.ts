import { defaultDelivery, type DeliverySettings } from "@/data/menu";

export const formatPKR = (n: number) => `Rs. ${Math.round(n).toLocaleString("en-PK")}`;

export interface CartLine {
  key: string;
  productId: string;
  name: string;
  image: string;
  sizeId: string;
  sizeName: string;
  addOns: { id: string; name: string; price: number }[];
  unitPrice: number;
  quantity: number;
  instructions?: string | undefined;
}

// itemPrice is the chosen size's full price (or base price when there are no sizes).
export function unitPrice(itemPrice: number, addOns: { price: number }[]) {
  return itemPrice + addOns.reduce((s, a) => s + a.price, 0);
}

/** Delivery charge for an online order, following the admin's delivery settings. */
export function deliveryFeeFor(subtotal: number, settings: DeliverySettings = defaultDelivery) {
  if (subtotal <= 0 || settings.mode === "free") return 0;
  if (settings.mode === "threshold" && subtotal >= settings.freeOver) return 0;
  return Math.max(0, Math.round(settings.fee));
}

/** Order totals. No tax is charged. */
export function computeTotals(lines: CartLine[], discount = 0, opts: { delivery?: boolean; settings?: DeliverySettings } = {}) {
  const delivery = opts.delivery ?? true;
  const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
  const tax = 0;
  const deliveryFee = delivery ? deliveryFeeFor(subtotal, opts.settings) : 0;
  return { subtotal, discount, tax, deliveryFee, total: subtotal - discount + deliveryFee };
}

export function deliveryLabel(settings: DeliverySettings, format: (n: number) => string = formatPKR) {
  if (settings.mode === "free") return "Free delivery";
  if (settings.mode === "threshold") return `Free delivery over ${format(settings.freeOver)}`;
  return `Delivery ${format(settings.fee)}`;
}

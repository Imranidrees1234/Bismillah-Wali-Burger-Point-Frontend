// import type { CartLine } from "@/lib/pricing";
// import type { PaymentMethod } from "@/data/menu";

// // Unified order shape shared by online (website) and physical (shop) orders.
// export type OrderSource = "online" | "physical";
// export type OrderStatus = "pending_billing" | "billed" | "completed" | "cancelled";

// export interface Order {
//   id: string;
//   order_number: string;
//   order_source: OrderSource;
//   status: OrderStatus;
//   customer: { name: string; phone: string; address?: string | undefined; notes?: string | undefined };
//   items: CartLine[];
//   subtotal: number;
//   discount: number;
//   tax: number;
//   delivery_fee: number;
//   total: number;
//   payment: { method: PaymentMethod; status: "unpaid" | "paid"; received?: number | undefined };
//   billed_by?: string | undefined;
//   billed_at?: string | undefined;
//   created_by?: string | undefined;
//   created_at: string;
// }
















import type { CartLine } from "@/lib/pricing";
import type { PaymentMethod } from "@/data/menu";
import type { GeoPoint } from "@/lib/location";

// Unified order shape shared by online (website) and physical (shop) orders.
export type OrderSource = "online" | "physical";
export type OrderStatus = "pending_billing" | "billed" | "completed" | "cancelled";

export interface Order {
  id: string;
  order_number: string;
  order_source: OrderSource;
  status: OrderStatus;
  customer: { name: string; phone: string; address?: string | undefined; location?: GeoPoint | undefined; notes?: string | undefined };
  items: CartLine[];
  subtotal: number;
  discount: number;
  tax: number;
  delivery_fee: number;
  total: number;
  payment: { method: PaymentMethod; status: "unpaid" | "paid"; received?: number | undefined };
  billed_by?: string | undefined;
  billed_at?: string | undefined;
  created_by?: string | undefined;
  created_at: string;
}

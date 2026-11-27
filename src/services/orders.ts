import { api } from "./api";
import type { Order } from "@/types/order";

type Patch = Partial<Pick<Order, "status" | "payment" | "discount" | "tax" | "total" | "billed_by" | "billed_at">>;

export type NewOrder = Omit<Order, "id" | "order_number" | "created_at" | "status">;

export const ordersService = {
  async create(input: NewOrder): Promise<Order> {
    return (
      await api.post<Order>("/orders", input, {
        headers: { "Idempotency-Key": crypto.randomUUID() },
      })
    ).data;
  },

  async get(id: string): Promise<Order | null> {
    return (await api.get<Order>(`/orders/${id}`)).data;
  },

  /** All orders (online + physical) for the management dashboard. */
  async list(): Promise<Order[]> {
    return (await api.get<Order[]>("/orders")).data;
  },

  /** Change status/payment of any order (online or physical). */
  async update(id: string, patch: Patch): Promise<void> {
    await api.patch(`/orders/${id}`, patch);
  },
};
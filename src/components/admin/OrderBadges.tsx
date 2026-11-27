import type { OrderSource, OrderStatus } from "@/types/order";
import { cn } from "@/lib/utils";

export const statusLabel: Record<OrderStatus, string> = {
  pending_billing: "Pending Billing", billed: "Billed", completed: "Completed", cancelled: "Cancelled",
};
const statusStyle: Record<OrderStatus, string> = {
  pending_billing: "bg-secondary/40 text-secondary-foreground",
  billed: "bg-accent text-accent-foreground",
  completed: "bg-success/15 text-success",
  cancelled: "bg-destructive/10 text-destructive",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold", statusStyle[status])}>{statusLabel[status]}</span>;
}

export function SourceBadge({ source }: { source: OrderSource }) {
  return (
    <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold uppercase", source === "online" ? "bg-primary text-primary-foreground" : "bg-ink text-ink-foreground")}>
      {source === "online" ? "Online" : "Physical"}
    </span>
  );
}

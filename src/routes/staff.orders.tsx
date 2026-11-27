import { createFileRoute } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useOrders } from "@/components/admin/useOrders";
import { StatusBadge } from "@/components/admin/OrderBadges";
import { useAppSelector } from "@/store";

export const Route = createFileRoute("/staff/orders")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "My Orders — BWB Staff" },
      { name: "description", content: "Orders you created in the shop." },
      { property: "og:title", content: "My Orders — BWB Staff" },
      { property: "og:description", content: "Staff order history." },
    ],
  }),
  component: MyOrders,
});

function MyOrders() {
  const userId = useAppSelector((s) => s.auth.user?.id);
  const { data, isLoading } = useOrders();
  // Staff only see the physical orders they created themselves.
  const mine = (data ?? []).filter((o) => o.order_source === "physical" && o.created_by === userId);
  const today = new Date().toDateString();
  const todays = mine.filter((o) => new Date(o.created_at).toDateString() === today);

  if (isLoading) return <div className="grid h-60 place-items-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  return (
    <div className="space-y-3 p-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-card p-4 shadow-card"><p className="text-xs text-muted-foreground">Today</p><p className="font-display text-3xl">{todays.length}</p></div>
        <div className="rounded-xl bg-card p-4 shadow-card"><p className="text-xs text-muted-foreground">Waiting for billing</p><p className="font-display text-3xl">{mine.filter((o) => o.status === "pending_billing").length}</p></div>
      </div>
      {mine.length === 0 && <p className="py-10 text-center text-muted-foreground">You haven't created any orders yet.</p>}
      {mine.map((o) => (
        <div key={o.id} className="rounded-xl bg-card p-4 shadow-card">
          <div className="flex items-center justify-between"><p className="font-bold">{o.order_number}</p><StatusBadge status={o.status} /></div>
          <p className="text-sm text-muted-foreground">{o.customer.name}{o.customer.notes ? ` · ${o.customer.notes}` : ""}</p>
          <p className="mt-1 text-sm">{o.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}</p>
          <p className="mt-1 text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short" })}</p>
        </div>
      ))}
    </div>
  );
}

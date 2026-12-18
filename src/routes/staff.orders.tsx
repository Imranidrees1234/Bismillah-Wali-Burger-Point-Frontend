// import { createFileRoute } from "@tanstack/react-router";
// import { useState } from "react";
// import { Loader2, Pencil } from "lucide-react";
// import { useOrders } from "@/components/admin/useOrders";
// import { StatusBadge } from "@/components/admin/OrderBadges";
// import { useAppSelector } from "@/store";
// import { formatPKR } from "@/lib/pricing";
// import { canEditOrder } from "@/lib/orderFilters";
// import { EditOrderSheet } from "@/components/admin/EditOrderSheet";
// import { Button } from "@/components/ui/button";
// import type { Order } from "@/types/order";

// export const Route = createFileRoute("/staff/orders")({
//   head: () => ({
//     meta: [
//       { property: "og:type", content: "website" },
//       { name: "twitter:card", content: "summary_large_image" },
//       { title: "My Orders — BWB Staff" },
//       { name: "description", content: "Orders you created in the shop." },
//       { property: "og:title", content: "My Orders — BWB Staff" },
//       { property: "og:description", content: "Staff order history." },
//     ],
//   }),
//   component: MyOrders,
// });

// function MyOrders() {
//   const authUser = useAppSelector((s) => s.auth.user);
//   const userId = authUser?.id;
//   const [editing, setEditing] = useState<Order | null>(null);
//   const { data, isLoading } = useOrders();
//   // Staff only see the physical orders they created themselves.
//   const mine = (data ?? []).filter((o) => o.order_source === "physical" && o.created_by === userId);
//   const today = new Date().toDateString();
//   const todays = mine.filter((o) => new Date(o.created_at).toDateString() === today);

//   if (isLoading) return <div className="grid h-60 place-items-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
//   return (
//     <div className="space-y-3 p-4">
//       <div className="grid grid-cols-2 gap-3">
//         <div className="rounded-xl bg-card p-4 shadow-card"><p className="text-xs text-muted-foreground">Today</p><p className="font-display text-3xl">{todays.length}</p></div>
//         <div className="rounded-xl bg-card p-4 shadow-card"><p className="text-xs text-muted-foreground">Waiting for billing</p><p className="font-display text-3xl">{mine.filter((o) => o.status === "pending_billing").length}</p></div>
//       </div>
//       {mine.length === 0 && <p className="py-10 text-center text-muted-foreground">You haven't created any orders yet.</p>}
//       {mine.map((o) => (
//         <div key={o.id} className="space-y-3 rounded-xl bg-card p-4 shadow-card">
//           <div className="flex items-center justify-between"><p className="font-bold">{o.order_number}</p><StatusBadge status={o.status} /></div>

//           <div className="text-sm">
//             <p className="font-semibold">{o.customer.name}</p>
//             {o.customer.phone && o.customer.phone !== "000" && <p>{o.customer.phone}</p>}
//             {o.customer.address && <p>{o.customer.address}</p>}
//             {o.customer.notes && <p className="text-muted-foreground">{o.customer.notes}</p>}
//             <p className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short" })}</p>
//           </div>

//           <div className="space-y-2 rounded-lg border p-3 text-sm">
//             {o.items.map((i) => (
//               <div key={i.key} className="space-y-0.5">
//                 <div className="flex justify-between gap-3 font-medium">
//                   <span>{i.quantity}× {i.name}</span>
//                   {/* <span className="shrink-0 whitespace-nowrap">{formatPKR(i.unitPrice * i.quantity)}</span> */}
//                 </div>
//                 {i.sizeName && (
//                   <div className="flex justify-between gap-3 pl-4 text-xs text-muted-foreground">
//                     <span>Size: {i.sizeName}</span>
//                     {/* size price only (add-ons are listed separately below) */}
//                     <span className="shrink-0 whitespace-nowrap">{formatPKR(Math.max(0, i.unitPrice - (i.addOns ?? []).reduce((n, a) => n + (a.price ?? 0), 0)))}</span>
//                   </div>
//                 )}
//                 {i.addOns?.map((a) => (
//                   <div key={a.id} className="flex justify-between gap-3 pl-4 text-xs text-muted-foreground">
//                     <span>+ {a.name}</span>
//                     <span className="shrink-0 whitespace-nowrap">{a.price > 0 ? `+${formatPKR(a.price)}` : formatPKR(0)}</span>
//                   </div>
//                 ))}
//                 {i.instructions && <p className="pl-4 text-xs italic text-muted-foreground">Note: {i.instructions}</p>}
//               </div>
//             ))}
//           </div>

//           <div className="space-y-1 text-sm">
//             <div className="flex justify-between"><span>Subtotal</span><span>{formatPKR(o.subtotal)}</span></div>
//             {o.discount > 0 && <div className="flex justify-between"><span>Discount</span><span>−{formatPKR(o.discount)}</span></div>}
//             {o.tax > 0 && <div className="flex justify-between"><span>Tax</span><span>{formatPKR(o.tax)}</span></div>}
//             {o.delivery_fee > 0 && <div className="flex justify-between"><span>Delivery</span><span>{formatPKR(o.delivery_fee)}</span></div>}
//             <div className="flex justify-between text-base font-bold"><span>Total</span><span>{formatPKR(o.total)}</span></div>
//             <p className="text-xs text-muted-foreground">Payment: {o.payment.method} · {o.payment.status === "paid" ? "Paid" : "Unpaid"}</p>
//           </div>

//           {authUser && canEditOrder(o, authUser) && (
//             <Button type="button" size="sm" variant="outline" onClick={() => setEditing(o)}><Pencil className="h-4 w-4" />Edit order</Button>
//           )}
//         </div>
//       ))}
//       <EditOrderSheet order={editing} onClose={() => setEditing(null)} />
//     </div>
//   );
// }
















import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Loader2, Pencil } from "lucide-react";
import { useOrders } from "@/components/admin/useOrders";
import { StatusBadge } from "@/components/admin/OrderBadges";
import { useAppSelector } from "@/store";
import { formatPKR } from "@/lib/pricing";
import { canEditOrder } from "@/lib/orderFilters";
import { EditOrderSheet } from "@/components/admin/EditOrderSheet";
import { Button } from "@/components/ui/button";
import type { Order } from "@/types/order";
import { LocationLink } from "@/components/admin/LocationLink";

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
  const authUser = useAppSelector((s) => s.auth.user);
  const userId = authUser?.id;
  const [editing, setEditing] = useState<Order | null>(null);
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
        <div key={o.id} className="space-y-3 rounded-xl bg-card p-4 shadow-card">
          <div className="flex items-center justify-between"><p className="font-bold">{o.order_number}</p><StatusBadge status={o.status} /></div>

          <div className="text-sm">
            <p className="font-semibold">{o.customer.name}</p>
            {o.customer.phone && o.customer.phone !== "000" && <p>{o.customer.phone}</p>}
            {o.customer.address && <p>{o.customer.address}</p>}
            <LocationLink location={o.customer.location} />
            {o.customer.notes && <p className="text-muted-foreground">{o.customer.notes}</p>}
            <p className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short" })}</p>
          </div>

          <div className="space-y-2 rounded-lg border p-3 text-sm">
            {o.items.map((i) => (
              <div key={i.key} className="space-y-0.5">
                <div className="flex justify-between gap-3 font-medium">
                  <span>{i.quantity}× {i.name}</span>
                  {/* <span className="shrink-0 whitespace-nowrap">{formatPKR(i.unitPrice * i.quantity)}</span> */}
                </div>
                {i.sizeName && (
                  <div className="flex justify-between gap-3 pl-4 text-xs text-muted-foreground">
                    <span>Size: {i.sizeName}</span>
                    {/* size price only (add-ons are listed separately below) */}
                    <span className="shrink-0 whitespace-nowrap">{formatPKR(Math.max(0, i.unitPrice - (i.addOns ?? []).reduce((n, a) => n + (a.price ?? 0), 0)))}</span>
                  </div>
                )}
                {i.addOns?.map((a) => (
                  <div key={a.id} className="flex justify-between gap-3 pl-4 text-xs text-muted-foreground">
                    <span>+ {a.name}</span>
                    <span className="shrink-0 whitespace-nowrap">{a.price > 0 ? `+${formatPKR(a.price)}` : formatPKR(0)}</span>
                  </div>
                ))}
                {i.instructions && <p className="pl-4 text-xs italic text-muted-foreground">Note: {i.instructions}</p>}
              </div>
            ))}
          </div>

          <div className="space-y-1 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatPKR(o.subtotal)}</span></div>
            {o.discount > 0 && <div className="flex justify-between"><span>Discount</span><span>−{formatPKR(o.discount)}</span></div>}
            {o.tax > 0 && <div className="flex justify-between"><span>Tax</span><span>{formatPKR(o.tax)}</span></div>}
            {o.delivery_fee > 0 && <div className="flex justify-between"><span>Delivery</span><span>{formatPKR(o.delivery_fee)}</span></div>}
            <div className="flex justify-between text-base font-bold"><span>Total</span><span>{formatPKR(o.total)}</span></div>
            <p className="text-xs text-muted-foreground">Payment: {o.payment.method} · {o.payment.status === "paid" ? "Paid" : "Unpaid"}</p>
          </div>

          {authUser && canEditOrder(o, authUser) && (
            <Button type="button" size="sm" variant="outline" onClick={() => setEditing(o)}><Pencil className="h-4 w-4" />Edit order</Button>
          )}
        </div>
      ))}
      <EditOrderSheet order={editing} onClose={() => setEditing(null)} />
    </div>
  );
}

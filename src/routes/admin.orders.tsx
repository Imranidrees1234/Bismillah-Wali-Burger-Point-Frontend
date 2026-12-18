// import { createFileRoute } from "@tanstack/react-router";
// import { useEffect, useState, type ReactNode } from "react";
// import { useMutation, useQueryClient } from "@tanstack/react-query";
// import { Loader2, Pencil, Printer, Search } from "lucide-react";
// import { toast } from "sonner";
// import { useOrders, usePermissions } from "@/components/admin/useOrders";
// import { StatusBadge, SourceBadge, statusLabel } from "@/components/admin/OrderBadges";
// import { ordersService } from "@/services/orders";
// import { useCatalog } from "@/services/products";
// import { paymentMethods } from "@/data/menu";
// import { useTeamMembers } from "@/services/staff";
// import { canEditOrder, defaultFilters, filterOrders, nextStatuses, type OrderFilters } from "@/lib/orderFilters";
// import { formatPKR } from "@/lib/pricing";
// import type { Order, OrderStatus } from "@/types/order";
// import { Input } from "@/components/ui/input";
// import { Button } from "@/components/ui/button";
// import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
// import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
// import { cn } from "@/lib/utils";
// import { ReceiptDialog } from "@/components/admin/Receipt";
// import { BillPanel } from "@/components/admin/BillPanel";
// import { EditOrderSheet } from "@/components/admin/EditOrderSheet";
// import { useAppSelector } from "@/store";
// import { getErrorMessage } from "@/lib/error";
// import { DateTimeRangeFilter } from "@/components/admin/DateTimeRangeFilter";
// import { LocationLink } from "@/components/admin/LocationLink";

// export const Route = createFileRoute("/admin/orders")({
//   validateSearch: (search: Record<string, unknown>): { orderId?: string } => typeof search["orderId"] === "string" ? { orderId: search["orderId"] } : {},
//   head: () => ({
//     meta: [
//       { property: "og:type", content: "website" },
//       { name: "twitter:card", content: "summary_large_image" },
//       { title: "Orders — BWB Management" },
//       { name: "description", content: "Manage online and in-shop orders in one place." },
//       { property: "og:title", content: "Orders — BWB Management" },
//       { property: "og:description", content: "Unified order management." },
//     ],
//   }),
//   component: OrdersPage,
// });

// const sel = "h-11 rounded-lg border bg-card px-3 text-sm";

// type Tab = "all" | OrderStatus;
// const tabs: { key: Tab; label: string; hint: string }[] = [
//   { key: "all", label: "All orders", hint: "Everything" },
//   { key: "pending_billing", label: "New", hint: "Bill not made yet" },
//   { key: "billed", label: "Payment due", hint: "Bill made, not paid" },
//   { key: "completed", label: "Paid", hint: "Finished orders" },
//   { key: "cancelled", label: "Cancelled", hint: "Cancelled orders" },
// ];
// const actionLabel: Record<OrderStatus, string | null> = { pending_billing: "Make bill", billed: "Take payment", completed: null, cancelled: null };
// const statusHelp: Record<OrderStatus, string> = {
//   pending_billing: "This order is new. Check the items below, then make the bill and take payment.",
//   billed: "The bill is made but payment is not received yet. Take the payment below.",
//   completed: "This order is paid. You can print the receipt again.",
//   cancelled: "This order was cancelled.",
// };

// function OrdersPage() {
//   const { orderId } = Route.useSearch();
//   const { data, isLoading } = useOrders();
//   const perms = usePermissions();
//   const [f, setF] = useState<OrderFilters>(defaultFilters);
//   const [openId, setOpenId] = useState<string | null>(orderId ?? null);
//   const [receiptId, setReceiptId] = useState<string | null>(null);
//   useEffect(() => { setOpenId(orderId ?? null); }, [orderId]);
//   const set = <K extends keyof OrderFilters>(k: K, v: OrderFilters[K]) => setF((p) => ({ ...p, [k]: v }));
//   const all = data ?? [];
//   const matching = filterOrders(all, { ...f, status: "all" });
//   const list = f.status === "all" ? matching : matching.filter((o) => o.status === f.status);
//   const open = all.find((o) => o.id === openId) ?? null;
//   const count = (t: Tab) => (t === "all" ? matching.length : matching.filter((o) => o.status === t).length);

//   return (
//     <div className="space-y-4">
//       <div><h1 className="text-4xl">Orders</h1><p className="text-sm text-muted-foreground">See every order, make the bill, take payment and print the receipt, all here. Tap an order to open it.</p></div>

//       <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
//         {tabs.map((t) => (
//           <button key={t.key} onClick={() => set("status", t.key)} className={cn("rounded-xl bg-card p-3 text-left shadow-card", f.status === t.key && "ring-2 ring-primary")}>
//             <p className="text-sm font-semibold">{t.label}</p>
//             <p className="font-display text-3xl">{count(t.key)}</p>
//             <p className="text-xs text-muted-foreground">{t.hint}</p>
//           </button>
//         ))}
//       </div>

//       <div className="flex flex-wrap gap-2">
//         <div className="relative min-w-52 flex-1"><Search className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" /><Input value={f.q} onChange={(e) => set("q", e.target.value)} placeholder="Search by order number, name or phone" className="h-11 pl-9" /></div>
//         <select aria-label="Date" className={sel} value={f.range} onChange={(e) => set("range", e.target.value as OrderFilters["range"])}><option value="today">Today</option><option value="7d">Last 7 days</option><option value="30d">Last 30 days</option><option value="all">All time</option><option value="custom">Custom date &amp; time</option></select>
//         <select aria-label="Source" className={sel} value={f.source} onChange={(e) => set("source", e.target.value as OrderFilters["source"])}><option value="all">Online + In-shop</option><option value="online">Online only</option><option value="physical">In-shop only</option></select>
//         <select aria-label="Payment" className={sel} value={f.payment} onChange={(e) => set("payment", e.target.value as OrderFilters["payment"])}><option value="all">All payment types</option>{paymentMethods.map((m) => <option key={m}>{m}</option>)}</select>
//       </div>
//       {f.range === "custom" && <DateTimeRangeFilter value={{ from: f.from ?? "", to: f.to ?? "" }} onChange={(r) => setF((p) => ({ ...p, from: r.from, to: r.to }))} />}

//       {isLoading ? <div className="grid h-40 place-items-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div> : (
//         <div className="overflow-hidden rounded-xl bg-card shadow-card">
//           {list.length === 0 && <p className="p-10 text-center text-muted-foreground">No orders found. Try another tab or date.</p>}
//           {list.slice(0, 200).map((o) => {
//             const action = perms.manageBilling ? actionLabel[o.status] : null;
//             return (
//               <div key={o.id} role="button" tabIndex={0} onClick={() => setOpenId(o.id)} onKeyDown={(e) => { if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); setOpenId(o.id); } }} className="flex w-full cursor-pointer flex-wrap items-center gap-x-4 gap-y-2 border-b px-4 py-3 text-left last:border-0 hover:bg-muted/50">
//                 <span className="w-20 font-bold">{o.order_number}</span>
//                 <SourceBadge source={o.order_source} />
//                 <span className="min-w-32 flex-1 text-sm">{o.customer.name}<span className="block text-xs text-muted-foreground">{o.items.reduce((n, i) => n + i.quantity, 0)} items · {new Date(o.created_at).toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short" })}</span></span>
//                 <span className="text-sm text-muted-foreground">{o.payment.method}</span>
//                 <span className="w-24 text-right font-semibold">{formatPKR(o.total)}</span>
//                 <StatusBadge status={o.status} />
//                 {action && <Button size="sm" variant="flame" onClick={(e) => { e.stopPropagation(); setOpenId(o.id); }}>{action}</Button>}
//                 <Button type="button" size="icon" variant="ghost" aria-label={`Print receipt ${o.order_number}`} title="Print receipt" onClick={(e) => { e.stopPropagation(); setReceiptId(o.id); }}><Printer className="h-4 w-4" /></Button>
//               </div>
//             );
//           })}
//         </div>
//       )}
//       <OrderSheet order={open} onClose={() => setOpenId(null)} />
//       <ReceiptDialog order={all.find((o) => o.id === receiptId) ?? null} onClose={() => setReceiptId(null)} />
//     </div>
//   );
// }

// function Section({ title, children }: { title: string; children: ReactNode }) {
//   return <section className="space-y-2"><h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{title}</h3>{children}</section>;
// }

// function OrderSheet({ order, onClose }: { order: Order | null; onClose: () => void }) {
//   const catalog = useCatalog();
//   const team = useTeamMembers();
//   const qc = useQueryClient();
//   const perms = usePermissions();
//   const [receipt, setReceipt] = useState(false);
//   const [confirmCancel, setConfirmCancel] = useState(false);
//   const [editing, setEditing] = useState(false);
//   const authUser = useAppSelector((s) => s.auth.user);
//   const m = useMutation({
//     mutationFn: ({ id, status }: { id: string; status: OrderStatus }) => ordersService.update(id, { status }),
//     onSuccess: (_, v) => { toast.success(`Order marked ${statusLabel[v.status]}`); qc.invalidateQueries({ queryKey: ["orders"] }); },
//     onError: (error) => toast.error(getErrorMessage(error, "Couldn't update the order")),
//   });
//   const canBill = perms.manageBilling && !!order && (order.status === "pending_billing" || order.status === "billed");
//   const canCancel = perms.manageBilling && !!order && nextStatuses(order.status).includes("cancelled");
//   const staff = order?.created_by ? team.find((t) => t.id === order.created_by)?.name : undefined;
//   return (
//     <Sheet open={!!order} onOpenChange={(o) => !o && onClose()}>
//       <SheetContent className="w-full overflow-y-auto sm:max-w-md">
//         {order && (
//           <>
//             <SheetHeader><SheetTitle className="text-3xl">{order.order_number}</SheetTitle></SheetHeader>
//             <div className="space-y-5 px-4 pb-6 text-sm">
//               <div className="space-y-2">
//                 <div className="flex gap-2"><SourceBadge source={order.order_source} /><StatusBadge status={order.status} /></div>
//                 <p className="rounded-lg bg-muted p-3">{statusHelp[order.status]}</p>
//               </div>

//               <Section title="Customer">
//                 <div><p className="font-semibold">{order.customer.name}</p>{order.customer.phone && <p>{order.customer.phone}</p>}{order.customer.address && <p>{order.customer.address}</p>}<LocationLink location={order.customer.location} />{order.customer.notes && <p className="text-muted-foreground">{order.customer.notes}</p>}{staff && <p className="text-muted-foreground">Taken by {staff}</p>}</div>
//               </Section>

//               <Section title="Items">
//                 <div className="space-y-2 rounded-lg border p-3">
//                   {order.items.map((i) => {
//                     const product = catalog.find((p) => p.id === i.productId);
//                     const matchedSize = product?.sizes.find((s) => s.id === i.sizeId);
//                     const addOnsTotal = i.addOns.reduce((sum, a) => sum + (a.price ?? 0), 0);
//                     const sizePrice = matchedSize?.price ?? Math.max(0, i.unitPrice - addOnsTotal);

//                     return (
//                       <div key={i.key} className="space-y-0.5">
//                         <div className="flex justify-between font-medium">
//                           <span>{i.quantity}× {i.name}</span>
//                         </div>
//                         {i.sizeName && (
//                           <div className="flex justify-between pl-4 text-xs text-muted-foreground">
//                             <span>Size: {i.sizeName}</span>
//                             <span>{formatPKR(sizePrice)}</span>
//                           </div>
//                         )}
//                         {i.addOns && i.addOns.length > 0 && (
//                           <div className="pl-4 text-xs text-muted-foreground">
//                             {i.addOns.map((a) => (
//                               <div key={a.id} className="flex justify-between">
//                                 <span>+ {a.name}</span>
//                                 <span>{a.price > 0 ? `+${formatPKR(a.price)}` : formatPKR(0)}</span>
//                               </div>
//                             ))}
//                           </div>
//                         )}
//                         {i.instructions && <p className="pl-4 text-xs italic text-muted-foreground">Note: {i.instructions}</p>}
//                       </div>
//                     );
//                   })}
//                 </div>
//               </Section>

//               {canBill ? (
//                 <Section title="Bill and payment">
//                   <BillPanel key={`${order.id}-${order.status}`} order={order} onDone={() => setReceipt(true)} />
//                 </Section>
//               ) : (
//                 <Section title="Bill">
//                   <div className="space-y-1">
//                     <div className="flex justify-between"><span>Subtotal</span><span>{formatPKR(order.subtotal)}</span></div>
//                     {order.discount > 0 && <div className="flex justify-between"><span>Discount</span><span>−{formatPKR(order.discount)}</span></div>}
//                     {order.tax > 0 && <div className="flex justify-between"><span>Tax</span><span>{formatPKR(order.tax)}</span></div>}
//                     {order.delivery_fee > 0 && <div className="flex justify-between"><span>Delivery</span><span>{formatPKR(order.delivery_fee)}</span></div>}
//                     <div className="flex justify-between text-base font-bold"><span>Total</span><span>{formatPKR(order.total)}</span></div>
//                     <p className="text-muted-foreground">Payment: {order.payment.method} · {order.payment.status === "paid" ? "Paid" : "Unpaid"}</p>
//                   </div>
//                 </Section>
//               )}

//               {authUser && canEditOrder(order, authUser) && (
//                 <Section title="Edit">
//                   <Button variant="outline" className="w-full" onClick={() => setEditing(true)}><Pencil />Edit order</Button>
//                   <EditOrderSheet order={editing ? order : null} onClose={() => setEditing(false)} />
//                 </Section>
//               )}

//               <Section title="Receipt">
//                 <Button variant="outline" className="w-full" onClick={() => setReceipt(true)}><Printer />View / print receipt</Button>
//               </Section>
//               <ReceiptDialog order={receipt ? order : null} onClose={() => setReceipt(false)} />

//               {canCancel && (
//                 <Section title="Cancel">
//                   <Button variant="outline" className="w-full text-destructive" disabled={m.isPending} onClick={() => setConfirmCancel(true)}>Cancel this order</Button>
//                   <AlertDialog open={confirmCancel} onOpenChange={setConfirmCancel}>
//                     <AlertDialogContent>
//                       <AlertDialogHeader>
//                         <AlertDialogTitle>Cancel order {order.order_number}?</AlertDialogTitle>
//                         <AlertDialogDescription>The order will be marked as cancelled. This cannot be undone.</AlertDialogDescription>
//                       </AlertDialogHeader>
//                       <AlertDialogFooter>
//                         <AlertDialogCancel>No, keep it</AlertDialogCancel>
//                         <AlertDialogAction onClick={() => m.mutate({ id: order.id, status: "cancelled" })}>Yes, cancel order</AlertDialogAction>
//                       </AlertDialogFooter>
//                     </AlertDialogContent>
//                   </AlertDialog>
//                 </Section>
//               )}
//             </div>
//           </>
//         )}
//       </SheetContent>
//     </Sheet>
//   );
// }











import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Pencil, Printer, Search } from "lucide-react";
import { toast } from "sonner";
import { useOrders, usePermissions } from "@/components/admin/useOrders";
import { StatusBadge, SourceBadge, statusLabel } from "@/components/admin/OrderBadges";
import { ordersService } from "@/services/orders";
import { useCatalog } from "@/services/products";
import { paymentMethods } from "@/data/menu";
import { useTeamMembers } from "@/services/staff";
import { canEditOrder, defaultFilters, filterOrders, nextStatuses, type OrderFilters } from "@/lib/orderFilters";
import { formatPKR } from "@/lib/pricing";
import type { Order, OrderStatus } from "@/types/order";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { ReceiptDialog } from "@/components/admin/Receipt";
import { BillPanel } from "@/components/admin/BillPanel";
import { EditOrderSheet } from "@/components/admin/EditOrderSheet";
import { useAppSelector } from "@/store";
import { getErrorMessage } from "@/lib/error";
import { DateTimeRangeFilter } from "@/components/admin/DateTimeRangeFilter";
import { LocationLink } from "@/components/admin/LocationLink";

export const Route = createFileRoute("/admin/orders")({
  validateSearch: (search: Record<string, unknown>): { orderId?: string } => typeof search["orderId"] === "string" ? { orderId: search["orderId"] } : {},
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Orders — BWB Management" },
      { name: "description", content: "Manage online and in-shop orders in one place." },
      { property: "og:title", content: "Orders — BWB Management" },
      { property: "og:description", content: "Unified order management." },
    ],
  }),
  component: OrdersPage,
});

const sel = "h-11 rounded-lg border bg-card px-3 text-sm";

type Tab = "all" | OrderStatus;
const tabs: { key: Tab; label: string; hint: string }[] = [
  { key: "all", label: "All orders", hint: "Everything" },
  { key: "pending_billing", label: "New", hint: "Bill not made yet" },
  { key: "billed", label: "Payment due", hint: "Bill made, not paid" },
  { key: "completed", label: "Paid", hint: "Finished orders" },
  { key: "cancelled", label: "Cancelled", hint: "Cancelled orders" },
];
const actionLabel: Record<OrderStatus, string | null> = { pending_billing: "Make bill", billed: "Take payment", completed: null, cancelled: null };
const statusHelp: Record<OrderStatus, string> = {
  pending_billing: "This order is new. Check the items below, then make the bill and take payment.",
  billed: "The bill is made but payment is not received yet. Take the payment below.",
  completed: "This order is paid. You can print the receipt again.",
  cancelled: "This order was cancelled.",
};

function OrdersPage() {
  const { orderId } = Route.useSearch();
  const { data, isLoading } = useOrders();
  const perms = usePermissions();
  const [f, setF] = useState<OrderFilters>(defaultFilters);
  const [openId, setOpenId] = useState<string | null>(orderId ?? null);
  const [receiptId, setReceiptId] = useState<string | null>(null);
  useEffect(() => { setOpenId(orderId ?? null); }, [orderId]);
  const set = <K extends keyof OrderFilters>(k: K, v: OrderFilters[K]) => setF((p) => ({ ...p, [k]: v }));
  const all = data ?? [];
  const matching = filterOrders(all, { ...f, status: "all" });
  const list = f.status === "all" ? matching : matching.filter((o) => o.status === f.status);
  const open = all.find((o) => o.id === openId) ?? null;
  const count = (t: Tab) => (t === "all" ? matching.length : matching.filter((o) => o.status === t).length);

  return (
    <div className="space-y-4">
      <div><h1 className="text-4xl">Orders</h1><p className="text-sm text-muted-foreground">See every order, make the bill, take payment and print the receipt, all here. Tap an order to open it.</p></div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {tabs.map((t) => (
          <button key={t.key} onClick={() => set("status", t.key)} className={cn("rounded-xl bg-card p-3 text-left shadow-card", f.status === t.key && "ring-2 ring-primary")}>
            <p className="text-sm font-semibold">{t.label}</p>
            <p className="font-display text-3xl">{count(t.key)}</p>
            <p className="text-xs text-muted-foreground">{t.hint}</p>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-52 flex-1"><Search className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" /><Input value={f.q} onChange={(e) => set("q", e.target.value)} placeholder="Search by order number, name or phone" className="h-11 pl-9" /></div>
        <select aria-label="Date" className={sel} value={f.range} onChange={(e) => set("range", e.target.value as OrderFilters["range"])}><option value="today">Today</option><option value="7d">Last 7 days</option><option value="30d">Last 30 days</option><option value="all">All time</option><option value="custom">Custom date &amp; time</option></select>
        <select aria-label="Source" className={sel} value={f.source} onChange={(e) => set("source", e.target.value as OrderFilters["source"])}><option value="all">Online + In-shop</option><option value="online">Online only</option><option value="physical">In-shop only</option></select>
        <select aria-label="Payment" className={sel} value={f.payment} onChange={(e) => set("payment", e.target.value as OrderFilters["payment"])}><option value="all">All payment types</option>{paymentMethods.map((m) => <option key={m}>{m}</option>)}</select>
      </div>
      {f.range === "custom" && <DateTimeRangeFilter value={{ from: f.from ?? "", to: f.to ?? "" }} onChange={(r) => setF((p) => ({ ...p, from: r.from, to: r.to }))} />}

      {isLoading ? <div className="grid h-40 place-items-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div> : (
        <div className="overflow-hidden rounded-xl bg-card shadow-card">
          {list.length === 0 && <p className="p-10 text-center text-muted-foreground">No orders found. Try another tab or date.</p>}
          {list.slice(0, 200).map((o) => {
            const action = perms.manageBilling ? actionLabel[o.status] : null;
            return (
              <div key={o.id} role="button" tabIndex={0} onClick={() => setOpenId(o.id)} onKeyDown={(e) => { if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); setOpenId(o.id); } }} className="flex w-full cursor-pointer flex-wrap items-center gap-x-4 gap-y-2 border-b px-4 py-3 text-left last:border-0 hover:bg-muted/50">
                <span className="w-20 font-bold">{o.order_number}</span>
                <SourceBadge source={o.order_source} />
                <span className="min-w-32 flex-1 text-sm">{o.customer.name}<span className="block text-xs text-muted-foreground">{o.items.reduce((n, i) => n + i.quantity, 0)} items · {new Date(o.created_at).toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short" })}</span></span>
                <span className="text-sm text-muted-foreground">{o.payment.method}</span>
                <span className="w-24 text-right font-semibold">{formatPKR(o.total)}</span>
                <StatusBadge status={o.status} />
                {action && <Button size="sm" variant="flame" onClick={(e) => { e.stopPropagation(); setOpenId(o.id); }}>{action}</Button>}
                <Button type="button" size="icon" variant="ghost" aria-label={`Print receipt ${o.order_number}`} title="Print receipt" onClick={(e) => { e.stopPropagation(); setReceiptId(o.id); }}><Printer className="h-4 w-4" /></Button>
              </div>
            );
          })}
        </div>
      )}
      <OrderSheet order={open} onClose={() => setOpenId(null)} />
      <ReceiptDialog order={all.find((o) => o.id === receiptId) ?? null} onClose={() => setReceiptId(null)} />
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section className="space-y-2"><h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{title}</h3>{children}</section>;
}

function OrderSheet({ order, onClose }: { order: Order | null; onClose: () => void }) {
  const catalog = useCatalog();
  const team = useTeamMembers();
  const qc = useQueryClient();
  const perms = usePermissions();
  const [receipt, setReceipt] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [editing, setEditing] = useState(false);
  const authUser = useAppSelector((s) => s.auth.user);
  const m = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) => ordersService.update(id, { status }),
    onSuccess: (_, v) => { toast.success(`Order marked ${statusLabel[v.status]}`); qc.invalidateQueries({ queryKey: ["orders"] }); },
    onError: (error) => toast.error(getErrorMessage(error, "Couldn't update the order")),
  });
  const canBill = perms.manageBilling && !!order && (order.status === "pending_billing" || order.status === "billed");
  const canCancel = perms.manageBilling && !!order && nextStatuses(order.status).includes("cancelled");
  const staff = order?.created_by ? team.find((t) => t.id === order.created_by)?.name : undefined;
  return (
    <Sheet open={!!order} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        {order && (
          <>
            <SheetHeader><SheetTitle className="text-3xl">{order.order_number}</SheetTitle></SheetHeader>
            <div className="space-y-5 px-4 pb-6 text-sm">
              <div className="space-y-2">
                <div className="flex gap-2"><SourceBadge source={order.order_source} /><StatusBadge status={order.status} /></div>
                <p className="rounded-lg bg-muted p-3">{statusHelp[order.status]}</p>
              </div>

              <Section title="Customer">
                <div><p className="font-semibold">{order.customer.name}</p>{order.customer.phone && <p>{order.customer.phone}</p>}{order.customer.address && <p>{order.customer.address}</p>}<LocationLink location={order.customer.location} rider={{ orderNumber: order.order_number, name: order.customer.name, phone: order.customer.phone, address: order.customer.address, online: order.order_source === "online" }} />{order.customer.notes && <p className="text-muted-foreground">{order.customer.notes}</p>}{staff && <p className="text-muted-foreground">Taken by {staff}</p>}</div>
              </Section>

              <Section title="Items">
                <div className="space-y-2 rounded-lg border p-3">
                  {order.items.map((i) => {
                    const product = catalog.find((p) => p.id === i.productId);
                    const matchedSize = product?.sizes.find((s) => s.id === i.sizeId);
                    const addOnsTotal = i.addOns.reduce((sum, a) => sum + (a.price ?? 0), 0);
                    const sizePrice = matchedSize?.price ?? Math.max(0, i.unitPrice - addOnsTotal);

                    return (
                      <div key={i.key} className="space-y-0.5">
                        <div className="flex justify-between font-medium">
                          <span>{i.quantity}× {i.name}</span>
                        </div>
                        {i.sizeName && (
                          <div className="flex justify-between pl-4 text-xs text-muted-foreground">
                            <span>Size: {i.sizeName}</span>
                            <span>{formatPKR(sizePrice)}</span>
                          </div>
                        )}
                        {i.addOns && i.addOns.length > 0 && (
                          <div className="pl-4 text-xs text-muted-foreground">
                            {i.addOns.map((a) => (
                              <div key={a.id} className="flex justify-between">
                                <span>+ {a.name}</span>
                                <span>{a.price > 0 ? `+${formatPKR(a.price)}` : formatPKR(0)}</span>
                              </div>
                            ))}
                          </div>
                        )}
                        {i.instructions && <p className="pl-4 text-xs italic text-muted-foreground">Note: {i.instructions}</p>}
                      </div>
                    );
                  })}
                </div>
              </Section>

              {canBill ? (
                <Section title="Bill and payment">
                  <BillPanel key={`${order.id}-${order.status}`} order={order} onDone={() => setReceipt(true)} />
                </Section>
              ) : (
                <Section title="Bill">
                  <div className="space-y-1">
                    <div className="flex justify-between"><span>Subtotal</span><span>{formatPKR(order.subtotal)}</span></div>
                    {order.discount > 0 && <div className="flex justify-between"><span>Discount</span><span>−{formatPKR(order.discount)}</span></div>}
                    {order.tax > 0 && <div className="flex justify-between"><span>Tax</span><span>{formatPKR(order.tax)}</span></div>}
                    {order.delivery_fee > 0 && <div className="flex justify-between"><span>Delivery</span><span>{formatPKR(order.delivery_fee)}</span></div>}
                    <div className="flex justify-between text-base font-bold"><span>Total</span><span>{formatPKR(order.total)}</span></div>
                    <p className="text-muted-foreground">Payment: {order.payment.method} · {order.payment.status === "paid" ? "Paid" : "Unpaid"}</p>
                  </div>
                </Section>
              )}

              {authUser && canEditOrder(order, authUser) && (
                <Section title="Edit">
                  <Button variant="outline" className="w-full" onClick={() => setEditing(true)}><Pencil />Edit order</Button>
                  <EditOrderSheet order={editing ? order : null} onClose={() => setEditing(false)} />
                </Section>
              )}

              <Section title="Receipt">
                <Button variant="outline" className="w-full" onClick={() => setReceipt(true)}><Printer />View / print receipt</Button>
              </Section>
              <ReceiptDialog order={receipt ? order : null} onClose={() => setReceipt(false)} />

              {canCancel && (
                <Section title="Cancel">
                  <Button variant="outline" className="w-full text-destructive" disabled={m.isPending} onClick={() => setConfirmCancel(true)}>Cancel this order</Button>
                  <AlertDialog open={confirmCancel} onOpenChange={setConfirmCancel}>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Cancel order {order.order_number}?</AlertDialogTitle>
                        <AlertDialogDescription>The order will be marked as cancelled. This cannot be undone.</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>No, keep it</AlertDialogCancel>
                        <AlertDialogAction onClick={() => m.mutate({ id: order.id, status: "cancelled" })}>Yes, cancel order</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </Section>
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

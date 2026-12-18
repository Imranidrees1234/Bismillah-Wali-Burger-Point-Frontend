// import { createFileRoute, Link } from "@tanstack/react-router";
// import { ShoppingBag, CalendarDays, Globe, Store, Clock, CheckCircle2, XCircle, Banknote, TrendingUp, Plus, UtensilsCrossed, PackageX } from "lucide-react";
// import { useCatalog } from "@/services/products";
// import { useOrders, usePermissions } from "@/components/admin/useOrders";
// import { Panel, StatCard, LoadingState, ErrorState } from "@/components/admin/Panel";
// import { SalesChart } from "@/components/admin/charts";
// import { SourceBadge, StatusBadge } from "@/components/admin/OrderBadges";
// import { dashboardStats, dailySales, topProducts, staffPerformance } from "@/lib/analytics";
// import { formatPKR } from "@/lib/pricing";
// import { useTeamMembers } from "@/services/staff";
// import { useAppSelector } from "@/store";

// export const Route = createFileRoute("/admin/")({ head: () => ({ meta: [{ title: "Dashboard — BWB Management" }, { name: "description", content: "Monitor BWB orders, sales and menu." }, { property: "og:title", content: "Dashboard — BWB Management" }, { property: "og:description", content: "Monitor BWB orders, sales and menu." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }), component: Dashboard });

// function Dashboard() {
//   const { data: orders, isPending, isError, refetch } = useOrders();
//   const perms = usePermissions();
//   const user = useAppSelector((s) => s.auth.user);
//   const catalog = useCatalog();
//   const team = useTeamMembers();
//   const soldOut = catalog.filter((p) => !p.available);
//   if (isPending) return <LoadingState />;
//   if (isError || !orders) return <ErrorState onRetry={() => refetch()} />;

//   const s = dashboardStats(orders);
//   const top = topProducts(orders);
//   const staff = staffPerformance(orders, team).slice(0, 5);

//   return (
//     <div className="space-y-6">
//       <div>
//         <h1 className="text-5xl">Welcome back, {user?.name.split(" ")[0]}</h1>
//         <p className="text-muted-foreground">{new Date().toLocaleDateString("en-PK", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
//       </div>

//       <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
//         <StatCard label="Total orders" value={s.total} icon={<ShoppingBag className="h-5 w-5" />} tone="ink" />
//         <StatCard label="Today's orders" value={s.today} icon={<CalendarDays className="h-5 w-5" />} tone="primary" />
//         <StatCard label="Online orders" value={s.online} icon={<Globe className="h-5 w-5" />} />
//         <StatCard label="Physical orders" value={s.physical} icon={<Store className="h-5 w-5" />} />
//         <StatCard label="Pending" value={s.pending} hint="Pending billing + billed" icon={<Clock className="h-5 w-5" />} />
//         <StatCard label="Completed" value={s.completed} icon={<CheckCircle2 className="h-5 w-5" />} tone="success" />
//         <StatCard label="Cancelled" value={s.cancelled} icon={<XCircle className="h-5 w-5" />} tone="danger" />
//         {perms.viewRevenue && <StatCard label="Today's revenue" value={formatPKR(s.todayRevenue)} hint={`Month: ${formatPKR(s.monthRevenue)}`} icon={<Banknote className="h-5 w-5" />} tone="primary" />}
//       </div>

//       <Panel title="Menu" action={<Link to="/admin/products" className="flex items-center gap-1 text-sm font-semibold text-primary"><Plus className="h-4 w-4" />Manage products</Link>}>
//         <div className="grid gap-4 sm:grid-cols-3">
//           <StatCard label="Menu items" value={catalog.length} icon={<UtensilsCrossed className="h-5 w-5" />} />
//           <StatCard label="Available now" value={catalog.filter((p) => p.available).length} icon={<CheckCircle2 className="h-5 w-5" />} tone="success" />
//           <StatCard label="Sold out" value={soldOut.length} hint={soldOut.slice(0, 3).map((p) => p.name).join(", ") || "Everything is on"} icon={<PackageX className="h-5 w-5" />} tone="danger" />
//         </div>
//       </Panel>

//       {perms.viewReports && (
//         <Panel title="Sales — last 14 days" action={<Link to="/admin/analytics" className="flex items-center gap-1 text-sm font-semibold text-primary"><TrendingUp className="h-4 w-4" />Full analytics</Link>}>
//           <SalesChart data={dailySales(orders, 14)} />
//         </Panel>
//       )}

//       <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
//         <Panel title="Recent orders">
//           <div className="overflow-x-auto">
//             <table className="w-full text-sm">
//               <thead className="text-left text-xs uppercase text-muted-foreground">
//                 <tr><th className="pb-2">Order</th><th className="pb-2">Source</th><th className="pb-2">Customer</th><th className="pb-2">Status</th><th className="pb-2">Payment</th><th className="pb-2 text-right">Total</th></tr>
//               </thead>
//               <tbody className="divide-y">
//                 {orders.slice(0, 8).map((o) => (
//                   <tr key={o.id}>
//                     <td className="py-2.5"><p className="font-semibold">#{o.order_number}</p><p className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString("en-PK", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</p></td>
//                     <td><SourceBadge source={o.order_source} /></td>
//                     <td className="max-w-[140px] truncate">{o.customer.name}</td>
//                     <td><StatusBadge status={o.status} /></td>
//                     <td className="text-muted-foreground">{o.payment.method}</td>
//                     <td className="text-right font-semibold">{formatPKR(o.total)}</td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         </Panel>
//         <div className="space-y-6">
//           <Panel title="Top-selling products">
//             <ol className="space-y-3">
//               {top.map((p, i) => (
//                 <li key={p.name} className="flex items-center gap-3 text-sm">
//                   <span className="grid h-7 w-7 place-items-center rounded-full bg-muted font-bold">{i + 1}</span>
//                   <span className="flex-1 font-medium">{p.name}</span>
//                   <span className="text-muted-foreground">{p.qty} sold</span>
//                 </li>
//               ))}
//             </ol>
//           </Panel>
//           {perms.viewStaffPerformance && (
//             <Panel title="Staff performance">
//               <ol className="space-y-3">
//                 {staff.map((m, i) => (
//                   <li key={m.id} className="flex items-center gap-3 text-sm">
//                     <span className="grid h-7 w-7 place-items-center rounded-full bg-flame font-bold text-primary-foreground">{i + 1}</span>
//                     <span className="flex-1"><span className="font-medium">{m.name}</span><span className="block text-xs text-muted-foreground">{m.orders} physical orders</span></span>
//                     {perms.viewRevenue && <span className="font-semibold">{formatPKR(m.revenue)}</span>}
//                   </li>
//                 ))}
//               </ol>
//             </Panel>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }






















import { createFileRoute, Link } from "@tanstack/react-router";
import { ShoppingBag, CalendarDays, Globe, Store, Clock, CheckCircle2, XCircle, Banknote, TrendingUp, Plus, UtensilsCrossed, PackageX } from "lucide-react";
import { useCatalog } from "@/services/products";
import { useOrders, usePermissions } from "@/components/admin/useOrders";
import { Panel, StatCard, LoadingState, ErrorState } from "@/components/admin/Panel";
import { SalesChart } from "@/components/admin/charts";
import { SourceBadge, StatusBadge } from "@/components/admin/OrderBadges";
import { dashboardStats, dailySales, topProducts, staffPerformance, filterByRange, salesOverRange } from "@/lib/analytics";
import { formatPKR } from "@/lib/pricing";
import { useTeamMembers } from "@/services/staff";
import { useAppSelector } from "@/store";
import { useState } from "react";
import { DateTimeRangeFilter } from "@/components/admin/DateTimeRangeFilter";
import { emptyRange, hasRange, type DateTimeRange } from "@/lib/dateRange";

export const Route = createFileRoute("/admin/")({ head: () => ({ meta: [{ title: "Dashboard — BWB Management" }, { name: "description", content: "Monitor BWB orders, sales and menu." }, { property: "og:title", content: "Dashboard — BWB Management" }, { property: "og:description", content: "Monitor BWB orders, sales and menu." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }), component: Dashboard });

function Dashboard() {
  const { data: orders, isPending, isError, refetch } = useOrders();
  const perms = usePermissions();
  const user = useAppSelector((s) => s.auth.user);
  const catalog = useCatalog();
  const team = useTeamMembers();
  const soldOut = catalog.filter((p) => !p.available);
  const [range, setRange] = useState<DateTimeRange>(emptyRange);
  if (isPending) return <LoadingState />;
  if (isError || !orders) return <ErrorState onRetry={() => refetch()} />;

  const filtered = hasRange(range);
  const shown = filtered ? filterByRange(orders, range.from, range.to) : orders;
  const s = dashboardStats(shown);
  const top = topProducts(shown);
  const staff = staffPerformance(shown, team).slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-5xl">Welcome back, {user?.name.split(" ")[0]}</h1>
        <p className="text-muted-foreground">{new Date().toLocaleDateString("en-PK", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
      </div>

      <DateTimeRangeFilter value={range} onChange={setRange} clearLabel="Clear filter" />
      {filtered && <p className="text-sm text-muted-foreground">Showing {shown.length} of {orders.length} orders in the selected date &amp; time range.</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total orders" value={s.total} icon={<ShoppingBag className="h-5 w-5" />} tone="ink" />
        <StatCard label="Today's orders" value={s.today} icon={<CalendarDays className="h-5 w-5" />} tone="primary" />
        <StatCard label="Online orders" value={s.online} icon={<Globe className="h-5 w-5" />} />
        <StatCard label="Physical orders" value={s.physical} icon={<Store className="h-5 w-5" />} />
        <StatCard label="Pending" value={s.pending} hint="Pending billing + billed" icon={<Clock className="h-5 w-5" />} />
        <StatCard label="Completed" value={s.completed} icon={<CheckCircle2 className="h-5 w-5" />} tone="success" />
        <StatCard label="Cancelled" value={s.cancelled} icon={<XCircle className="h-5 w-5" />} tone="danger" />
        {perms.viewRevenue && <StatCard label="Today's revenue" value={formatPKR(s.todayRevenue)} hint={`Month: ${formatPKR(s.monthRevenue)}`} icon={<Banknote className="h-5 w-5" />} tone="primary" />}
      </div>

      <Panel title="Menu" action={<Link to="/admin/products" className="flex items-center gap-1 text-sm font-semibold text-primary"><Plus className="h-4 w-4" />Manage products</Link>}>
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Menu items" value={catalog.length} icon={<UtensilsCrossed className="h-5 w-5" />} />
          <StatCard label="Available now" value={catalog.filter((p) => p.available).length} icon={<CheckCircle2 className="h-5 w-5" />} tone="success" />
          <StatCard label="Sold out" value={soldOut.length} hint={soldOut.slice(0, 3).map((p) => p.name).join(", ") || "Everything is on"} icon={<PackageX className="h-5 w-5" />} tone="danger" />
        </div>
      </Panel>

      {perms.viewReports && (
        <Panel title={filtered ? "Sales — selected period" : "Sales — last 14 days"} action={<Link to="/admin/analytics" className="flex items-center gap-1 text-sm font-semibold text-primary"><TrendingUp className="h-4 w-4" />Full analytics</Link>}>
          <SalesChart data={filtered ? salesOverRange(orders, range.from, range.to) : dailySales(orders, 14)} />
        </Panel>
      )}

      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <Panel title="Recent orders">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase text-muted-foreground">
                <tr><th className="pb-2">Order</th><th className="pb-2">Source</th><th className="pb-2">Customer</th><th className="pb-2">Status</th><th className="pb-2">Payment</th><th className="pb-2 text-right">Total</th></tr>
              </thead>
              <tbody className="divide-y">
                {shown.slice(0, 8).map((o) => (
                  <tr key={o.id}>
                    <td className="py-2.5"><p className="font-semibold">#{o.order_number}</p><p className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString("en-PK", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</p></td>
                    <td><SourceBadge source={o.order_source} /></td>
                    <td className="max-w-[140px] truncate">{o.customer.name}</td>
                    <td><StatusBadge status={o.status} /></td>
                    <td className="text-muted-foreground">{o.payment.method}</td>
                    <td className="text-right font-semibold">{formatPKR(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <div className="space-y-6">
          <Panel title="Top-selling products">
            <ol className="space-y-3">
              {top.map((p, i) => (
                <li key={p.name} className="flex items-center gap-3 text-sm">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-muted font-bold">{i + 1}</span>
                  <span className="flex-1 font-medium">{p.name}</span>
                  <span className="text-muted-foreground">{p.qty} sold</span>
                </li>
              ))}
            </ol>
          </Panel>
          {perms.viewStaffPerformance && (
            <Panel title="Staff performance">
              <ol className="space-y-3">
                {staff.map((m, i) => (
                  <li key={m.id} className="flex items-center gap-3 text-sm">
                    <span className="grid h-7 w-7 place-items-center rounded-full bg-flame font-bold text-primary-foreground">{i + 1}</span>
                    <span className="flex-1"><span className="font-medium">{m.name}</span><span className="block text-xs text-muted-foreground">{m.orders} physical orders</span></span>
                    {perms.viewRevenue && <span className="font-semibold">{formatPKR(m.revenue)}</span>}
                  </li>
                ))}
              </ol>
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}

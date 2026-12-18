// import { createFileRoute } from "@tanstack/react-router";
// import { useState } from "react";
// import { useOrders, usePermissions } from "@/components/admin/useOrders";
// import { Panel, StatCard, LoadingState, ErrorState } from "@/components/admin/Panel";
// import { SalesChart, BarsChart, DonutChart } from "@/components/admin/charts";
// import { dailySales, topProducts, staffPerformance, paymentBreakdown } from "@/lib/analytics";
// import { formatPKR } from "@/lib/pricing";
// import { useTeamMembers } from "@/services/staff";
// import { Banknote, Receipt, Globe, Store } from "lucide-react";
// import { cn } from "@/lib/utils";

// export const Route = createFileRoute("/admin/analytics")({ head: () => ({ meta: [{ title: "Analytics — BWB Management" }, { name: "description", content: "Explore BWB sales and order performance." }, { property: "og:title", content: "Analytics — BWB Management" }, { property: "og:description", content: "Explore BWB sales and order performance." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }), component: Analytics });

// const ranges = [{ days: 7, label: "7 days" }, { days: 30, label: "30 days" }, { days: 60, label: "60 days" }];

// function Analytics() {
//   const { data: orders, isPending, isError, refetch } = useOrders();
//   const perms = usePermissions();
//   const [days, setDays] = useState(30);
//   const team = useTeamMembers();
//   if (!perms.viewReports) return <p className="rounded-2xl border bg-card p-10 text-center text-muted-foreground">You don't have access to reports. Ask the owner to enable it.</p>;
//   if (isPending) return <LoadingState />;
//   if (isError || !orders) return <ErrorState onRetry={() => refetch()} />;

//   const from = Date.now() - days * 86400_000;
//   const inRange = orders.filter((o) => new Date(o.created_at).getTime() >= from);
//   const valid = inRange.filter((o) => o.status !== "cancelled");
//   const revenue = valid.reduce((s, o) => s + o.total, 0);
//   const sourceRev = (src: string) => valid.filter((o) => o.order_source === src).reduce((s, o) => s + o.total, 0);

//   return (
//     <div className="space-y-6">
//       <div className="flex flex-wrap items-end justify-between gap-4">
//         <h1 className="text-5xl">Analytics</h1>
//         <div className="flex rounded-full border bg-card p-1">
//           {ranges.map((r) => <button key={r.days} onClick={() => setDays(r.days)} className={cn("rounded-full px-4 py-1.5 text-sm font-semibold", days === r.days ? "bg-flame text-primary-foreground" : "text-muted-foreground")}>{r.label}</button>)}
//         </div>
//       </div>

//       <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
//         {perms.viewRevenue && <StatCard label="Revenue" value={formatPKR(revenue)} icon={<Banknote className="h-5 w-5" />} tone="primary" />}
//         <StatCard label="Orders" value={inRange.length} hint={`${inRange.length - valid.length} cancelled`} icon={<Receipt className="h-5 w-5" />} tone="ink" />
//         {perms.viewRevenue && <StatCard label="Online revenue" value={formatPKR(sourceRev("online"))} icon={<Globe className="h-5 w-5" />} />}
//         {perms.viewRevenue && <StatCard label="Physical revenue" value={formatPKR(sourceRev("physical"))} icon={<Store className="h-5 w-5" />} />}
//       </div>

//       <Panel title="Daily sales by source"><SalesChart data={dailySales(orders, days)} /></Panel>

//       <div className="grid gap-6 lg:grid-cols-2">
//         <Panel title="Top products (units sold)"><BarsChart data={topProducts(inRange, 8)} dataKey="qty" nameKey="name" /></Panel>
//         {perms.viewRevenue && <Panel title="Revenue by payment method"><DonutChart data={paymentBreakdown(inRange)} dataKey="total" nameKey="method" /></Panel>}
//         {perms.viewStaffPerformance && <Panel title="Staff ranking (physical order revenue)" className="lg:col-span-2"><BarsChart data={staffPerformance(inRange, team)} dataKey="revenue" nameKey="name" money /></Panel>}
//       </div>
//     </div>
//   );
// }


















import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useOrders, usePermissions } from "@/components/admin/useOrders";
import { Panel, StatCard, LoadingState, ErrorState } from "@/components/admin/Panel";
import { SalesChart, BarsChart, DonutChart } from "@/components/admin/charts";
import { dailySales, topProducts, staffPerformance, paymentBreakdown, filterByRange, salesOverRange } from "@/lib/analytics";
import { DateTimeRangeFilter } from "@/components/admin/DateTimeRangeFilter";
import { emptyRange, type DateTimeRange } from "@/lib/dateRange";
import { formatPKR } from "@/lib/pricing";
import { useTeamMembers } from "@/services/staff";
import { Banknote, Receipt, Globe, Store } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/analytics")({ head: () => ({ meta: [{ title: "Analytics — BWB Management" }, { name: "description", content: "Explore BWB sales and order performance." }, { property: "og:title", content: "Analytics — BWB Management" }, { property: "og:description", content: "Explore BWB sales and order performance." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }), component: Analytics });

const ranges = [{ days: 7, label: "7 days" }, { days: 30, label: "30 days" }, { days: 60, label: "60 days" }];

function Analytics() {
  const { data: orders, isPending, isError, refetch } = useOrders();
  const perms = usePermissions();
  const [days, setDays] = useState(30);
  const [custom, setCustom] = useState(false);
  const [range, setRange] = useState<DateTimeRange>(emptyRange);
  const team = useTeamMembers();
  if (!perms.viewReports) return <p className="rounded-2xl border bg-card p-10 text-center text-muted-foreground">You don't have access to reports. Ask the owner to enable it.</p>;
  if (isPending) return <LoadingState />;
  if (isError || !orders) return <ErrorState onRetry={() => refetch()} />;

  const from = Date.now() - days * 86400_000;
  const inRange = custom ? filterByRange(orders, range.from, range.to) : orders.filter((o) => new Date(o.created_at).getTime() >= from);
  const valid = inRange.filter((o) => o.status !== "cancelled");
  const revenue = valid.reduce((s, o) => s + o.total, 0);
  const sourceRev = (src: string) => valid.filter((o) => o.order_source === src).reduce((s, o) => s + o.total, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-5xl">Analytics</h1>
        <div className="flex rounded-full border bg-card p-1">
          {ranges.map((r) => <button key={r.days} onClick={() => { setDays(r.days); setCustom(false); }} className={cn("rounded-full px-4 py-1.5 text-sm font-semibold", !custom && days === r.days ? "bg-flame text-primary-foreground" : "text-muted-foreground")}>{r.label}</button>)}
          <button onClick={() => setCustom(true)} className={cn("rounded-full px-4 py-1.5 text-sm font-semibold", custom ? "bg-flame text-primary-foreground" : "text-muted-foreground")}>Custom</button>
        </div>
      </div>
      {custom && <DateTimeRangeFilter value={range} onChange={setRange} />}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {perms.viewRevenue && <StatCard label="Revenue" value={formatPKR(revenue)} icon={<Banknote className="h-5 w-5" />} tone="primary" />}
        <StatCard label="Orders" value={inRange.length} hint={`${inRange.length - valid.length} cancelled`} icon={<Receipt className="h-5 w-5" />} tone="ink" />
        {perms.viewRevenue && <StatCard label="Online revenue" value={formatPKR(sourceRev("online"))} icon={<Globe className="h-5 w-5" />} />}
        {perms.viewRevenue && <StatCard label="Physical revenue" value={formatPKR(sourceRev("physical"))} icon={<Store className="h-5 w-5" />} />}
      </div>

      <Panel title="Daily sales by source"><SalesChart data={custom ? salesOverRange(orders, range.from, range.to) : dailySales(orders, days)} /></Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Top products (units sold)"><BarsChart data={topProducts(inRange, 8)} dataKey="qty" nameKey="name" /></Panel>
        {perms.viewRevenue && <Panel title="Revenue by payment method"><DonutChart data={paymentBreakdown(inRange)} dataKey="total" nameKey="method" /></Panel>}
        {perms.viewStaffPerformance && <Panel title="Staff ranking (physical order revenue)" className="lg:col-span-2"><BarsChart data={staffPerformance(inRange, team)} dataKey="revenue" nameKey="name" money /></Panel>}
      </div>
    </div>
  );
}

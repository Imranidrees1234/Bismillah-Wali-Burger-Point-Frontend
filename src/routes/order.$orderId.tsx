// import { createFileRoute, Link } from "@tanstack/react-router";
// import { useQuery } from "@tanstack/react-query";
// import { CheckCircle2, ChefHat, Receipt, PackageCheck, Loader2 } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { ordersService } from "@/services/orders";
// import { formatPKR } from "@/lib/pricing";
// import type { OrderStatus } from "@/types/order";
// import { cn } from "@/lib/utils";

// export const Route = createFileRoute("/order/$orderId")({
//   head: () => ({
//     meta: [
//       { property: "og:type", content: "website" },
//       { name: "twitter:card", content: "summary_large_image" },
//       { title: "Order Status — BWB" },
//       { name: "description", content: "Track your BWB order." },
//       { property: "og:title", content: "Order Status — BWB" },
//       { property: "og:description", content: "Track your order." },
//       { name: "robots", content: "noindex" },
//     ],
//   }),
//   component: OrderPage,
// });

// const steps: { status: OrderStatus; label: string; icon: typeof Receipt }[] = [
//   { status: "pending_billing", label: "Order received", icon: Receipt },
//   { status: "billed", label: "Preparing", icon: ChefHat },
//   { status: "completed", label: "Delivered", icon: PackageCheck },
// ];

// function OrderPage() {
//   const { orderId } = Route.useParams();
//   const { data: order, isPending, isError } = useQuery({ queryKey: ["order", orderId], queryFn: () => ordersService.get(orderId) });

//   if (isPending) return <div className="grid place-items-center py-32"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
//   if (isError || !order)
//     return (
//       <div className="mx-auto max-w-md px-4 py-24 text-center">
//         <h1 className="text-5xl">Order not found</h1>
//         <Button asChild variant="flame" size="xl" className="mt-6"><Link to="/menu">Back to menu</Link></Button>
//       </div>
//     );

//   const current = steps.findIndex((s) => s.status === order.status);
//   return (
//     <div className="mx-auto max-w-3xl px-4 py-12">
//       <div className="text-center">
//         <CheckCircle2 className="mx-auto h-16 w-16 text-success" />
//         <h1 className="mt-3 text-6xl">Order placed!</h1>
//         <p className="text-muted-foreground">Order <span className="font-bold text-foreground">#{order.order_number}</span> · {new Date(order.created_at).toLocaleString("en-PK")}</p>
//       </div>

//       <div className="mt-10 rounded-2xl bg-card p-6 shadow-card">
//         <h2 className="text-3xl">Tracking</h2>
//         {order.status === "cancelled" ? <p className="mt-4 font-semibold text-destructive">This order was cancelled.</p> : (
//           <ol className="mt-6 grid grid-cols-3 gap-2">
//             {steps.map((s, i) => (
//               <li key={s.status} className="flex flex-col items-center text-center">
//                 <span className={cn("grid h-12 w-12 place-items-center rounded-full", i <= current ? "bg-flame text-primary-foreground" : "bg-muted text-muted-foreground")}><s.icon className="h-5 w-5" /></span>
//                 <span className={cn("mt-2 text-sm font-semibold", i > current && "text-muted-foreground")}>{s.label}</span>
//               </li>
//             ))}
//           </ol>
//         )}
//       </div>

//       <div className="mt-6 rounded-2xl bg-card p-6 shadow-card">
//         <h2 className="text-3xl">Details</h2>
//         <p className="mt-2 text-sm">{order.customer.name} · {order.customer.phone}</p>
//         <p className="text-sm text-muted-foreground">{order.customer.address}</p>
//         <ul className="mt-4 space-y-2 border-t pt-4 text-sm">
//           {order.items.map((l) => <li key={l.key} className="flex justify-between"><span>{l.quantity} × {l.name} <span className="text-muted-foreground">({l.sizeName})</span></span><span>{formatPKR(l.unitPrice * l.quantity)}</span></li>)}
//         </ul>
//         <div className="mt-4 flex justify-between border-t pt-4 text-lg font-bold"><span>Total ({order.payment.method})</span><span>{formatPKR(order.total)}</span></div>
//       </div>
//       <div className="mt-8 text-center"><Button asChild variant="flame" size="xl"><Link to="/menu">Order more</Link></Button></div>
//     </div>
//   );
// }
















import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, ChefHat, Receipt, PackageCheck, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ordersService } from "@/services/orders";
import { formatPKR } from "@/lib/pricing";
import type { OrderStatus } from "@/types/order";
import { cn } from "@/lib/utils";
import { LocationLink } from "@/components/admin/LocationLink";

export const Route = createFileRoute("/order/$orderId")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Order Status — BWB" },
      { name: "description", content: "Track your BWB order." },
      { property: "og:title", content: "Order Status — BWB" },
      { property: "og:description", content: "Track your order." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OrderPage,
});

const steps: { status: OrderStatus; label: string; icon: typeof Receipt }[] = [
  { status: "pending_billing", label: "Order received", icon: Receipt },
  { status: "billed", label: "Preparing", icon: ChefHat },
  { status: "completed", label: "Delivered", icon: PackageCheck },
];

function OrderPage() {
  const { orderId } = Route.useParams();
  const { data: order, isPending, isError } = useQuery({ queryKey: ["order", orderId], queryFn: () => ordersService.get(orderId) });

  if (isPending) return <div className="grid place-items-center py-32"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (isError || !order)
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-5xl">Order not found</h1>
        <Button asChild variant="flame" size="xl" className="mt-6"><Link to="/menu">Back to menu</Link></Button>
      </div>
    );

  const current = steps.findIndex((s) => s.status === order.status);
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="text-center">
        <CheckCircle2 className="mx-auto h-16 w-16 text-success" />
        <h1 className="mt-3 text-6xl">Order placed!</h1>
        <p className="text-muted-foreground">Order <span className="font-bold text-foreground">#{order.order_number}</span> · {new Date(order.created_at).toLocaleString("en-PK")}</p>
      </div>

      <div className="mt-10 rounded-2xl bg-card p-6 shadow-card">
        <h2 className="text-3xl">Tracking</h2>
        {order.status === "cancelled" ? <p className="mt-4 font-semibold text-destructive">This order was cancelled.</p> : (
          <ol className="mt-6 grid grid-cols-3 gap-2">
            {steps.map((s, i) => (
              <li key={s.status} className="flex flex-col items-center text-center">
                <span className={cn("grid h-12 w-12 place-items-center rounded-full", i <= current ? "bg-flame text-primary-foreground" : "bg-muted text-muted-foreground")}><s.icon className="h-5 w-5" /></span>
                <span className={cn("mt-2 text-sm font-semibold", i > current && "text-muted-foreground")}>{s.label}</span>
              </li>
            ))}
          </ol>
        )}
      </div>

      <div className="mt-6 rounded-2xl bg-card p-6 shadow-card">
        <h2 className="text-3xl">Details</h2>
        <p className="mt-2 text-sm">{order.customer.name} · {order.customer.phone}</p>
        <p className="text-sm text-muted-foreground">{order.customer.address}</p>
        <LocationLink location={order.customer.location} />
        <ul className="mt-4 space-y-2 border-t pt-4 text-sm">
          {order.items.map((l) => <li key={l.key} className="flex justify-between"><span>{l.quantity} × {l.name} <span className="text-muted-foreground">({l.sizeName})</span></span><span>{formatPKR(l.unitPrice * l.quantity)}</span></li>)}
        </ul>
        <div className="mt-4 flex justify-between border-t pt-4 text-lg font-bold"><span>Total ({order.payment.method})</span><span>{formatPKR(order.total)}</span></div>
      </div>
      <div className="mt-8 text-center"><Button asChild variant="flame" size="xl"><Link to="/menu">Order more</Link></Button></div>
    </div>
  );
}

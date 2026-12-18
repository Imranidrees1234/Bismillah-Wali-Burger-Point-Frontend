// import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
// import { useState, type FormEvent } from "react";
// import { Loader2 } from "lucide-react";
// import { toast } from "sonner";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Textarea } from "@/components/ui/textarea";
// import { useAppDispatch, useAppSelector } from "@/store";
// import { clearCart } from "@/store/cartSlice";
// import { computeTotals } from "@/lib/pricing";
// import { paymentMethods, type PaymentMethod } from "@/data/menu";
// import { ordersService } from "@/services/orders";
// import { useWebsiteSettings } from "@/services/website";
// import { Summary } from "./cart";
// import { cn } from "@/lib/utils";

// export const Route = createFileRoute("/checkout")({
//   head: () => ({
//     meta: [
//       { property: "og:type", content: "website" },
//       { name: "twitter:card", content: "summary_large_image" },
//       { title: "Checkout — BWB" },
//       { name: "description", content: "Enter delivery details and place your BWB order." },
//       { property: "og:title", content: "Checkout — BWB" },
//       { property: "og:description", content: "Place your order." },
//     ],
//   }),
//   component: CheckoutPage,
// });

// function CheckoutPage() {
//   const lines = useAppSelector((s) => s.cart.lines);
//   const dispatch = useAppDispatch();
//   const navigate = useNavigate();
//   const [form, setForm] = useState({ name: "", phone: "", address: "", notes: "" });
//   const [method, setMethod] = useState<PaymentMethod>("Cash");
//   const [errors, setErrors] = useState<Partial<Record<"name" | "phone" | "address" | "notes", string>>>({});
//   const [submitting, setSubmitting] = useState(false);
//   const { settings } = useWebsiteSettings();

//   if (lines.length === 0)
//     return (
//       <div className="mx-auto max-w-md px-4 py-24 text-center">
//         <h1 className="text-5xl">Nothing to check out</h1>
//         <Button asChild variant="flame" size="xl" className="mt-6"><Link to="/menu">Browse menu</Link></Button>
//       </div>
//     );

//   const submit = async (e: FormEvent) => {
//     e.preventDefault();
//     const errs: typeof errors = {};
//     if (form.name.trim().length < 2) errs.name = "Please enter your name";
//     if (!/^(\+92|0)3\d{2}[- ]?\d{7}$/.test(form.phone.trim())) errs.phone = "Enter a valid Pakistani mobile, e.g. 03001234567";
//     if (form.address.trim().length < 8) errs.address = "Please enter a full delivery address";
//     setErrors(errs);
//     if (Object.keys(errs).length) return;
//     setSubmitting(true);
//     try {
//       const t = computeTotals(lines, 0, { settings: settings.delivery });
//       const order = await ordersService.create({
//         order_source: "online",
//         customer: { name: form.name.trim(), phone: form.phone.trim(), address: form.address.trim(), notes: form.notes.trim() || undefined },
//         items: lines, subtotal: t.subtotal, discount: t.discount, tax: t.tax, delivery_fee: t.deliveryFee, total: t.total,
//         payment: { method, status: "unpaid" },
//       });
//       dispatch(clearCart());
//       navigate({ to: "/order/$orderId", params: { orderId: order.id } });
//     } catch {
//       toast.error("Couldn't place your order. Please try again.");
//       setSubmitting(false);
//     }
//   };

//   const field = (key: keyof typeof form, label: string, props: React.ComponentProps<typeof Input> = {}) => (
//     <div className="space-y-1.5">
//       <Label htmlFor={key}>{label}</Label>
//       <Input id={key} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="h-11 bg-background" {...props} />
//       {errors[key] && <p className="text-sm text-destructive">{errors[key]}</p>}
//     </div>
//   );

//   return (
//     <form onSubmit={submit} className="mx-auto max-w-6xl px-4 py-10">
//       <h1 className="text-6xl">Checkout</h1>
//       <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
//         <div className="space-y-6">
//           <section className="space-y-4 rounded-2xl bg-card p-6 shadow-card">
//             <h2 className="text-3xl">Delivery details</h2>
//             {field("name", "Full name", { autoComplete: "name", maxLength: 80 })}
//             {field("phone", "Phone number", { autoComplete: "tel", inputMode: "tel", placeholder: "03001234567", maxLength: 16 })}
//             <div className="space-y-1.5">
//               <Label htmlFor="address">Delivery address</Label>
//               <Textarea id="address" value={form.address} maxLength={250} onChange={(e) => setForm({ ...form, address: e.target.value })} className="bg-background" placeholder="House, street, area, city" />
//               {errors.address && <p className="text-sm text-destructive">{errors.address}</p>}
//             </div>
//             {field("notes", "Rider notes (optional)", { maxLength: 150 })}
//           </section>
//           <section className="rounded-2xl bg-card p-6 shadow-card">
//             <h2 className="text-3xl">Payment method</h2>
//             <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
//               {paymentMethods.map((m) => (
//                 <button type="button" key={m} onClick={() => setMethod(m)} className={cn("rounded-xl border-2 px-3 py-3 text-sm font-semibold", method === m ? "border-primary bg-accent" : "border-border hover:border-primary/50")}>{m}</button>
//               ))}
//             </div>
//             <p className="mt-3 text-sm text-muted-foreground">{method === "Cash" ? "Pay the rider on delivery." : "Our team will confirm payment when your order is billed."}</p>
//           </section>
//         </div>
//         <aside className="h-fit rounded-2xl bg-card p-6 shadow-card lg:sticky lg:top-24">
//           <h2 className="mb-4 text-3xl">Your order</h2>
//           <ul className="mb-4 space-y-1 text-sm">{lines.map((l) => <li key={l.key} className="flex justify-between"><span>{l.quantity} × {l.name}</span></li>)}</ul>
//           <Summary lines={lines} />
//           <Button type="submit" variant="flame" size="xl" className="mt-6 w-full" disabled={submitting}>
//             {submitting ? <><Loader2 className="animate-spin" />Placing order…</> : "Place order"}
//           </Button>
//         </aside>
//       </div>
//     </form>
//   );
// }
















// import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
// import { useState, type FormEvent } from "react";
// import { Loader2 } from "lucide-react";
// import { toast } from "sonner";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Textarea } from "@/components/ui/textarea";
// import { useAppDispatch, useAppSelector } from "@/store";
// import { clearCart } from "@/store/cartSlice";
// import { computeTotals } from "@/lib/pricing";
// import { paymentMethods, type PaymentMethod } from "@/data/menu";
// import { ordersService } from "@/services/orders";
// import { useWebsiteSettings } from "@/services/website";
// import { Summary } from "./cart";
// import { cn } from "@/lib/utils";
// import { LocationPicker } from "@/components/site/LocationPicker";
// import type { GeoPoint } from "@/lib/location";

// export const Route = createFileRoute("/checkout")({
//   head: () => ({
//     meta: [
//       { property: "og:type", content: "website" },
//       { name: "twitter:card", content: "summary_large_image" },
//       { title: "Checkout — BWB" },
//       { name: "description", content: "Enter delivery details and place your BWB order." },
//       { property: "og:title", content: "Checkout — BWB" },
//       { property: "og:description", content: "Place your order." },
//     ],
//   }),
//   component: CheckoutPage,
// });

// function CheckoutPage() {
//   const lines = useAppSelector((s) => s.cart.lines);
//   const dispatch = useAppDispatch();
//   const navigate = useNavigate();
//   const [form, setForm] = useState({ name: "", phone: "", address: "", notes: "" });
//   const [location, setLocation] = useState<GeoPoint | null>(null);
//   const [method, setMethod] = useState<PaymentMethod>("Cash");
//   const [errors, setErrors] = useState<Partial<Record<"name" | "phone" | "address" | "notes", string>>>({});
//   const [submitting, setSubmitting] = useState(false);
//   const { settings } = useWebsiteSettings();

//   if (lines.length === 0)
//     return (
//       <div className="mx-auto max-w-md px-4 py-24 text-center">
//         <h1 className="text-5xl">Nothing to check out</h1>
//         <Button asChild variant="flame" size="xl" className="mt-6"><Link to="/menu">Browse menu</Link></Button>
//       </div>
//     );

//   const submit = async (e: FormEvent) => {
//     e.preventDefault();
//     const errs: typeof errors = {};
//     if (form.name.trim().length < 2) errs.name = "Please enter your name";
//     if (!/^(\+92|0)3\d{2}[- ]?\d{7}$/.test(form.phone.trim())) errs.phone = "Enter a valid Pakistani mobile, e.g. 03001234567";
//     if (form.address.trim().length < 8) errs.address = "Please enter a full delivery address";
//     setErrors(errs);
//     if (Object.keys(errs).length) return;
//     setSubmitting(true);
//     try {
//       const t = computeTotals(lines, 0, { settings: settings.delivery });
//       const order = await ordersService.create({
//         order_source: "online",
//         customer: { name: form.name.trim(), phone: form.phone.trim(), address: form.address.trim(), ...(location ? { location } : {}), notes: form.notes.trim() || undefined },
//         items: lines, subtotal: t.subtotal, discount: t.discount, tax: t.tax, delivery_fee: t.deliveryFee, total: t.total,
//         payment: { method, status: "unpaid" },
//       });
//       dispatch(clearCart());
//       navigate({ to: "/order/$orderId", params: { orderId: order.id } });
//     } catch {
//       toast.error("Couldn't place your order. Please try again.");
//       setSubmitting(false);
//     }
//   };

//   const field = (key: keyof typeof form, label: string, props: React.ComponentProps<typeof Input> = {}) => (
//     <div className="space-y-1.5">
//       <Label htmlFor={key}>{label}</Label>
//       <Input id={key} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="h-11 bg-background" {...props} />
//       {errors[key] && <p className="text-sm text-destructive">{errors[key]}</p>}
//     </div>
//   );

//   return (
//     <form onSubmit={submit} className="mx-auto max-w-6xl px-4 py-10">
//       <h1 className="text-6xl">Checkout</h1>
//       <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
//         <div className="space-y-6">
//           <section className="space-y-4 rounded-2xl bg-card p-6 shadow-card">
//             <h2 className="text-3xl">Delivery details</h2>
//             {field("name", "Full name", { autoComplete: "name", maxLength: 80 })}
//             {field("phone", "Phone number", { autoComplete: "tel", inputMode: "tel", placeholder: "03001234567", maxLength: 16 })}
//             <div className="space-y-1.5">
//               <Label htmlFor="address">Delivery address</Label>
//               <Textarea id="address" value={form.address} maxLength={250} onChange={(e) => setForm({ ...form, address: e.target.value })} className="bg-background" placeholder="House, street, area, city" />
//               {errors.address && <p className="text-sm text-destructive">{errors.address}</p>}
//             </div>
//             <LocationPicker value={location} onChange={setLocation} />
//             {field("notes", "Rider notes (optional)", { maxLength: 150 })}
//           </section>
//           <section className="rounded-2xl bg-card p-6 shadow-card">
//             <h2 className="text-3xl">Payment method</h2>
//             <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
//               {paymentMethods.map((m) => (
//                 <button type="button" key={m} onClick={() => setMethod(m)} className={cn("rounded-xl border-2 px-3 py-3 text-sm font-semibold", method === m ? "border-primary bg-accent" : "border-border hover:border-primary/50")}>{m}</button>
//               ))}
//             </div>
//             <p className="mt-3 text-sm text-muted-foreground">{method === "Cash" ? "Pay the rider on delivery." : "Our team will confirm payment when your order is billed."}</p>
//           </section>
//         </div>
//         <aside className="h-fit rounded-2xl bg-card p-6 shadow-card lg:sticky lg:top-24">
//           <h2 className="mb-4 text-3xl">Your order</h2>
//           <ul className="mb-4 space-y-1 text-sm">{lines.map((l) => <li key={l.key} className="flex justify-between"><span>{l.quantity} × {l.name}</span></li>)}</ul>
//           <Summary lines={lines} />
//           <Button type="submit" variant="flame" size="xl" className="mt-6 w-full" disabled={submitting}>
//             {submitting ? <><Loader2 className="animate-spin" />Placing order…</> : "Place order"}
//           </Button>
//         </aside>
//       </div>
//     </form>
//   );
// }






















import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAppDispatch, useAppSelector } from "@/store";
import { clearCart } from "@/store/cartSlice";
import { computeTotals } from "@/lib/pricing";
import { paymentMethods, type PaymentMethod } from "@/data/menu";
import { ordersService } from "@/services/orders";
import { useWebsiteSettings } from "@/services/website";
import { Summary } from "./cart";
import { cn } from "@/lib/utils";
import { LocationPicker } from "@/components/site/LocationPicker";
import type { GeoPoint } from "@/lib/location";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Checkout — BWB" },
      { name: "description", content: "Enter delivery details and place your BWB order." },
      { property: "og:title", content: "Checkout — BWB" },
      { property: "og:description", content: "Place your order." },
    ],
  }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const lines = useAppSelector((s) => s.cart.lines);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", phone: "", address: "", notes: "" });
  const [location, setLocation] = useState<GeoPoint | null>(null);
  const [method, setMethod] = useState<PaymentMethod>("Cash");
  const [errors, setErrors] = useState<Partial<Record<"name" | "phone" | "address" | "notes", string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const { settings } = useWebsiteSettings();

  if (lines.length === 0)
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-5xl">Nothing to check out</h1>
        <Button asChild variant="flame" size="xl" className="mt-6"><Link to="/menu">Browse menu</Link></Button>
      </div>
    );

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    if (form.name.trim().length < 2) errs.name = "Please enter your name";
    if (!/^(\+92|0)3\d{2}[- ]?\d{7}$/.test(form.phone.trim())) errs.phone = "Enter a valid Pakistani mobile, e.g. 03001234567";
    if (form.address.trim().length < 8) errs.address = "Please enter a full delivery address";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSubmitting(true);
    try {
      const t = computeTotals(lines, 0, { settings: settings.delivery });
      const order = await ordersService.create({
        order_source: "online",
        customer: { name: form.name.trim(), phone: form.phone.trim(), address: form.address.trim(), ...(location ? { location } : {}), notes: form.notes.trim() || undefined },
        items: lines, subtotal: t.subtotal, discount: t.discount, tax: t.tax, delivery_fee: t.deliveryFee, total: t.total,
        payment: { method, status: "unpaid" },
      });
      dispatch(clearCart());
      navigate({ to: "/order/$orderId", params: { orderId: order.id } });
    } catch {
      toast.error("Couldn't place your order. Please try again.");
      setSubmitting(false);
    }
  };

  const field = (key: keyof typeof form, label: string, props: React.ComponentProps<typeof Input> = {}) => (
    <div className="space-y-1.5">
      <Label htmlFor={key}>{label}</Label>
      <Input id={key} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="h-11 bg-background" {...props} />
      {errors[key] && <p className="text-sm text-destructive">{errors[key]}</p>}
    </div>
  );

  return (
    <form onSubmit={submit} className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-6xl">Checkout</h1>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="space-y-4 rounded-2xl bg-card p-6 shadow-card">
            <h2 className="text-3xl">Delivery details</h2>
            {field("name", "Full name", { autoComplete: "name", maxLength: 80 })}
            {field("phone", "Phone number", { autoComplete: "tel", inputMode: "tel", placeholder: "03001234567", maxLength: 16 })}
            <div className="space-y-1.5">
              <Label htmlFor="address">Delivery address</Label>
              <Textarea id="address" value={form.address} maxLength={250} onChange={(e) => setForm({ ...form, address: e.target.value })} className="bg-background" placeholder="House, street, area, city" />
              {errors.address && <p className="text-sm text-destructive">{errors.address}</p>}
            </div>
            <LocationPicker value={location} onChange={setLocation} onAddress={(text) => { setForm((f) => (f.address.trim() ? f : { ...f, address: text })); setErrors((e) => ({ ...e, address: "" })); }} />
            {field("notes", "Rider notes (optional)", { maxLength: 150 })}
          </section>
          <section className="rounded-2xl bg-card p-6 shadow-card">
            <h2 className="text-3xl">Payment method</h2>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
              {paymentMethods.map((m) => (
                <button type="button" key={m} onClick={() => setMethod(m)} className={cn("rounded-xl border-2 px-3 py-3 text-sm font-semibold", method === m ? "border-primary bg-accent" : "border-border hover:border-primary/50")}>{m}</button>
              ))}
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{method === "Cash" ? "Pay the rider on delivery." : "Our team will confirm payment when your order is billed."}</p>
          </section>
        </div>
        <aside className="h-fit rounded-2xl bg-card p-6 shadow-card lg:sticky lg:top-24">
          <h2 className="mb-4 text-3xl">Your order</h2>
          <ul className="mb-4 space-y-1 text-sm">{lines.map((l) => <li key={l.key} className="flex justify-between"><span>{l.quantity} × {l.name}</span></li>)}</ul>
          <Summary lines={lines} />
          <Button type="submit" variant="flame" size="xl" className="mt-6 w-full" disabled={submitting}>
            {submitting ? <><Loader2 className="animate-spin" />Placing order…</> : "Place order"}
          </Button>
        </aside>
      </div>
    </form>
  );
}

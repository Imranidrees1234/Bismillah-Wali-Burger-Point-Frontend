import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppDispatch, useAppSelector } from "@/store";
import { removeLine, setQuantity } from "@/store/cartSlice";
import { computeTotals, formatPKR } from "@/lib/pricing";
import { useWebsiteSettings } from "@/services/website";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Your Cart — BWB" },
      { name: "description", content: "Review your BWB order before checkout." },
      { property: "og:title", content: "Your Cart — BWB" },
      { property: "og:description", content: "Review your order before checkout." },
    ],
  }),
  component: CartPage,
});

export function Summary({ lines }: { lines: Parameters<typeof computeTotals>[0] }) {
  const { settings } = useWebsiteSettings();
  const t = computeTotals(lines, 0, { settings: settings.delivery });
  const row = (k: string, v: string) => <div className="flex justify-between text-sm"><span className="text-muted-foreground">{k}</span><span>{v}</span></div>;
  return (
    <div className="space-y-2">
      {row("Subtotal", formatPKR(t.subtotal))}
      {row("Delivery", t.deliveryFee ? formatPKR(t.deliveryFee) : "Free")}
      <div className="flex justify-between border-t pt-3 text-lg font-bold"><span>Total</span><span>{formatPKR(t.total)}</span></div>
    </div>
  );
}

function CartPage() {
  const lines = useAppSelector((s) => s.cart.lines);
  const dispatch = useAppDispatch();

  if (lines.length === 0)
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <ShoppingBag className="mx-auto h-16 w-16 text-muted-foreground" />
        <h1 className="mt-4 text-5xl">Your cart is empty</h1>
        <p className="mt-2 text-muted-foreground">Add something delicious to get started.</p>
        <Button asChild variant="flame" size="xl" className="mt-6"><Link to="/menu">Browse menu</Link></Button>
      </div>
    );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-6xl">Your cart</h1>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
        <ul className="space-y-3">
          {lines.map((l) => (
            <li key={l.key} className="flex gap-4 rounded-2xl bg-card p-4 shadow-card">
              <img src={l.image} alt={l.name} className="h-24 w-24 rounded-xl object-cover" />
              <div className="flex-1">
                <div className="flex justify-between gap-2"><p className="font-display text-2xl leading-none">{l.name}</p><p className="font-bold">{formatPKR(l.unitPrice * l.quantity)}</p></div>
                <p className="mt-1 text-sm text-muted-foreground">{l.sizeName}{l.addOns.length > 0 && ` · ${l.addOns.map((a) => a.name).join(", ")}`}</p>
                {l.instructions && <p className="text-sm italic text-muted-foreground">“{l.instructions}”</p>}
                <div className="mt-3 flex items-center gap-3">
                  <div className="flex items-center rounded-full border">
                    <button aria-label="Decrease" onClick={() => dispatch(setQuantity({ key: l.key, quantity: l.quantity - 1 }))} className="p-2"><Minus className="h-3 w-3" /></button>
                    <span className="w-6 text-center text-sm font-bold">{l.quantity}</span>
                    <button aria-label="Increase" onClick={() => dispatch(setQuantity({ key: l.key, quantity: l.quantity + 1 }))} className="p-2"><Plus className="h-3 w-3" /></button>
                  </div>
                  <button onClick={() => dispatch(removeLine(l.key))} className="flex items-center gap-1 text-sm text-destructive"><Trash2 className="h-4 w-4" />Remove</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <aside className="h-fit rounded-2xl bg-card p-6 shadow-card lg:sticky lg:top-24">
          <h2 className="mb-4 text-3xl">Summary</h2>
          <Summary lines={lines} />
          <Button asChild variant="flame" size="xl" className="mt-6 w-full"><Link to="/checkout">Checkout</Link></Button>
          <Link to="/menu" className="mt-3 block text-center text-sm font-semibold text-primary">Add more items</Link>
        </aside>
      </div>
    </div>
  );
}

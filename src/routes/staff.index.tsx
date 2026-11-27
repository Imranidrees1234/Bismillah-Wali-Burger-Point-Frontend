import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Minus, Plus, Trash2, Loader2, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { fromPrice, sizePrice, type Product } from "@/data/menu";
import { useCategories } from "@/services/categories";
import { useCatalog } from "@/services/products";
import { computeTotals, formatPKR, unitPrice, type CartLine } from "@/lib/pricing";
import { ordersService } from "@/services/orders";
import { useAppSelector } from "@/store";
import { getErrorMessage } from "@/lib/error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/staff/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "New Order — BWB Staff" },
      { name: "description", content: "Take an in-shop order." },
      { property: "og:title", content: "New Order — BWB Staff" },
      { property: "og:description", content: "In-shop order taking." },
    ],
  }),
  component: NewOrder,
});

function NewOrder() {
  const user = useAppSelector((s) => s.auth.user);
  const qc = useQueryClient();
  const navigate = useNavigate();
  const catalog = useCatalog();
  const categories = useCategories();
  const [cat, setCat] = useState("all");
  const [picking, setPicking] = useState<Product | null>(null);
  const [lines, setLines] = useState<CartLine[]>([]);
  const [review, setReview] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [table, setTable] = useState("");
  const [orderError, setOrderError] = useState("");
  const totals = computeTotals(lines, 0, { delivery: false });
  const count = lines.reduce((s, l) => s + l.quantity, 0);

  const add = (line: CartLine) => setLines((ls) => {
    const same = ls.find((l) => l.key === line.key);
    return same ? ls.map((l) => (l === same ? { ...l, quantity: l.quantity + line.quantity } : l)) : [...ls, line];
  });
  const qty = (key: string, d: number) => setLines((ls) => ls.flatMap((l) => (l.key !== key ? [l] : l.quantity + d > 0 ? [{ ...l, quantity: l.quantity + d }] : [])));

  const submit = useMutation({
    mutationFn: () => {
      setOrderError("");
      return ordersService.create({
        order_source: "physical",
        customer: { name: name.trim() || "Walk-in Customer", phone: phone.trim(), notes: table.trim() ? `Table/Token ${table.trim()}` : undefined },
        items: lines, subtotal: totals.subtotal, discount: 0, tax: totals.tax, delivery_fee: 0, total: totals.total,
        payment: { method: "Cash", status: "unpaid" },
        created_by: user?.id,
      });
    },
    onSuccess: (o) => {
      toast.success(`Order ${o.order_number} sent for billing`);
      setLines([]); setName(""); setPhone(""); setTable(""); setReview(false); setOrderError("");
      qc.invalidateQueries({ queryKey: ["orders"] });
      navigate({ to: "/staff/orders" });
    },
    onError: (error) => {
      const msg = getErrorMessage(error, "Couldn't create the order. Try again.");
      setOrderError(msg);
      toast.error(msg);
    },
  });

  const list = catalog.filter((p) => cat === "all" || p.categoryId === cat);
  return (
    <div className="p-4">
      <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4">
        {[{ id: "all", name: "All" }, ...categories].map((c) => (
          <button key={c.id} onClick={() => setCat(c.id)} className={cn("shrink-0 rounded-full px-4 py-2 text-sm font-semibold", cat === c.id ? "bg-primary text-primary-foreground" : "bg-card")}>{c.name}</button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {list.map((p) => (
          <button key={p.id} disabled={!p.available} onClick={() => setPicking(p)} className="overflow-hidden rounded-xl bg-card text-left shadow-card disabled:opacity-40">
            <img src={p.image} alt={p.name} className="aspect-4/3 w-full object-cover" />
            <div className="p-2.5"><p className="text-sm font-semibold leading-tight">{p.name}</p><p className="text-sm text-primary">{p.available ? formatPKR(fromPrice(p)) : "Sold out"}</p></div>
          </button>
        ))}
      </div>

      {count > 0 && (
        <button onClick={() => setReview(true)} className="fixed inset-x-4 bottom-20 z-30 mx-auto flex max-w-[calc(42rem-2rem)] items-center justify-between rounded-xl bg-primary px-4 py-3.5 font-semibold text-primary-foreground shadow-card">
          <span className="flex items-center gap-2"><ShoppingBag className="h-5 w-5" />{count} item{count > 1 ? "s" : ""}</span><span>Review · {formatPKR(totals.total)}</span>
        </button>
      )}

      <ItemSheet product={picking} onClose={() => setPicking(null)} onAdd={(l) => { add(l); setPicking(null); }} />

      <Sheet open={review} onOpenChange={(open) => { setReview(open); if (!open) setOrderError(""); }}>
        <SheetContent side="bottom" className="max-h-[90vh] overflow-y-auto rounded-t-2xl">
          <SheetHeader><SheetTitle className="text-3xl">Order review</SheetTitle></SheetHeader>
          <div className="space-y-3 px-4 pb-6">
            {lines.map((l) => (
              <div key={l.key} className="flex items-center gap-3">
                <div className="min-w-0 flex-1"><p className="font-semibold">{l.name}</p><p className="text-xs text-muted-foreground">{[l.sizeName, ...l.addOns.map((a) => a.name)].join(" · ")}</p><p className="text-sm">{formatPKR(l.unitPrice * l.quantity)}</p></div>
                <Button size="icon" variant="outline" aria-label="Less" onClick={() => qty(l.key, -1)}>{l.quantity === 1 ? <Trash2 /> : <Minus />}</Button>
                <span className="w-6 text-center font-semibold">{l.quantity}</span>
                <Button size="icon" variant="outline" aria-label="More" onClick={() => qty(l.key, 1)}><Plus /></Button>
              </div>
            ))}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="col-span-2 space-y-1"><Label htmlFor="cname">Customer name (optional)</Label><Input id="cname" value={name} onChange={(e) => setName(e.target.value)} placeholder="Walk-in Customer" className="h-11" /></div>
              <div className="space-y-1"><Label htmlFor="cphone">Phone (optional)</Label><Input id="cphone" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="h-11" /></div>
              <div className="space-y-1"><Label htmlFor="ctable">Table / token</Label><Input id="ctable" value={table} onChange={(e) => setTable(e.target.value)} className="h-11" /></div>
            </div>
            <div className="space-y-1 rounded-xl bg-muted p-3 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatPKR(totals.subtotal)}</span></div>
              
              <div className="flex justify-between text-base font-bold"><span>Total</span><span>{formatPKR(totals.total)}</span></div>
            </div>
            <p className="text-xs text-muted-foreground">The order goes to the counter as "Pending Billing". Payment is taken by the admin.</p>
            {orderError && <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{orderError}</p>}
            <Button variant="flame" size="xl" className="w-full" disabled={!lines.length || submit.isPending} onClick={() => submit.mutate()}>
              {submit.isPending ? <><Loader2 className="animate-spin" />Sending…</> : "Send to billing"}
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

function ItemSheet({ product, onClose, onAdd }: { product: Product | null; onClose: () => void; onAdd: (l: CartLine) => void }) {
  return (
    <Sheet open={!!product} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="bottom" className="max-h-[90vh] overflow-y-auto rounded-t-2xl">
        {product && <ItemForm key={product.id} product={product} onAdd={onAdd} />}
      </SheetContent>
    </Sheet>
  );
}

function ItemForm({ product, onAdd }: { product: Product; onAdd: (l: CartLine) => void }) {
  const [sizeId, setSizeId] = useState(product.sizes[0]?.id ?? "");
  const [addOnIds, setAddOnIds] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const size = product.sizes.find((s) => s.id === sizeId) ?? { id: "", name: "Regular", price: product.basePrice };
  const addOns = product.addOns.filter((a) => addOnIds.includes(a.id));
  const price = unitPrice(sizePrice(product, sizeId), addOns);
  const opt = (on: boolean) => cn("flex justify-between rounded-lg border px-3 py-3 text-sm", on ? "border-primary bg-primary/10 font-semibold" : "");
  return (
    <>
      <SheetHeader><SheetTitle className="text-3xl">{product.name}</SheetTitle></SheetHeader>
      <div className="space-y-4 px-4 pb-6">
        {product.sizes.length > 0 && <div className="grid gap-2">{product.sizes.map((s) => <button key={s.id} onClick={() => setSizeId(s.id)} className={opt(s.id === sizeId)}><span>{s.name}</span><span>{formatPKR(s.price)}</span></button>)}</div>}
        {product.addOns.length > 0 && <div className="grid gap-2"><p className="text-sm font-semibold">Add-ons</p>{product.addOns.map((a) => { const on = addOnIds.includes(a.id); return <button key={a.id} onClick={() => setAddOnIds((ids) => (on ? ids.filter((i) => i !== a.id) : [...ids, a.id]))} className={opt(on)}><span>{a.name}</span><span>+{formatPKR(a.price)}</span></button>; })}</div>}
        <div className="flex items-center justify-center gap-4">
          <Button size="icon" variant="outline" aria-label="Less" onClick={() => setQuantity((q) => Math.max(1, q - 1))}><Minus /></Button>
          <span className="w-8 text-center text-xl font-bold">{quantity}</span>
          <Button size="icon" variant="outline" aria-label="More" onClick={() => setQuantity((q) => q + 1)}><Plus /></Button>
        </div>
        <Button variant="flame" size="xl" className="w-full" onClick={() => onAdd({ key: [product.id, sizeId, ...[...addOnIds].sort()].join("|"), productId: product.id, name: product.name, image: product.image, sizeId, sizeName: size.name, addOns, unitPrice: price, quantity })}>
          Add · {formatPKR(price * quantity)}
        </Button>
      </div>
    </>
  );
}
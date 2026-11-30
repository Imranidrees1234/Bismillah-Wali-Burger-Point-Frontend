import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Minus, Plus, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { fromPrice, sizePrice, type Product } from "@/data/menu";
import { useCatalog } from "@/services/products";
import { ordersService } from "@/services/orders";
import { computeTotals, formatPKR, unitPrice, type CartLine } from "@/lib/pricing";
import { getErrorMessage } from "@/lib/error";
import type { Order } from "@/types/order";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

/** Edit customer details and items of an open order. Used by staff (own orders) and admin (all orders). */
export function EditOrderSheet({ order, onClose }: { order: Order | null; onClose: () => void }) {
  return (
    <Sheet open={!!order} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="bottom" className="max-h-[92vh] overflow-y-auto rounded-t-2xl">
        {order && <EditForm key={order.id} order={order} onClose={onClose} />}
      </SheetContent>
    </Sheet>
  );
}

function EditForm({ order, onClose }: { order: Order; onClose: () => void }) {
  const qc = useQueryClient();
  const catalog = useCatalog();
  const online = order.order_source === "online";
  const [lines, setLines] = useState<CartLine[]>(order.items.map((i) => ({ ...i, addOns: [...(i.addOns ?? [])] })));
  const [name, setName] = useState(order.customer.name);
  const [phone, setPhone] = useState(order.customer.phone === "000" ? "" : order.customer.phone);
  const [address, setAddress] = useState(order.customer.address ?? "");
  const [notes, setNotes] = useState(order.customer.notes ?? "");
  const [picking, setPicking] = useState<Product | null>(null);
  const [error, setError] = useState("");
  const [showMenu, setShowMenu] = useState(false);
  const [query, setQuery] = useState("");

  const totals = computeTotals(lines, order.discount, { delivery: online });
  const qty = (key: string, d: number) =>
    setLines((ls) => ls.flatMap((l) => (l.key !== key ? [l] : l.quantity + d > 0 ? [{ ...l, quantity: Math.min(50, l.quantity + d) }] : [])));
  const add = (line: CartLine) =>
    setLines((ls) => {
      const same = ls.find((l) => l.key === line.key);
      return same ? ls.map((l) => (l === same ? { ...l, quantity: Math.min(50, l.quantity + line.quantity) } : l)) : [...ls, line];
    });

  const save = useMutation({
    mutationFn: () => {
      setError("");
      return ordersService.edit(order.id, {
        customer: {
          name: name.trim() || "Walk-in Customer",
          phone: phone.trim(),
          ...(address.trim() ? { address: address.trim() } : {}),
          ...(notes.trim() ? { notes: notes.trim() } : {}),
        },
        items: lines,
      });
    },
    onSuccess: () => {
      toast.success(`Order ${order.order_number} updated`);
      qc.invalidateQueries({ queryKey: ["orders"] });
      onClose();
    },
    onError: (e) => {
      const msg = getErrorMessage(e, "Couldn't update the order. Try again.");
      setError(msg);
      toast.error(msg);
    },
  });

  return (
    <>
      <SheetHeader><SheetTitle className="text-3xl">Edit order {order.order_number}</SheetTitle></SheetHeader>
      <div className="space-y-4 px-4 pb-6">
        <div className="space-y-3">
          {lines.map((l) => (
            <div key={l.key} className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{l.name}</p>
                <p className="text-xs text-muted-foreground">{[l.sizeName, ...(l.addOns ?? []).map((a) => a.name)].filter(Boolean).join(" · ")}</p>
                <p className="text-sm">{formatPKR(l.unitPrice * l.quantity)}</p>
              </div>
              <Button type="button" size="icon" variant="outline" aria-label="Less" onClick={() => qty(l.key, -1)}>{l.quantity === 1 ? <Trash2 /> : <Minus />}</Button>
              <span className="w-6 text-center font-semibold">{l.quantity}</span>
              <Button type="button" size="icon" variant="outline" aria-label="More" onClick={() => qty(l.key, 1)}><Plus /></Button>
            </div>
          ))}
          {lines.length === 0 && <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">An order needs at least one item.</p>}
        </div>

        {!picking && (
          <div className="space-y-2">
            {!showMenu ? (
              <Button type="button" variant="outline" className="w-full" onClick={() => setShowMenu(true)}><Plus />Add another item</Button>
            ) : (
              <div className="space-y-2 rounded-xl border p-3">
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
                    <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search item…" className="h-11 pl-9" autoFocus />
                  </div>
                  <Button type="button" size="icon" variant="ghost" aria-label="Close item list" onClick={() => { setShowMenu(false); setQuery(""); }}><X /></Button>
                </div>
                <div className="max-h-64 space-y-1.5 overflow-y-auto">
                  {catalog
                    .filter((p) => p.available && p.name.toLowerCase().includes(query.trim().toLowerCase()))
                    .map((p) => (
                      <button
                        type="button"
                        key={p.id}
                        onClick={() => { setPicking(p); setShowMenu(false); setQuery(""); }}
                        className="flex w-full items-start justify-between gap-3 rounded-lg border px-3 py-2.5 text-left text-sm hover:bg-muted/50"
                      >
                        <span className="min-w-0 flex-1 break-words font-medium leading-snug">{p.name}</span>
                        <span className="shrink-0 whitespace-nowrap text-primary">{formatPKR(fromPrice(p))}</span>
                      </button>
                    ))}
                  {catalog.filter((p) => p.available && p.name.toLowerCase().includes(query.trim().toLowerCase())).length === 0 && (
                    <p className="py-4 text-center text-sm text-muted-foreground">No item found.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
        {picking && <ItemPicker key={picking.id} product={picking} onCancel={() => setPicking(null)} onAdd={(l) => { add(l); setPicking(null); }} />}

        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2 space-y-1"><Label htmlFor="edit-name">Customer name</Label><Input id="edit-name" value={name} onChange={(e) => setName(e.target.value)} className="h-11" /></div>
          <div className="space-y-1"><Label htmlFor="edit-phone">Phone{online ? "" : " (optional)"}</Label><Input id="edit-phone" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="h-11" /></div>
          <div className="space-y-1"><Label htmlFor="edit-notes">{online ? "Notes" : "Table / token note"}</Label><Input id="edit-notes" value={notes} onChange={(e) => setNotes(e.target.value)} className="h-11" /></div>
          {online && <div className="col-span-2 space-y-1"><Label htmlFor="edit-address">Delivery address</Label><Input id="edit-address" value={address} onChange={(e) => setAddress(e.target.value)} className="h-11" /></div>}
        </div>

        <div className="space-y-1 rounded-xl bg-muted p-3 text-sm">
          <div className="flex justify-between"><span>Subtotal</span><span>{formatPKR(totals.subtotal)}</span></div>
          {order.discount > 0 && <div className="flex justify-between"><span>Discount</span><span>−{formatPKR(Math.min(order.discount, totals.subtotal))}</span></div>}
          {online && <div className="flex justify-between"><span>Delivery</span><span>{formatPKR(totals.deliveryFee)}</span></div>}
          <div className="flex justify-between text-base font-bold"><span>Total</span><span>{formatPKR(totals.total)}</span></div>
          {online && <p className="text-xs text-muted-foreground">Delivery fee is recalculated on the server using the current delivery settings.</p>}
        </div>

        {error && <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
        <div className="grid grid-cols-2 gap-3">
          <Button type="button" variant="outline" size="xl" onClick={onClose}>Cancel</Button>
          <Button type="button" variant="flame" size="xl" disabled={!lines.length || save.isPending} onClick={() => save.mutate()}>
            {save.isPending ? <><Loader2 className="animate-spin" />Saving…</> : "Save changes"}
          </Button>
        </div>
      </div>
    </>
  );
}

function ItemPicker({ product, onAdd, onCancel }: { product: Product; onAdd: (l: CartLine) => void; onCancel: () => void }) {
  const [sizeId, setSizeId] = useState(product.sizes[0]?.id ?? "");
  const [addOnIds, setAddOnIds] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const size = product.sizes.find((s) => s.id === sizeId) ?? { id: "", name: "Regular", price: product.basePrice };
  const addOns = product.addOns.filter((a) => addOnIds.includes(a.id));
  const price = unitPrice(sizePrice(product, sizeId), addOns);
  const opt = (on: boolean) => cn("flex justify-between rounded-lg border px-3 py-3 text-sm", on ? "border-primary bg-primary/10 font-semibold" : "");
  return (
    <div className="space-y-3 rounded-xl border p-3">
      <p className="font-semibold">{product.name}</p>
      {product.sizes.length > 0 && <div className="grid gap-2">{product.sizes.map((s) => <button type="button" key={s.id} onClick={() => setSizeId(s.id)} className={opt(s.id === sizeId)}><span>{s.name}</span><span>{formatPKR(s.price)}</span></button>)}</div>}
      {product.addOns.length > 0 && <div className="grid gap-2">{product.addOns.map((a) => { const on = addOnIds.includes(a.id); return <button type="button" key={a.id} onClick={() => setAddOnIds((ids) => (on ? ids.filter((i) => i !== a.id) : [...ids, a.id]))} className={opt(on)}><span>{a.name}</span><span>+{formatPKR(a.price)}</span></button>; })}</div>}
      <div className="flex items-center justify-center gap-4">
        <Button type="button" size="icon" variant="outline" aria-label="Less" onClick={() => setQuantity((q) => Math.max(1, q - 1))}><Minus /></Button>
        <span className="w-8 text-center text-xl font-bold">{quantity}</span>
        <Button type="button" size="icon" variant="outline" aria-label="More" onClick={() => setQuantity((q) => Math.min(50, q + 1))}><Plus /></Button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="button" variant="flame" onClick={() => onAdd({ key: [product.id, sizeId, ...[...addOnIds].sort()].join("|"), productId: product.id, name: product.name, image: product.image, sizeId, sizeName: size.name, addOns, unitPrice: price, quantity })}>Add · {formatPKR(price * quantity)}</Button>
      </div>
    </div>
  );
}

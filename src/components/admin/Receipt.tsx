import { useState } from "react";
import { Printer } from "lucide-react";
import { restaurant } from "@/data/menu";
import { team } from "@/data/team";
import { useCatalog } from "@/services/products";
import { formatPKR } from "@/lib/pricing";
import type { Order } from "@/types/order";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export type PaperWidth = 58 | 80;

function ReceiptBody({ order, width }: { order: Order; width: PaperWidth }) {
  const catalog = useCatalog();
  const row = "flex justify-between gap-2";
  const staff = order.created_by ? team.find((t) => t.id === order.created_by)?.name : undefined;

  return (
    <div className={cn("receipt-print mx-auto bg-card p-3 font-mono text-foreground", width === 58 ? "text-[10px]" : "text-xs")} style={{ width: `${width}mm` }}>
      <div className="text-center"><p className="text-sm font-bold">{restaurant.name}</p><p>{restaurant.fullName}</p><p>{restaurant.address}</p><p>{restaurant.phone}</p></div>
      <div className="my-2 border-t border-dashed border-foreground" />
      <div className={row}><span>Order</span><span>{order.order_number}</span></div>
      <div className={row}><span>Date</span><span>{new Date(order.billed_at ?? order.created_at).toLocaleString("en-PK", { dateStyle: "short", timeStyle: "short" })}</span></div>
      <div className={row}><span>Type</span><span>{order.order_source === "online" ? "Online" : "In-shop"}</span></div>
      <div className={row}><span>Customer</span><span className="text-right">{order.customer.name}</span></div>
      {order.customer.notes && <p>{order.customer.notes}</p>}
      {staff && <div className={row}><span>Staff</span><span>{staff}</span></div>}
      <div className="my-2 border-t border-dashed border-foreground" />

      {order.items.map((i) => {
        const product = catalog.find((p) => p.id === i.productId);
        const matchedSize = product?.sizes.find((s) => s.id === i.sizeId);
        const addOnsTotal = i.addOns.reduce((sum, a) => sum + (a.price ?? 0), 0);
        const sizePrice = matchedSize?.price ?? Math.max(0, i.unitPrice - addOnsTotal);

        return (
          <div key={i.key} className="mb-1.5">
            <div className={row}>
              <span>{i.quantity}x {i.name}</span>
            </div>

            {i.sizeName && (
              <div className={cn(row, "pl-3 opacity-75")}>
                <span>Size: {i.sizeName}</span>
                <span>{formatPKR(sizePrice)}</span>
              </div>
            )}

            {i.addOns.length > 0 && (
              <div className="pl-3 opacity-75">
                {i.addOns.map((a) => (
                  <div key={a.id} className={row}>
                    <span>+ {a.name}</span>
                    <span>{a.price > 0 ? `+${formatPKR(a.price)}` : formatPKR(0)}</span>
                  </div>
                ))}
              </div>
            )}

            {i.instructions && (
              <p className="pl-3 italic opacity-70">{i.instructions}</p>
            )}
          </div>
        );
      })}

      <div className="my-2 border-t border-dashed border-foreground" />
      <div className={row}><span>Subtotal</span><span>{formatPKR(order.subtotal)}</span></div>
      {order.discount > 0 && <div className={row}><span>Discount</span><span>-{formatPKR(order.discount)}</span></div>}
      {order.tax > 0 && <div className={row}><span>Tax</span><span>{formatPKR(order.tax)}</span></div>}
      {order.delivery_fee > 0 && <div className={row}><span>Delivery</span><span>{formatPKR(order.delivery_fee)}</span></div>}
      <div className={cn(row, "text-sm font-bold")}><span>TOTAL</span><span>{formatPKR(order.total)}</span></div>
      <div className={row}><span>Payment</span><span>{order.payment.method} · {order.payment.status === "paid" ? "PAID" : "UNPAID"}</span></div>
      {order.payment.received != null && <><div className={row}><span>Received</span><span>{formatPKR(order.payment.received)}</span></div><div className={row}><span>Change</span><span>{formatPKR(Math.max(0, order.payment.received - order.total))}</span></div></>}
      <div className="my-2 border-t border-dashed border-foreground" />
      <p className="text-center">Thank you! Come again.</p>
    </div>
  );
}

export function ReceiptDialog({ order, onClose }: { order: Order | null; onClose: () => void }) {
  const [width, setWidth] = useState<PaperWidth>(80);
  const print = () => {
    const style = document.createElement("style");
    style.textContent = `@page { size: ${width}mm auto; margin: 0 }`;
    document.head.appendChild(style);
    document.body.classList.add("printing-receipt");
    window.print();
    document.body.classList.remove("printing-receipt");
    style.remove();
  };
  return (
    <Dialog open={!!order} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-sm">
        <DialogHeader><DialogTitle>Receipt</DialogTitle></DialogHeader>
        <div className="flex gap-2">
          {([58, 80] as const).map((w) => <Button key={w} size="sm" variant={width === w ? "flame" : "outline"} className={width === w ? "" : "text-foreground"} onClick={() => setWidth(w)}>{w}mm</Button>)}
          <Button size="sm" className="ml-auto" onClick={print}><Printer />Print</Button>
        </div>
        <div className="rounded-lg bg-muted p-3">{order && <ReceiptBody order={order} width={width} />}</div>
      </DialogContent>
    </Dialog>
  );
}
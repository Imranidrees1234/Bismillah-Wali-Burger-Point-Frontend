import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { ordersService } from "@/services/orders";
import { paymentMethods, type PaymentMethod } from "@/data/menu";
import { billTotals, changeDue } from "@/lib/billing";
import { getErrorMessage } from "@/lib/error";
import { formatPKR } from "@/lib/pricing";
import { useAppSelector } from "@/store";
import type { Order } from "@/types/order";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

/** Discount, totals, payment method and the "Bill, pay later" / "Paid & print" buttons for one order. */
export function BillPanel({ order, onDone }: { order: Order; onDone: (id: string) => void }) {
  const qc = useQueryClient();
  const user = useAppSelector((s) => s.auth.user);
  const billed = order.status === "billed";
  const [discount, setDiscount] = useState(String(order.discount || ""));
  const [method, setMethod] = useState<PaymentMethod>(order.payment.method);
  const [received, setReceived] = useState("");
  const t = billed ? { discount: order.discount, tax: order.tax, total: order.total } : billTotals(order, Number(discount));
  const cash = method === "Cash";
  const change = changeDue(t.total, Number(received));

  const m = useMutation({
    mutationFn: (pay: boolean) => ordersService.update(order.id, {
      ...t,
      status: pay ? "completed" : "billed",
      payment: { method, status: pay ? "paid" : "unpaid", received: pay && cash ? Number(received) : undefined },
      billed_by: order.billed_by ?? user?.id,
      billed_at: order.billed_at ?? new Date().toISOString(),
    }),
    onSuccess: async (_, pay) => {
      toast.success(pay ? `${order.order_number} paid` : `${order.order_number} billed`);
      await qc.invalidateQueries({ queryKey: ["orders"] });
      onDone(order.id);
    },
    onError: (error) => toast.error(getErrorMessage(error, "Couldn't save the bill")),
  });

  const row = "flex justify-between";
  return (
    <div className="space-y-4">
      {!billed && <div className="space-y-1"><Label htmlFor={`disc-${order.id}`}>Discount (Rs.)</Label><Input id={`disc-${order.id}`} type="number" min={0} value={discount} onChange={(e) => setDiscount(e.target.value)} placeholder="0" /></div>}
      <div className="space-y-1">
        <div className={row}><span>Subtotal</span><span>{formatPKR(order.subtotal)}</span></div>
        {t.discount > 0 && <div className={row}><span>Discount</span><span>−{formatPKR(t.discount)}</span></div>}
        {t.tax > 0 && <div className={row}><span>Tax</span><span>{formatPKR(t.tax)}</span></div>}
        {order.delivery_fee > 0 && <div className={row}><span>Delivery</span><span>{formatPKR(order.delivery_fee)}</span></div>}
        <div className={cn(row, "text-lg font-bold")}><span>Total</span><span>{formatPKR(t.total)}</span></div>
      </div>
      <div className="space-y-2">
        <Label>How does the customer pay?</Label>
        <div className="flex flex-wrap gap-2">{paymentMethods.map((p) => <button key={p} onClick={() => setMethod(p)} className={cn("rounded-full border px-3 py-1.5 text-sm font-medium", method === p && "border-primary bg-primary text-primary-foreground")}>{p}</button>)}</div>
      </div>
      {cash && (
        <div className="space-y-1">
          <Label htmlFor={`recv-${order.id}`}>Cash received (Rs.)</Label>
          <Input id={`recv-${order.id}`} type="number" min={0} value={received} onChange={(e) => setReceived(e.target.value)} placeholder={String(t.total)} />
          {received && <p className={cn("font-semibold", change === null ? "text-destructive" : "text-primary")}>{change === null ? `Short by ${formatPKR(t.total - Number(received))}` : `Change: ${formatPKR(change)}`}</p>}
        </div>
      )}
      <p className="text-xs text-muted-foreground">{billed ? "Press \"Paid & print\" after you receive the money." : "\"Paid & print\" = customer pays now. \"Bill, pay later\" = save the bill and take payment afterwards."}</p>
      <div className="flex gap-2">
        {!billed && <Button variant="outline" className="flex-1" disabled={m.isPending} onClick={() => m.mutate(false)}>Bill, pay later</Button>}
        <Button variant="flame" className="flex-1" disabled={m.isPending || (cash && change === null)} onClick={() => m.mutate(true)}>{m.isPending ? <Loader2 className="animate-spin" /> : "Paid & print"}</Button>
      </div>
    </div>
  );
}

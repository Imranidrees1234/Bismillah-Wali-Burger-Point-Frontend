import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Bell, CheckCheck, Globe, Store } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { notificationsService, type OrderAlert, type AlertConnection } from "@/services/notifications";
import { formatPKR } from "@/lib/pricing";
import { cn } from "@/lib/utils";

const connectionLabel: Record<AlertConnection, string> = { live: "Live", connecting: "Connecting…", disconnected: "Disconnected", unconfigured: "Not connected" };

export function OrderNotifications({ userId }: { userId: string }) {
  const qc = useQueryClient();
  const [alerts, setAlerts] = useState<OrderAlert[]>([]);
  const [readIds, setReadIds] = useState<string[]>([]);
  const [connection, setConnection] = useState<AlertConnection>("connecting");
  const [open, setOpen] = useState(false);
  useEffect(() => notificationsService.subscribe(userId, (list, reads) => { setAlerts(list); setReadIds(reads); }, (alert) => {
    qc.invalidateQueries({ queryKey: ["orders"] });
    toast.success(`New ${alert.order_source === "online" ? "online" : "in-shop"} order · ${alert.order_number}`, { description: `${alert.customer_name} · ${formatPKR(alert.total)}`, action: { label: "Notifications", onClick: () => setOpen(true) } });
  }, setConnection), [userId, qc]);
  const unread = alerts.filter((a) => !readIds.includes(a.id)).length;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild><Button variant="ghost" size="icon" className="relative shrink-0" aria-label={`Notifications, ${unread} unread`} title="Order notifications"><Bell />{unread > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-xs font-bold text-primary-foreground">{unread > 99 ? "99+" : unread}</span>}</Button></PopoverTrigger>
      <PopoverContent align="end" className="w-[min(380px,calc(100vw-24px))] p-0">
        <div className="flex items-center justify-between border-b p-4"><div><h2 className="text-2xl">Notifications</h2><p className={cn("text-xs", connection === "live" ? "text-success" : "text-muted-foreground")}>{connectionLabel[connection]}</p></div><Button variant="ghost" size="icon" aria-label="Mark all notifications read" title="Mark all read" disabled={!unread} onClick={() => notificationsService.markRead(userId, alerts.map((a) => a.id))}><CheckCheck /></Button></div>
        <div className="max-h-96 overflow-y-auto">
          {!alerts.length && <div className="px-5 py-10 text-center text-sm text-muted-foreground"><Bell className="mx-auto mb-3 h-6 w-6" />No new orders yet</div>}
          {alerts.map((a) => {
            const Icon = a.order_source === "online" ? Globe : Store;
            const unreadAlert = !readIds.includes(a.id);
            return <Button key={a.id} asChild variant="ghost" className={cn("h-auto w-full justify-start whitespace-normal rounded-none border-b p-4 text-left last:border-0", unreadAlert && "bg-accent/40")}><Link to="/admin/orders" search={{ orderId: a.id }} onClick={() => { notificationsService.markRead(userId, [a.id]); setOpen(false); }}><Icon className="self-start text-primary" /><span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-2"><span className="font-semibold">{a.order_number}</span>{unreadAlert && <span className="h-2 w-2 shrink-0 rounded-full bg-primary" />}</span><span className="block text-xs text-muted-foreground">{a.order_source === "online" ? "Online" : "In-shop"} · {a.customer_name}</span><span className="mt-1 flex flex-wrap justify-between gap-1 text-xs"><span className="font-semibold">{formatPKR(a.total)}</span><time dateTime={a.created_at} className="text-muted-foreground">{new Date(a.created_at).toLocaleString("en-PK", { dateStyle: "short", timeStyle: "short" })}</time></span></span></Link></Button>;
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
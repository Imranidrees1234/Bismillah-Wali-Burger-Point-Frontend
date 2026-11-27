import type { ReactNode } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function Panel({ title, action, children, className }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-2xl border bg-card p-5", className)}>
      <div className="mb-4 flex items-center justify-between gap-2"><h2 className="font-sans text-base font-bold tracking-normal">{title}</h2>{action}</div>
      {children}
    </section>
  );
}

export function StatCard({ label, value, hint, icon, tone = "default" }: { label: string; value: string | number; hint?: string; icon: ReactNode; tone?: "default" | "primary" | "success" | "danger" | "ink" }) {
  const toneCls = { default: "bg-muted text-foreground", primary: "bg-primary/10 text-primary", success: "bg-success/15 text-success", danger: "bg-destructive/10 text-destructive", ink: "bg-ink text-ink-foreground" }[tone];
  return (
    <div className="flex items-start gap-4 rounded-2xl border bg-card p-5">
      <span className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-xl", toneCls)}>{icon}</span>
      <div className="min-w-0">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="truncate text-2xl font-bold">{value}</p>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
    </div>
  );
}

export function LoadingState() {
  return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
}
export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="rounded-2xl border bg-card py-16 text-center">
      <AlertTriangle className="mx-auto h-8 w-8 text-destructive" />
      <p className="mt-2 font-semibold">Couldn't load orders</p>
      <button onClick={onRetry} className="mt-3 text-sm font-semibold text-primary">Try again</button>
    </div>
  );
}

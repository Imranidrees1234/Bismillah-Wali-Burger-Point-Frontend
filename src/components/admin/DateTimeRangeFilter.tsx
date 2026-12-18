import { CalendarClock, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { hasRange, isRangeInvalid, presetRange, rangePresets, emptyRange, type DateTimeRange } from "@/lib/dateRange";
import { cn } from "@/lib/utils";

interface Props {
  value: DateTimeRange;
  onChange: (next: DateTimeRange) => void;
  className?: string;
  /** Show quick preset buttons (Today, Yesterday, ...). Default true. */
  presets?: boolean;
  /** Text for the clear button. Default "Clear". */
  clearLabel?: string;
}

/** Custom filter: pick a start and end date AND time. Empty side = open ended. */
export function DateTimeRangeFilter({ value, onChange, className, presets = true, clearLabel = "Clear" }: Props) {
  const invalid = isRangeInvalid(value.from, value.to);
  const field = "h-10 w-auto min-w-[13rem] bg-card";
  return (
    <div className={cn("space-y-2 rounded-xl border bg-card p-3", className)}>
      <div className="flex flex-wrap items-end gap-3">
        <CalendarClock className="mb-2.5 hidden h-5 w-5 text-muted-foreground sm:block" aria-hidden />
        <label className="space-y-1 text-xs font-semibold text-muted-foreground">
          From (date &amp; time)
          <Input type="datetime-local" aria-label="From date and time" className={field} value={value.from} max={value.to || undefined} onChange={(e) => onChange({ ...value, from: e.target.value })} />
        </label>
        <label className="space-y-1 text-xs font-semibold text-muted-foreground">
          To (date &amp; time)
          <Input type="datetime-local" aria-label="To date and time" className={field} value={value.to} min={value.from || undefined} onChange={(e) => onChange({ ...value, to: e.target.value })} />
        </label>
        {hasRange(value) && (
          <Button type="button" variant="ghost" size="sm" className="mb-0.5" onClick={() => onChange(emptyRange)}><X className="h-4 w-4" />{clearLabel}</Button>
        )}
      </div>
      {presets && (
        <div className="flex flex-wrap gap-1.5">
          {rangePresets.map((p) => (
            <button key={p.key} type="button" onClick={() => onChange(presetRange(p.key))} className="rounded-full border px-3 py-1 text-xs font-semibold text-muted-foreground hover:bg-muted">{p.label}</button>
          ))}
        </div>
      )}
      {invalid && <p role="alert" className="text-xs font-semibold text-destructive">The "To" time is earlier than the "From" time. Please fix the range.</p>}
    </div>
  );
}

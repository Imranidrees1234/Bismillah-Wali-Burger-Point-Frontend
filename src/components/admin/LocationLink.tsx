// import { MapPin } from "lucide-react";
// import { isValidPoint, mapsUrl, type GeoPoint } from "@/lib/location";

// /** Shows an "Open in Maps" link when the customer shared a location. Renders nothing for older orders. */
// export function LocationLink({ location, className }: { location?: GeoPoint | null | undefined; className?: string | undefined }) {
//   if (!isValidPoint(location)) return null;
//   return (
//     <a href={mapsUrl(location)} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className={className ?? "inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"}>
//       <MapPin className="h-4 w-4" />Open location in Maps
//     </a>
//   );
// }




import { Copy, MapPin, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { copyText, formatCoords, isValidPoint, mapsUrl, riderMessage, whatsappUrl, type GeoPoint } from "@/lib/location";

interface Props {
  location?: GeoPoint | null | undefined;
  className?: string | undefined;
  /** Admin view: adds "Copy link" and "Send to rider" and shows a note when no location was shared. */
  rider?: { orderNumber: string; name: string; phone?: string | undefined; address?: string | undefined; online?: boolean | undefined } | undefined;
}

/** Shows location actions when the customer shared a location. Renders nothing for older orders (unless rider view of an online order). */
export function LocationLink({ location, className, rider }: Props) {
  if (!isValidPoint(location)) {
    return rider?.online ? <p className="text-xs text-muted-foreground">No map location was shared with this order (address only).</p> : null;
  }
  const open = (
    <a href={mapsUrl(location)} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className={className ?? "inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"}>
      <MapPin className="h-4 w-4" />Open location in Maps
    </a>
  );
  if (!rider) return open;
  const text = riderMessage(rider, location);
  return (
    <div className="mt-2 space-y-2 rounded-lg border p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">{open}<span className="text-xs text-muted-foreground">{formatCoords(location)}</span></div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" variant="outline" onClick={async () => { const ok = await copyText(mapsUrl(location)); ok ? toast.success("Map link copied") : toast.error("Couldn't copy. Select and copy manually."); }}>
          <Copy />Copy map link
        </Button>
        {/* <Button type="button" size="sm" variant="outline" onClick={async () => { const ok = await copyText(text); ok ? toast.success("Rider details copied") : toast.error("Couldn't copy. Select and copy manually."); }}>
          <Copy />Copy for rider
        </Button> */}
        <Button asChild size="sm" variant="outline"><a href={whatsappUrl(text)} target="_blank" rel="noopener noreferrer"><MessageCircle />WhatsApp</a></Button>
      </div>
    </div>
  );
}

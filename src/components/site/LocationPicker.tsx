// import { useState } from "react";
// import { Loader2, MapPin, X } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { formatCoords, getCurrentPoint, locationErrorMessage, mapsUrl, osmEmbedUrl, type GeoPoint } from "@/lib/location";

// interface Props {
//   value: GeoPoint | null;
//   onChange: (p: GeoPoint | null) => void;
// }

// /** Optional "share my location" control. The customer can always skip it and just type the address. */
// export function LocationPicker({ value, onChange }: Props) {
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");

//   const locate = async () => {
//     setLoading(true);
//     setError("");
//     try {
//       onChange(await getCurrentPoint());
//     } catch (e) {
//       setError(locationErrorMessage((e as { code?: number } | null)?.code));
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="space-y-2">
//       <div className="flex flex-wrap items-center gap-2">
//         <Button type="button" variant="outline" onClick={locate} disabled={loading}>
//           {loading ? <Loader2 className="animate-spin" /> : <MapPin />}
//           {value ? "Update my location" : "Share my current location"}
//         </Button>
//         <span className="text-xs text-muted-foreground">Optional — helps the rider find you faster.</span>
//       </div>
//       {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
//       {value && (
//         <div className="space-y-2 rounded-xl border p-3">
//           <div className="flex items-start justify-between gap-2 text-sm">
//             <p className="font-semibold">Location attached <span className="font-normal text-muted-foreground">({formatCoords(value)}{value.accuracy ? ` · ±${value.accuracy} m` : ""})</span></p>
//             <button type="button" aria-label="Remove location" title="Remove location" onClick={() => onChange(null)} className="rounded-full p-1 text-muted-foreground hover:bg-muted"><X className="h-4 w-4" /></button>
//           </div>
//           <iframe title="Your location on the map" src={osmEmbedUrl(value)} loading="lazy" className="h-44 w-full rounded-lg border-0" />
//           <a href={mapsUrl(value)} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-primary">Open in Google Maps</a>
//         </div>
//       )}
//     </div>
//   );
// }














import { useState } from "react";
import { Loader2, MapPin, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCoords, getCurrentPoint, locationErrorMessage, mapsUrl, osmEmbedUrl, reverseGeocode, type GeoPoint } from "@/lib/location";

interface Props {
  value: GeoPoint | null;
  onChange: (p: GeoPoint | null) => void;
  /** Called with a readable address found for the shared location (when one is found). */
  onAddress?: (address: string) => void;
}

/** Optional "share my location" control. The customer can always skip it and just type the address. */
export function LocationPicker({ value, onChange, onAddress }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const locate = async () => {
    setLoading(true);
    setError("");
    try {
      const point = await getCurrentPoint();
      onChange(point);
      if (onAddress) {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 8000);
        const text = await reverseGeocode(point, ctrl.signal);
        clearTimeout(timer);
        if (text) onAddress(text);
      }
    } catch (e) {
      setError(locationErrorMessage((e as { code?: number } | null)?.code));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" onClick={locate} disabled={loading}>
          {loading ? <Loader2 className="animate-spin" /> : <MapPin />}
          {value ? "Update my location" : "Share my current location"}
        </Button>
        <span className="text-xs text-muted-foreground">Optional — helps the rider find you faster.</span>
      </div>
      {value && onAddress && <p className="text-xs text-muted-foreground">We filled your address from the map. Please add your house / flat number and check it is correct.</p>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {value && (
        <div className="space-y-2 rounded-xl border p-3">
          <div className="flex items-start justify-between gap-2 text-sm">
            <p className="font-semibold">Location attached <span className="font-normal text-muted-foreground">({formatCoords(value)}{value.accuracy ? ` · ±${value.accuracy} m` : ""})</span></p>
            <button type="button" aria-label="Remove location" title="Remove location" onClick={() => onChange(null)} className="rounded-full p-1 text-muted-foreground hover:bg-muted"><X className="h-4 w-4" /></button>
          </div>
          <iframe title="Your location on the map" src={osmEmbedUrl(value)} loading="lazy" className="h-44 w-full rounded-lg border-0" />
          <a href={mapsUrl(value)} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-primary">Open in Google Maps</a>
        </div>
      )}
    </div>
  );
}

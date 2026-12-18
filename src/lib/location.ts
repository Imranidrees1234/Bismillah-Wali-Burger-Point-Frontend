// /** Optional customer location (GPS point). Everything here is free: browser Geolocation + OpenStreetMap + Google Maps links. */

// export interface GeoPoint {
//   lat: number;
//   lng: number;
//   /** Accuracy in metres, when the device reports it. */
//   accuracy?: number | undefined;
// }

// export const isValidPoint = (p: unknown): p is GeoPoint => {
//   const x = p as Partial<GeoPoint> | null | undefined;
//   return !!x && typeof x.lat === "number" && typeof x.lng === "number" && Number.isFinite(x.lat) && Number.isFinite(x.lng) && Math.abs(x.lat) <= 90 && Math.abs(x.lng) <= 180;
// };

// /** Opens the exact point in Google Maps (no API key needed). */
// export const mapsUrl = (p: GeoPoint) => `https://www.google.com/maps?q=${p.lat.toFixed(6)},${p.lng.toFixed(6)}`;

// /** Free OpenStreetMap preview that can be shown in an <iframe>. */
// export function osmEmbedUrl(p: GeoPoint, delta = 0.004) {
//   const bbox = [p.lng - delta, p.lat - delta, p.lng + delta, p.lat + delta].map((n) => n.toFixed(6)).join(",");
//   return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${p.lat.toFixed(6)},${p.lng.toFixed(6)}`;
// }

// export const formatCoords = (p: GeoPoint) => `${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}`;

// export function locationErrorMessage(code?: number): string {
//   if (code === 1) return "Location permission was denied. You can still type your address, or allow location in your browser settings and try again.";
//   if (code === 2) return "Your location could not be found. Please type your address instead.";
//   if (code === 3) return "Finding your location took too long. Please try again or type your address.";
//   return "Location is not available on this device or browser. Please type your address.";
// }

// /** Asks the browser for the current position. Rejects with a GeolocationPositionError-like object ({ code }). */
// export function getCurrentPoint(): Promise<GeoPoint> {
//   return new Promise((resolve, reject) => {
//     if (typeof navigator === "undefined" || !navigator.geolocation) return reject({ code: 0 });
//     navigator.geolocation.getCurrentPosition(
//       (pos) => {
//         const point: GeoPoint = { lat: pos.coords.latitude, lng: pos.coords.longitude };
//         if (Number.isFinite(pos.coords.accuracy)) point.accuracy = Math.round(pos.coords.accuracy);
//         resolve(point);
//       },
//       (err) => reject(err),
//       { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 },
//     );
//   });
// }

// /**
//  * Turns a GPS point into a readable address using the free OpenStreetMap Nominatim service.
//  * Returns "" when it cannot find one (offline, rate limited, ...). Never throws.
//  * Nominatim's free policy: light use only (about 1 request/second), fine for one lookup per order.
//  */
// export async function reverseGeocode(p: GeoPoint, signal?: AbortSignal): Promise<string> {
//   try {
//     const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&zoom=18&accept-language=en&lat=${p.lat.toFixed(6)}&lon=${p.lng.toFixed(6)}`;
//     const res = await fetch(url, { headers: { Accept: "application/json" }, ...(signal ? { signal } : {}) });
//     if (!res.ok) return "";
//     const data = (await res.json()) as { display_name?: string; address?: Record<string, string> };
//     const a = data.address ?? {};
//     const parts = [
//       [a["house_number"], a["road"]].filter(Boolean).join(" "),
//       a["neighbourhood"] || a["suburb"] || a["quarter"],
//       a["city_district"],
//       a["city"] || a["town"] || a["village"] || a["county"],
//     ].filter((x): x is string => !!x && x.trim().length > 0);
//     const unique = parts.filter((x, i) => parts.indexOf(x) === i);
//     const text = unique.length ? unique.join(", ") : (data.display_name ?? "").split(",").slice(0, 4).join(",").trim();
//     return text.slice(0, 250);
//   } catch {
//     return "";
//   }
// }














/** Optional customer location (GPS point). Everything here is free: browser Geolocation + OpenStreetMap + Google Maps links. */

export interface GeoPoint {
  lat: number;
  lng: number;
  /** Accuracy in metres, when the device reports it. */
  accuracy?: number | undefined;
}

export const isValidPoint = (p: unknown): p is GeoPoint => {
  const x = p as Partial<GeoPoint> | null | undefined;
  return !!x && typeof x.lat === "number" && typeof x.lng === "number" && Number.isFinite(x.lat) && Number.isFinite(x.lng) && Math.abs(x.lat) <= 90 && Math.abs(x.lng) <= 180;
};

/** Opens the exact point in Google Maps (no API key needed). */
export const mapsUrl = (p: GeoPoint) => `https://www.google.com/maps?q=${p.lat.toFixed(6)},${p.lng.toFixed(6)}`;

/** Free OpenStreetMap preview that can be shown in an <iframe>. */
export function osmEmbedUrl(p: GeoPoint, delta = 0.004) {
  const bbox = [p.lng - delta, p.lat - delta, p.lng + delta, p.lat + delta].map((n) => n.toFixed(6)).join(",");
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${p.lat.toFixed(6)},${p.lng.toFixed(6)}`;
}

export const formatCoords = (p: GeoPoint) => `${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}`;

export function locationErrorMessage(code?: number): string {
  if (code === 1) return "Location permission was denied. You can still type your address, or allow location in your browser settings and try again.";
  if (code === 2) return "Your location could not be found. Please type your address instead.";
  if (code === 3) return "Finding your location took too long. Please try again or type your address.";
  return "Location is not available on this device or browser. Please type your address.";
}

/** Asks the browser for the current position. Rejects with a GeolocationPositionError-like object ({ code }). */
export function getCurrentPoint(): Promise<GeoPoint> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return reject({ code: 0 });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const point: GeoPoint = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        if (Number.isFinite(pos.coords.accuracy)) point.accuracy = Math.round(pos.coords.accuracy);
        resolve(point);
      },
      (err) => reject(err),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 },
    );
  });
}

/**
 * Turns a GPS point into a readable address using the free OpenStreetMap Nominatim service.
 * Returns "" when it cannot find one (offline, rate limited, ...). Never throws.
 * Nominatim's free policy: light use only (about 1 request/second), fine for one lookup per order.
 */
export async function reverseGeocode(p: GeoPoint, signal?: AbortSignal): Promise<string> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&zoom=18&accept-language=en&lat=${p.lat.toFixed(6)}&lon=${p.lng.toFixed(6)}`;
    const res = await fetch(url, { headers: { Accept: "application/json" }, ...(signal ? { signal } : {}) });
    if (!res.ok) return "";
    const data = (await res.json()) as { display_name?: string; address?: Record<string, string> };
    const a = data.address ?? {};
    const parts = [
      [a["house_number"], a["road"]].filter(Boolean).join(" "),
      a["neighbourhood"] || a["suburb"] || a["quarter"],
      a["city_district"],
      a["city"] || a["town"] || a["village"] || a["county"],
    ].filter((x): x is string => !!x && x.trim().length > 0);
    const unique = parts.filter((x, i) => parts.indexOf(x) === i);
    const text = unique.length ? unique.join(", ") : (data.display_name ?? "").split(",").slice(0, 4).join(",").trim();
    return text.slice(0, 250);
  } catch {
    return "";
  }
}

/** Ready-to-send text for a rider: order, customer, address and a Google Maps link. */
export function riderMessage(info: { orderNumber: string; name: string; phone?: string | undefined; address?: string | undefined }, p: GeoPoint): string {
  const phone = info.phone && info.phone !== "000" ? ` ${info.phone}` : "";
  return [`Order #${info.orderNumber}`, `${info.name}${phone}`, info.address ?? "", mapsUrl(p)].filter(Boolean).join("\n");
}

export const whatsappUrl = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;

/** Copies text to the clipboard (with a fallback for older browsers). Returns true on success. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); return true; }
  } catch { /* fall through */ }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

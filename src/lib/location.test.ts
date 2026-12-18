import { describe, expect, it } from "vitest";
import { formatCoords, isValidPoint, mapsUrl, osmEmbedUrl } from "./location";

describe("location helpers", () => {
  it("validates points", () => {
    expect(isValidPoint({ lat: 31.5, lng: 74.3 })).toBe(true);
    expect(isValidPoint({ lat: 91, lng: 0 })).toBe(false);
    expect(isValidPoint(undefined)).toBe(false);
    expect(isValidPoint({ lat: NaN, lng: 0 })).toBe(false);
  });
  it("builds free map links", () => {
    expect(mapsUrl({ lat: 31.5, lng: 74.3 })).toBe("https://www.google.com/maps?q=31.500000,74.300000");
    expect(osmEmbedUrl({ lat: 31.5, lng: 74.3 })).toContain("marker=31.500000,74.300000");
    expect(formatCoords({ lat: 31.52037, lng: 74.35875 })).toBe("31.52037, 74.35875");
  });
});

import { beforeEach, describe, expect, it } from "vitest";
import { defaultWebsiteSettings, products } from "@/data/menu";
import { resolveHomeContent, websiteService } from "./website";

beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });
describe("website home management", () => {
  it("admin saves a banner title, description and product button link", async () => {
    sessionStorage.setItem("auth_token", "mock-u-admin");
    const settings = structuredClone(defaultWebsiteSettings);
    settings.banner = { ...settings.banner, title: "Simple Burger", description: "Fresh burger today", buttonText: "Get burger", buttonLink: "/menu/simple-burger" };
    await websiteService.save(settings);
    expect((await websiteService.get()).banner).toEqual(settings.banner);
  });
  it.each(["mock-u-mgr", "mock-u-s1", "missing"])("%s cannot change website data", async (token) => {
    sessionStorage.setItem("auth_token", token);
    await expect(websiteService.save(structuredClone(defaultWebsiteSettings))).rejects.toThrow("Only the admin");
    expect(localStorage.getItem("mock_website_v1")).toBeNull();
  });
  it("admin decides featured products independently of popular badges", () => {
    const settings = { ...defaultWebsiteSettings, featuredProductIds: ["simple-burger"] };
    expect(resolveHomeContent(settings, products).featured.map((p) => p.id)).toEqual(["simple-burger"]);
  });
  it("disabled or deleted deals never appear on home", () => {
    const settings = structuredClone(defaultWebsiteSettings);
    settings.deals[0] = { ...settings.deals[0], id: "hidden", title: "Hidden", description: "", productId: "simple-burger", sizeId: "", image: "photo", enabled: false };
    expect(resolveHomeContent(settings, products.filter((p) => p.id !== "pepperoni-blaze")).deals.map((d) => d.id)).toEqual(["d3"]);
  });
  it("deal price matches the linked product size rather than a separate checkout price", () => {
    expect(resolveHomeContent(defaultWebsiteSettings, products).deals.find((d) => d.id === "d2")?.price).toBe(1999);
  });
});
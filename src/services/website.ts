import { useEffect, useState } from "react";
import { defaultDelivery, defaultWebsiteSettings, type Product, type WebsiteSettings } from "@/data/menu";
import { api } from "./api";
import { productsService } from "./products";

const EVENT = "website-change";

export function validWebsiteLink(link: string): boolean {
  return /^\/menu(?:\?category=[a-z0-9-]+|\/[a-z0-9-]+)?$/.test(link) || link === "/" || link === "/cart";
}

export function resolveHomeContent(settings: WebsiteSettings, products: Product[]) {
  return {
    featured: settings.featuredProductIds.flatMap((id) => products.find((p) => p.id === id) ?? []),
    deals: settings.deals.flatMap((deal) => {
      const product = products.find((p) => p.id === deal.productId);
      if (!deal.enabled || !product || (product.sizes.length && !product.sizes.some((s) => s.id === deal.sizeId))) return [];
      return [{ ...deal, price: product.sizes.find((s) => s.id === deal.sizeId)?.price ?? product.basePrice }];
    }),
  };
}

export const websiteService = {
  async get(): Promise<WebsiteSettings> {
    const data = (await api.get<WebsiteSettings>("/website")).data;
    return { ...data, delivery: { ...defaultDelivery, ...(data.delivery ?? {}) } };
  },

  async save(settings: WebsiteSettings): Promise<void> {
    const b = settings.banner;
    if (!b.title.trim() || !b.description.trim() || !b.image || !b.buttonText.trim()) {
      throw new Error("Complete the banner title, description, photo and button text.");
    }
    if (!validWebsiteLink(b.buttonLink) || (b.secondaryText.trim() && !validWebsiteLink(b.secondaryLink))) {
      throw new Error("Choose a valid website button destination.");
    }
    const products = await productsService.list();
    for (const deal of settings.deals) {
      const product = products.find((p) => p.id === deal.productId);
      if (!deal.title.trim() || !product || (product.sizes.length && !product.sizes.some((s) => s.id === deal.sizeId))) {
        throw new Error("Each deal needs a title, an existing product and a valid size.");
      }
    }
    if (settings.featuredProductIds.some((id) => !products.some((p) => p.id === id))) {
      throw new Error("Remove deleted products from the home selection.");
    }
    const dl = settings.delivery;
    if (!dl || !["fixed", "free", "threshold"].includes(dl.mode) || !Number.isFinite(dl.fee) || dl.fee < 0 || !Number.isFinite(dl.freeOver) || dl.freeOver < 0) {
      throw new Error("Enter valid delivery charges.");
    }
    if (dl.mode === "threshold" && dl.freeOver <= 0) throw new Error("Enter the order amount above which delivery is free.");
    const clean = { ...settings, featuredProductIds: [...new Set(settings.featuredProductIds)] };
    await api.put("/website", clean);
    window.dispatchEvent(new Event(EVENT));
  },
};

export function useWebsiteSettings() {
  const [state, setState] = useState({ settings: defaultWebsiteSettings, ready: false, error: "" });

  useEffect(() => {
    let alive = true;
    const load = () => {
      websiteService
        .get()
        .then((settings) => {
          if (alive) setState({ settings, ready: true, error: "" });
        })
        .catch(() => {
          if (alive) {
            setState((s) => ({ ...s, ready: true, error: "Couldn't load website settings. Reload to try again." }));
          }
        });
    };

    load();
    window.addEventListener(EVENT, load);

    return () => {
      alive = false;
      window.removeEventListener(EVENT, load);
    };
  }, []);

  return state;
}
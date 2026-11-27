import { useEffect, useRef, useState } from "react";
import { api } from "./api";
import { type Product } from "@/data/menu";

export type ProductPatch = Partial<Omit<Product, "id">>;
export type NewProduct = Omit<Product, "id">;

const notifyCatalogChange = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("catalog-change"));
  }
};

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "item";

/** Same image types the backend accepts. */
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Only these fields are saved; anything else the server sent back (timestamps, ids) is left out. */
const PRODUCT_FIELDS = ["name", "categoryId", "description", "image", "basePrice", "sizes", "addOns", "available", "popular", "spicy"] as const;
const pickProductFields = <T extends object>(data: T): Partial<NewProduct> => {
  const source = data as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const key of PRODUCT_FIELDS) if (source[key] !== undefined) out[key] = source[key];
  return out as Partial<NewProduct>;
};

/** Asks the server to throw away a photo that was uploaded but not kept. Safe if the photo is in use. */
export const discardUploadedImage = (url: string) => {
  if (!url) return;
  api.post("/media/discard", { url }).catch(() => { });
};

/**
 * Keeps track of photos uploaded inside one admin form. A photo replaced before
 * saving, or left behind when the form is cancelled, is removed from storage.
 */
export function useUploadSession() {
  const uploads = useRef<string[]>([]);
  const kept = useRef(false);
  useEffect(() => () => {
    if (!kept.current) uploads.current.forEach(discardUploadedImage);
    uploads.current = [];
  }, []);
  return {
    track(url: string) {
      uploads.current.filter((u) => u !== url).forEach(discardUploadedImage);
      uploads.current = [url];
    },
    keep(finalUrl: string) {
      kept.current = true;
      uploads.current.filter((u) => u !== finalUrl).forEach(discardUploadedImage);
      uploads.current = [];
    },
  };
}

export const productsService = {
  async list(): Promise<Product[]> {
    const { data } = await api.get<Product[]>("/products");
    return data;
  },

  async create(data: NewProduct): Promise<Product> {
    const { data: created } = await api.post<Product>("/products", pickProductFields(data));
    notifyCatalogChange();
    return created;
  },

  async update(id: string, patch: ProductPatch): Promise<void> {
    await api.patch(`/products/${encodeURIComponent(id)}`, pickProductFields(patch));
    notifyCatalogChange();
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/products/${encodeURIComponent(id)}`);
    notifyCatalogChange();
  },

  async reset(): Promise<void> {
    notifyCatalogChange();
  },

  async uploadImage(file: File): Promise<string> {
    // Pehle hi frontend par check, taake user ko foran saaf message mile.
    if (!file || file.size === 0) {
      throw new Error("Please choose an image to upload.");
    }
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      throw new Error("Upload a JPEG, PNG, or WebP image.");
    }

    const form = new FormData();
    // Backend multer mein upload.single("file") / field "file" hai, is liye "file" hi bhejna hai.
    form.append("file", file);

    // IMPORTANT: "api" instance ka default Content-Type "application/json" ho to axios
    // FormData ko JSON text bana deta hai aur image server tak pohanchti hi nahi.
    // multipart/form-data dene se axios file ko asal shakal mein bhejta hai
    // (browser khud sahi boundary laga deta hai).
    const result = await api.post<{ url: string }>("/upload", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (!result.data?.url) {
      throw new Error("The image was uploaded but no image link was returned. Please try again.");
    }
    return result.data.url;
  },
};

/** Live product catalog synced with backend database and catalog events. */
export function useCatalogState(): { list: Product[]; ready: boolean } {
  const [state, setState] = useState<{ list: Product[]; ready: boolean }>({ list: [], ready: false });

  useEffect(() => {
    let active = true;

    const load = () => {
      productsService
        .list()
        .then((list) => {
          if (active) setState({ list, ready: true });
        })
        .catch(() => {
          if (active) setState((s) => ({ ...s, ready: true }));
        });
    };

    load();

    if (typeof window !== "undefined") {
      window.addEventListener("catalog-change", load);
      return () => {
        active = false;
        window.removeEventListener("catalog-change", load);
      };
    }

    return () => {
      active = false;
    };
  }, []);

  return state;
}

export function useCatalog(): Product[] {
  return useCatalogState().list;
}
import { useEffect, useState } from "react";
import { api } from "./api";
import { type Category } from "@/data/menu";

export type CategoryPatch = Partial<Omit<Category, "id">>;
export type NewCategory = Omit<Category, "id">;

const notifyCatalogChange = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("catalog-change"));
  }
};

export const categoriesService = {
  async list(): Promise<Category[]> {
    const { data } = await api.get<Category[]>("/categories");
    return data;
  },

  async create(data: NewCategory): Promise<Category> {
    const { data: created } = await api.post<Category>("/categories", data);
    notifyCatalogChange();
    return created;
  },

  async update(id: string, patch: CategoryPatch): Promise<Category> {
    const { data: updated } = await api.patch<Category>(`/categories/${encodeURIComponent(id)}`, patch);
    notifyCatalogChange();
    return updated;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/categories/${encodeURIComponent(id)}`);
    notifyCatalogChange();
  },

  async reset(): Promise<void> {
    // Database mode mein local mock cache nahi hai; fresh data reload trigger karta hai
    notifyCatalogChange();
  },
};

/** Live categories synced with backend database and catalog events. */
export function useCategories(): Category[] {
  const [list, setList] = useState<Category[]>([]);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const categories = await categoriesService.list();
        if (active) setList(categories);
      } catch {
        // Error handle karne ke liye aap yahan logging/fallback add kar sakte hain
      }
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

  return list;
}
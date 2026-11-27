import { createFileRoute, Outlet, useMatchRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { useCatalog } from "@/services/products";
import { useCategories } from "@/services/categories";
import { ProductCard } from "@/components/site/ProductCard";
import { cn } from "@/lib/utils";

type Search = { category?: string | undefined };

export const Route = createFileRoute("/menu")({
  validateSearch: (s: Record<string, unknown>): Search => ({ category: typeof s["category"] === "string" ? s["category"] : undefined }),
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Menu — BWB" },
      { name: "description", content: "Browse pizza, burgers, fried chicken and combo meals with prices in PKR." },
      { property: "og:title", content: "BWB Menu" },
      { property: "og:description", content: "Pizza, burgers, fried chicken and combos." },
    ],
  }),
  component: MenuLayout,
});

function MenuLayout() {
  const matchRoute = useMatchRoute();
  if (matchRoute({ to: "/menu/$productId" })) return <Outlet />;
  return <MenuPage />;
}

function MenuPage() {
  const { category } = Route.useSearch();
  const products = useCatalog();
  const categories = useCategories();
  const list = category ? products.filter((p) => p.categoryId === category) : products;
  const tab = (active: boolean) => cn("whitespace-nowrap rounded-full px-5 py-2 text-sm font-semibold uppercase tracking-wide transition-colors", active ? "bg-flame text-primary-foreground shadow-flame" : "bg-card hover:bg-accent");
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-6xl">Our menu</h1>
      <div className="sticky top-16 z-30 -mx-4 mt-6 flex gap-2 overflow-x-auto bg-background/95 px-4 py-3 backdrop-blur">
        <Link to="/menu" search={{}} className={tab(!category)}>All</Link>
        {categories.map((c) => <Link key={c.id} to="/menu" search={{ category: c.id }} className={tab(category === c.id)}>{c.name}</Link>)}
      </div>
      {list.length === 0 ? (
        <p className="mt-16 text-center text-muted-foreground">Nothing in this category yet.</p>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{list.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      )}
    </div>
  );
}

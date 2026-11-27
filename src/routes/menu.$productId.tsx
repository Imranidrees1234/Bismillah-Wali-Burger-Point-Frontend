import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Minus, Plus, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { getProduct, sizePrice, type Product } from "@/data/menu";
import { useCategories } from "@/services/categories";
import { useCatalogState } from "@/services/products";
import { formatPKR, unitPrice } from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAppDispatch } from "@/store";
import { addLine } from "@/store/cartSlice";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/menu/$productId")({
  validateSearch: (search: Record<string, unknown>): { size?: string | undefined } => ({ size: typeof search["size"] === "string" ? search["size"] : undefined }),
  loader: ({ params }) => {
    // New admin-added items live only in the browser, so missing items resolve on the client.
    return { product: getProduct(params.productId) ?? null };
  },
  head: ({ loaderData }) => ({
    meta: loaderData?.product
      ? [
          { property: "og:type", content: "website" },
          { name: "twitter:card", content: "summary_large_image" },
          { title: `${loaderData.product.name} — BWB` },
          { name: "description", content: loaderData.product.description },
          { property: "og:title", content: `${loaderData.product.name} — BWB` },
          { property: "og:description", content: loaderData.product.description },
        ]
      : [{ title: "Menu Item — BWB" }, { name: "description", content: "BWB menu item details." }, { property: "og:title", content: "Menu Item — BWB" }, { property: "og:description", content: "BWB menu item details." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }, { name: "robots", content: "noindex" }],
  }),
  notFoundComponent: () => (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="text-5xl">Item not found</h1>
      <Link to="/menu" className="mt-4 inline-block font-semibold text-primary">Back to menu</Link>
    </div>
  ),
  component: ProductPage,
});

function ProductPage() {
  const { product: base } = Route.useLoaderData();
  const { productId } = Route.useParams();
  const { size } = Route.useSearch();
  const { list, ready } = useCatalogState();
  const product = list.find((p) => p.id === productId) ?? (ready ? null : base);
  if (!product) return ready ? (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="text-5xl">Item not found</h1>
      <Link to="/menu" className="mt-4 inline-block font-semibold text-primary">Back to menu</Link>
    </div>
  ) : <div className="py-24" />;
  return <ProductView key={`${product.id}-${size ?? ""}`} product={product} selectedSize={size} />;
}

function ProductView({ product, selectedSize }: { product: Product; selectedSize: string | undefined }) {
  const dispatch = useAppDispatch();
  const categories = useCategories();
  const navigate = useNavigate();
  const [sizeId, setSizeId] = useState(product.sizes.find((s) => s.id === selectedSize)?.id ?? product.sizes[0]?.id ?? "");
  const [addOnIds, setAddOnIds] = useState<string[]>([]);
  const [qty, setQty] = useState(1);
  const [notes, setNotes] = useState("");

  const size = product.sizes.find((s) => s.id === sizeId) ?? { id: "", name: "Regular", price: 0 };
  const addOns = product.addOns.filter((a) => addOnIds.includes(a.id));
  const price = unitPrice(sizePrice(product, sizeId), addOns);
  const category = categories.find((c) => c.id === product.categoryId);

  const add = (goToCart: boolean) => {
    dispatch(addLine({
      key: [product.id, sizeId, ...[...addOnIds].sort(), notes.trim()].join("|"),
      productId: product.id, name: product.name, image: product.image,
      sizeId, sizeName: size.name, addOns, unitPrice: price, quantity: qty, instructions: notes.trim() || undefined,
    }));
    toast.success(`${qty} × ${product.name} added to cart`);
    if (goToCart) navigate({ to: "/cart" });
  };

  const opt = (active: boolean) => cn("flex items-center justify-between rounded-xl border-2 px-4 py-3 text-left transition-colors", active ? "border-primary bg-accent" : "border-border bg-card hover:border-primary/50");

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link to="/menu" search={{ category: product.categoryId }} className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />{category?.name ?? "Menu"}</Link>
      <div className="mt-4 grid gap-10 md:grid-cols-2">
        <img src={product.image} alt={product.name} width={816} height={816} className="aspect-square w-full rounded-3xl object-cover shadow-card" />
        <div>
          <h1 className="text-6xl leading-none">{product.name}</h1>
          <p className="mt-3 text-lg text-muted-foreground">{product.description}</p>

          {product.sizes.length > 0 && (<>
          <h2 className="mt-8 text-2xl">Choose size</h2>
          <div className="mt-3 grid gap-2">
            {product.sizes.map((s) => (
              <button key={s.id} type="button" onClick={() => setSizeId(s.id)} className={opt(s.id === sizeId)}>
                <span className="font-semibold">{s.name}</span><span>{formatPKR(s.price)}</span>
              </button>
            ))}
          </div>
          </>)}

          {product.addOns.length > 0 && (<>
            <h2 className="mt-8 text-2xl">Add-ons</h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {product.addOns.map((a) => {
                const on = addOnIds.includes(a.id);
                return (
                  <button key={a.id} type="button" onClick={() => setAddOnIds((ids) => on ? ids.filter((x) => x !== a.id) : [...ids, a.id])} className={opt(on)}>
                    <span className="font-semibold">{a.name}</span><span className="text-sm">+{formatPKR(a.price)}</span>
                  </button>
                );
              })}
            </div>
          </>)}

          <h2 className="mt-8 text-2xl">Special instructions</h2>
          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={200} placeholder="e.g. no onions, extra sauce" className="mt-3 bg-card" />

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <div className="flex items-center rounded-full border-2 bg-card">
              <button type="button" aria-label="Decrease" onClick={() => setQty((q) => Math.max(1, q - 1))} className="p-3"><Minus className="h-4 w-4" /></button>
              <span className="w-8 text-center font-bold">{qty}</span>
              <button type="button" aria-label="Increase" onClick={() => setQty((q) => Math.min(20, q + 1))} className="p-3"><Plus className="h-4 w-4" /></button>
            </div>
            <span className="font-display text-4xl">{formatPKR(price * qty)}</span>
          </div>
          {product.available ? (
            <div className="mt-6 flex flex-wrap gap-3">
              <Button variant="flame" size="xl" onClick={() => add(true)}>Add & checkout</Button>
              <Button variant="outline" size="xl" onClick={() => add(false)}>Add to cart</Button>
            </div>
          ) : (
            <p className="mt-6 rounded-xl bg-muted p-4 font-semibold text-muted-foreground">Currently unavailable — check back soon.</p>
          )}
        </div>
      </div>
    </div>
  );
}

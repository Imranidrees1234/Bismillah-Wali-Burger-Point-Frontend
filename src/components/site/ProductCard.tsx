import { Link } from "@tanstack/react-router";
import { Flame, Plus } from "lucide-react";
import { fromPrice, type Product } from "@/data/menu";
import { formatPKR } from "@/lib/pricing";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      to="/menu/$productId"
      params={{ productId: product.id }}
      className="group flex flex-col overflow-hidden rounded-2xl bg-card shadow-card transition-transform hover:-translate-y-1"
    >
      <div className="relative aspect-square overflow-hidden bg-ink">
        <img src={product.image} alt={product.name} loading="lazy" width={816} height={816} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        <div className="absolute left-3 top-3 flex gap-2">
          {product.popular && <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-bold uppercase text-secondary-foreground">Popular</span>}
          {product.spicy && <span className="flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-xs font-bold uppercase text-primary-foreground"><Flame className="h-3 w-3" />Spicy</span>}
        </div>
        {!product.available && <div className="absolute inset-0 grid place-items-center bg-ink/70 font-display text-2xl text-ink-foreground">Sold out</div>}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-2xl leading-none">{product.name}</h3>
        <p className="mt-2 line-clamp-2 flex-1 text-sm text-muted-foreground">{product.description}</p>
        <div className="mt-4 flex items-center justify-between">
          <span className="font-bold">{product.sizes.length > 1 ? "from " : ""}{formatPKR(fromPrice(product))}</span>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-flame text-primary-foreground"><Plus className="h-4 w-4" /></span>
        </div>
      </div>
    </Link>
  );
}

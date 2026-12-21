import { Link } from "@tanstack/react-router";
import { Flame, ShoppingBag, Phone } from "lucide-react";
import { useAppSelector } from "@/store";
import { restaurant } from "@/data/menu";

export function SiteHeader() {
  const count = useAppSelector((s) => s.cart.lines.reduce((n, l) => n + l.quantity, 0));
  return (
    <header className="sticky top-0 z-40 bg-ink text-ink-foreground">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-flame"><Flame className="h-5 w-5" /></span>
          <span className="font-display text-2xl">{restaurant.name}</span>
        </Link>
        <nav className="flex items-center gap-5 text-sm font-semibold uppercase tracking-wide">
          <Link to="/" activeOptions={{ exact: true }} activeProps={{ className: "text-secondary" }}>Home</Link>
          <Link to="/menu" activeProps={{ className: "text-secondary" }}>Menu</Link>
        </nav>
        <div className="ml-auto flex items-center gap-4">
          <a href={`tel:${restaurant.phone}`} className="hidden items-center gap-2 text-sm md:flex"><Phone className="h-4 w-4 text-secondary" />{restaurant.phone}</a>
          <Link to="/cart" className="relative flex items-center gap-2 rounded-full bg-flame px-4 py-2 text-sm font-semibold" aria-label="Cart">
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            {count > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-secondary px-1 text-xs text-secondary-foreground">{count}</span>}
          </Link>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-3">
        <div>
          <p className="font-display text-3xl">{restaurant.name}</p><p className="text-sm opacity-80">{restaurant.fullName}</p>
          <p className="mt-2 text-sm opacity-70">Flame-grilled. Fresh. Fast.</p>
        </div>
        <div className="text-sm opacity-80">
          <p className="font-semibold uppercase tracking-wide text-secondary">Visit us</p>
          <p className="mt-2">{restaurant.address}</p>
          <p>Open daily {restaurant.hours}</p>
        </div>
        <div className="text-sm opacity-80">
          <p className="font-semibold uppercase tracking-wide text-secondary">Contact</p>
          <p className="mt-2">{restaurant.phone}</p>
          <p>{restaurant.email}</p>
          {/* <Link to="/login" className="mt-3 inline-block text-xs underline opacity-70">Team login</Link> */}
        </div>
      </div>
    </footer>
  );
}

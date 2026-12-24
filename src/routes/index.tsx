import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, Truck, BadgePercent } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/site/ProductCard";
import { resolveHomeContent, useWebsiteSettings } from "@/services/website";
import { useCategories } from "@/services/categories";
import { useCatalog } from "@/services/products";
import { deliveryLabel, formatPKR } from "@/lib/pricing";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "BWB — Order Pizza, Burgers & Chicken Online" },
      { name: "description", content: "Hot deals on pizza, smash burgers and crispy fried chicken. Order online for fast delivery in Lahore." },
      { property: "og:title", content: "BWB — Order Online" },
      { property: "og:description", content: "Hot deals on pizza, burgers and fried chicken, delivered fast." },
    ],
  }),
  component: Home,
});

function Home() {
  const products = useCatalog();
  const categories = useCategories();
  const { settings } = useWebsiteSettings();
  const { featured: popular, deals } = resolveHomeContent(settings, products);
  const banner = settings.banner;
  return (
    <>
      <section className="relative overflow-hidden bg-ink text-ink-foreground">
        <img src={banner.image} alt={banner.title} width={1600} height={912} className="hidden md:absolute md:inset-0 md:block md:h-full md:w-full md:object-cover" />
        <div className="absolute inset-0 hidden bg-hero-fade md:block" />
        <img src={banner.image} alt="" width={1600} height={912} className="aspect-video w-full object-cover md:hidden" />
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:py-24 md:py-36">
          <p className="inline-block w-fit max-w-full rounded-full bg-secondary px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-secondary-foreground sm:text-xs">{deliveryLabel(settings.delivery)}</p>
          <h1 className="mt-4 max-w-xl break-words text-4xl leading-[0.95] sm:mt-5 sm:text-5xl md:text-7xl">{banner.title}</h1>
          <p className="mt-4 max-w-md break-words text-base opacity-85 sm:mt-5 sm:text-lg">{banner.description}</p>
          <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap">
            <Button asChild variant="flame" size="xl" className="w-full sm:w-auto"><a href={banner.buttonLink}>{banner.buttonText}</a></Button>
            {banner.secondaryText && <Button asChild variant="heroOutline" size="xl" className="w-full sm:w-auto"><a href={banner.secondaryLink}>{banner.secondaryText}</a></Button>}
          </div>
        </div>
      </section>

      <section className="border-b bg-card">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 py-6 text-sm sm:grid-cols-3">
          {[{ i: Clock, t: "30-min delivery", d: "Hot and fast across  Township, Lahore" }, { i: Truck, t: "Track your order", d: "Live status updates" }, { i: BadgePercent, t: "Daily deals", d: "New offers every day" }].map(({ i: Icon, t, d }) => (
            <div key={t} className="flex items-center gap-3"><Icon className="h-8 w-8 text-primary" /><div><p className="font-semibold">{t}</p><p className="text-muted-foreground">{d}</p></div></div>
          ))}
        </div>
      </section>

      {deals.length > 0 && <section className="mx-auto max-w-7xl px-4 pt-16">
        <h2 className="text-5xl">Today's deals</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {deals.map((d) => (
            <Link key={d.id} to="/menu/$productId" params={{ productId: d.productId }} search={{ size: d.sizeId || undefined }} className="group relative h-64 overflow-hidden rounded-2xl bg-ink text-ink-foreground shadow-card">
              <img src={d.image} alt={d.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-70 transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-hero-fade" />
              <div className="relative flex h-full flex-col justify-end p-6">
                <p className="text-sm uppercase tracking-wide opacity-80">{d.description}</p>
                <p className="font-display text-4xl">{d.title}</p>
                <p className="mt-2 w-fit rounded-full bg-secondary px-3 py-1 font-bold text-secondary-foreground">{formatPKR(d.price)}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>}

      <section className="mx-auto max-w-7xl px-4 pt-16">
        <h2 className="text-5xl">What are you craving?</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          {categories.map((c) => (
            <Link key={c.id} to="/menu" search={{ category: c.id }} className="group overflow-hidden rounded-2xl bg-card text-center shadow-card">
              <div className="aspect-[4/3] overflow-hidden"><img src={c.image} alt={c.name} loading="lazy" className="h-full w-full object-cover transition-transform group-hover:scale-105" /></div>
              <p className="pt-3 font-display text-2xl">{c.name}</p>
              <p className="pb-4 text-sm text-muted-foreground">{c.tagline}</p>
            </Link>
          ))}
        </div>
      </section>

      {popular.length > 0 && <section className="mx-auto max-w-7xl px-4 pt-16">
        <div className="flex items-end justify-between gap-4"><h2 className="text-5xl">Fan favourites</h2><Link to="/menu" className="shrink-0 font-semibold text-primary">Full menu →</Link></div>
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {popular.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>}
    </>
  );
}

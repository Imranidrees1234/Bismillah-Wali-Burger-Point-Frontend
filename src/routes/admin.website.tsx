import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ExternalLink, Save, Plus, Trash2, ArrowUp, ArrowDown, ImagePlus, Search } from "lucide-react";
import { toast } from "sonner";
import { type WebsiteSettings, type Product, type HomeDeal, type DeliverySettings, type DeliveryMode, fromPrice } from "@/data/menu";
import { useWebsiteSettings, websiteService } from "@/services/website";
import { productsService, useCatalog } from "@/services/products";
import { useCategories } from "@/services/categories";
import { useAppSelector } from "@/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { LoadingState } from "@/components/admin/Panel";
import { deliveryLabel, formatPKR } from "@/lib/pricing";

export const Route = createFileRoute("/admin/website")({
  head: () => ({ meta: [{ title: "Website — BWB Management" }, { name: "description", content: "Manage the home banner, today's deals and featured products at BWB." }, { property: "og:title", content: "Website — BWB Management" }, { property: "og:description", content: "Home page content management for BWB." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }, { name: "robots", content: "noindex" }] }),
  component: WebsitePage,
});
function WebsitePage() {
  const user = useAppSelector((s) => s.auth.user);
  const { settings, ready, error } = useWebsiteSettings();
  const products = useCatalog();
  if (user?.role !== "admin") return <div><h1 className="text-4xl">Admin access only</h1><Button asChild variant="outline"><Link to="/admin">Dashboard</Link></Button></div>;
  if (!ready) return <LoadingState />;
  if (error) return <p role="alert" className="text-destructive">{error}</p>;
  return <WebsiteEditor initial={settings} products={products} />;
}

function PhotoField({ image, onChange, label }: { image: string; onChange: (image: string) => void; label: string }) {
  const upload = async (file?: File) => {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) { toast.error("Choose a JPEG, PNG or WebP image"); return; }
    if (file.size > 5_242_880) { toast.error("Image must be under 5 MB"); return; }
    try { onChange(await productsService.uploadImage(file)); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Image upload failed"); }
  };
  return <div className="space-y-2"><img src={image} alt={label} className="aspect-[16/9] w-full rounded-lg object-cover" /><Label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border p-2 text-sm"><ImagePlus className="h-4 w-4" />Change photo<input aria-label={label} type="file" accept="image/*" className="sr-only" onChange={(e) => upload(e.target.files?.[0])} /></Label></div>;
}

function WebsiteEditor({ initial, products }: { initial: WebsiteSettings; products: Product[] }) {
  const categories = useCategories();
  const [draft, setDraft] = useState(() => structuredClone(initial));
  const [saved, setSaved] = useState(JSON.stringify(initial));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const dirty = JSON.stringify(draft) !== saved;
  const setBanner = (patch: Partial<WebsiteSettings["banner"]>) => setDraft((s) => ({ ...s, banner: { ...s.banner, ...patch } }));
  const destinations = [{ value: "/menu", label: "Full menu" }, { value: "/", label: "Home" }, { value: "/cart", label: "Cart" }, ...categories.map((c) => ({ value: `/menu?category=${c.id}`, label: `Category: ${c.name}` })), ...products.map((p) => ({ value: `/menu/${p.id}`, label: `Product: ${p.name}` }))];
  const save = async () => {
    setSaving(true); setError("");
    try {
      const clean = { ...draft, featuredProductIds: draft.featuredProductIds.filter((id) => products.some((p) => p.id === id)) };
      await websiteService.save(clean); setDraft(clean); setSaved(JSON.stringify(clean)); toast.success("Website changes saved");
    } catch (e) { setError(e instanceof Error ? e.message : "Couldn't save website changes"); }
    finally { setSaving(false); }
  };
  const updateDeal = (id: string, patch: Partial<HomeDeal>) => setDraft((s) => ({ ...s, deals: s.deals.map((d) => d.id === id ? { ...d, ...patch } : d) }));
  const move = (key: "deals" | "featuredProductIds", index: number, direction: number) => setDraft((s) => {
    const list = [...s[key]];
    const item = list[index];
    const target = index + direction;
    if (item === undefined || target < 0 || target >= list.length) return s;
    list.splice(index, 1); list.splice(target, 0, item);
    return key === "deals" ? { ...s, deals: list as HomeDeal[] } : { ...s, featuredProductIds: list as string[] };
  });
  const destination = (label: string, value: string, onChange: (v: string) => void) => <div className="space-y-1"><Label>{label}</Label><Select value={value} onValueChange={onChange}><SelectTrigger aria-label={label} className="w-full"><SelectValue /></SelectTrigger><SelectContent>{!destinations.some((d) => d.value === value) && value && <SelectItem value={value}>Removed destination</SelectItem>}{destinations.map((d) => <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>)}</SelectContent></Select></div>;
  return <div className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-4xl">Website</h1><p className="text-sm text-muted-foreground">{dirty ? "Unsaved changes" : "All changes saved"}</p></div><div className="flex gap-2"><Button asChild variant="outline"><a href="/" target="_blank" rel="noreferrer"><ExternalLink />View website</a></Button><Button variant="flame" onClick={save} disabled={!dirty || saving}><Save />{saving ? "Saving…" : "Save changes"}</Button></div></div>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <Tabs defaultValue="banner"><TabsList className="max-w-full"><TabsTrigger value="banner">Banner</TabsTrigger><TabsTrigger value="deals">Today's deals</TabsTrigger><TabsTrigger value="products">Home products</TabsTrigger><TabsTrigger value="delivery">Delivery</TabsTrigger></TabsList>
      <TabsContent value="banner" className="pt-5"><div className="grid items-start gap-8 xl:grid-cols-2"><div className="space-y-4"><PhotoField label="Banner photo" image={draft.banner.image} onChange={(image) => setBanner({ image })} /><div className="space-y-1"><Label htmlFor="banner-title">Title</Label><Input id="banner-title" maxLength={80} value={draft.banner.title} onChange={(e) => setBanner({ title: e.target.value })} /></div><div className="space-y-1"><Label htmlFor="banner-description">Description</Label><Textarea id="banner-description" maxLength={240} value={draft.banner.description} onChange={(e) => setBanner({ description: e.target.value })} /></div><div className="grid gap-4 sm:grid-cols-2"><div className="space-y-1"><Label htmlFor="button-text">Button text</Label><Input id="button-text" maxLength={24} value={draft.banner.buttonText} onChange={(e) => setBanner({ buttonText: e.target.value })} /></div>{destination("Button link", draft.banner.buttonLink, (buttonLink) => setBanner({ buttonLink }))}<div className="space-y-1"><Label htmlFor="secondary-text">Second button text (optional)</Label><Input id="secondary-text" maxLength={24} value={draft.banner.secondaryText} onChange={(e) => setBanner({ secondaryText: e.target.value })} /></div>{destination("Second button link", draft.banner.secondaryLink, (secondaryLink) => setBanner({ secondaryLink }))}</div></div><div className="space-y-2"><h2 className="text-2xl">Banner preview</h2><div className="relative isolate overflow-hidden rounded-lg bg-ink text-ink-foreground"><img src={draft.banner.image} alt="Banner preview" className="absolute inset-0 h-full w-full object-cover" /><div className="absolute inset-0 bg-hero-fade" /><div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-transparent md:hidden" /><div className="relative space-y-4 px-4 py-12 sm:px-6 sm:py-16"><h3 className="break-words text-3xl leading-[0.95] sm:text-5xl">{draft.banner.title}</h3><p className="break-words text-sm sm:text-base">{draft.banner.description}</p><span className="inline-block rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground">{draft.banner.buttonText}</span></div></div></div></div></TabsContent>
      <TabsContent value="deals" className="space-y-5 pt-5"><div className="flex items-center justify-between"><h2 className="text-2xl">Today's deals</h2><Button variant="outline" disabled={!products.length} onClick={() => { const p = products[0]; if (!p) return; setDraft((s) => ({ ...s, deals: [...s.deals, { id: crypto.randomUUID(), title: p.name, description: p.description, productId: p.id, sizeId: p.sizes[0]?.id ?? "", image: p.image, enabled: true }] })); }}><Plus />Add deal</Button></div>
        {!draft.deals.length && <p className="py-10 text-center text-muted-foreground">No deals</p>}
        {draft.deals.map((d, i) => { const product = products.find((p) => p.id === d.productId); const price = product?.sizes.find((s) => s.id === d.sizeId)?.price ?? product?.basePrice; return <article key={d.id} className="grid gap-5 rounded-lg border bg-card p-4 md:grid-cols-[220px_1fr]"><PhotoField label={`Deal photo ${i + 1}`} image={d.image} onChange={(image) => updateDeal(d.id, { image })} /><div className="min-w-0 space-y-3"><div className="flex flex-wrap items-center justify-between gap-2"><label className="flex items-center gap-2 text-sm"><Switch aria-label={`Show deal ${i + 1}`} checked={d.enabled} onCheckedChange={(enabled) => updateDeal(d.id, { enabled })} />{d.enabled ? "Visible" : "Hidden"}</label><div className="flex"><Button size="icon" variant="ghost" title="Move up" aria-label={`Move deal ${i + 1} up`} disabled={i === 0} onClick={() => move("deals", i, -1)}><ArrowUp /></Button><Button size="icon" variant="ghost" title="Move down" aria-label={`Move deal ${i + 1} down`} disabled={i === draft.deals.length - 1} onClick={() => move("deals", i, 1)}><ArrowDown /></Button><Button size="icon" variant="ghost" title="Delete deal" aria-label={`Delete deal ${i + 1}`} onClick={() => setDraft((s) => ({ ...s, deals: s.deals.filter((x) => x.id !== d.id) }))}><Trash2 className="text-destructive" /></Button></div></div><div className="space-y-1"><Label htmlFor={`deal-title-${d.id}`}>Deal title</Label><Input id={`deal-title-${d.id}`} maxLength={60} value={d.title} onChange={(e) => updateDeal(d.id, { title: e.target.value })} /></div><div className="space-y-1"><Label htmlFor={`deal-desc-${d.id}`}>Deal description</Label><Input id={`deal-desc-${d.id}`} maxLength={120} value={d.description} onChange={(e) => updateDeal(d.id, { description: e.target.value })} /></div><div className="grid gap-3 sm:grid-cols-2"><Select value={d.productId} onValueChange={(productId) => { const p = products.find((x) => x.id === productId); if (p) updateDeal(d.id, { productId, sizeId: p.sizes[0]?.id ?? "", image: p.image }); }}><SelectTrigger aria-label={`Deal product ${i + 1}`} className="w-full"><SelectValue placeholder="Choose product" /></SelectTrigger><SelectContent>{products.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent></Select>{product && product.sizes.length > 0 && <Select value={d.sizeId} onValueChange={(sizeId) => updateDeal(d.id, { sizeId })}><SelectTrigger aria-label={`Deal size ${i + 1}`} className="w-full"><SelectValue placeholder="Choose size" /></SelectTrigger><SelectContent>{product.sizes.map((s) => <SelectItem key={s.id} value={s.id}>{s.name} · {formatPKR(s.price)}</SelectItem>)}</SelectContent></Select>}</div><p className="text-sm font-semibold">{price !== undefined ? `Product price: ${formatPKR(price)}` : "Product removed — choose another product"}</p></div></article>; })}
      </TabsContent>
      <TabsContent value="products" className="space-y-5 pt-5"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl">Home products · {draft.featuredProductIds.filter((id) => products.some((p) => p.id === id)).length}</h2><div className="relative"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input aria-label="Search home products" placeholder="Search products" className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} /></div></div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{products.filter((p) => p.name.toLowerCase().includes(q.toLowerCase())).map((p) => { const index = draft.featuredProductIds.indexOf(p.id); return <article key={p.id} className="flex items-center gap-3 rounded-lg border bg-card p-3"><img src={p.image} alt={p.name} className="h-16 w-16 shrink-0 rounded-md object-cover" /><div className="min-w-0 flex-1"><p className="break-words font-semibold">{p.name}</p><p className="text-xs text-muted-foreground">{formatPKR(fromPrice(p))}{!p.available && " · Sold out"}</p><div className="mt-1 flex items-center gap-1"><Switch aria-label={`Show ${p.name} on home`} checked={index >= 0} onCheckedChange={(show) => setDraft((s) => ({ ...s, featuredProductIds: show ? [...s.featuredProductIds, p.id] : s.featuredProductIds.filter((id) => id !== p.id) }))} /><span className="text-xs">{index >= 0 ? `Shown · ${index + 1}` : "Hidden"}</span>{index >= 0 && <><Button size="icon" variant="ghost" title="Move up" aria-label={`Move ${p.name} up`} disabled={index === 0} onClick={() => move("featuredProductIds", index, -1)}><ArrowUp /></Button><Button size="icon" variant="ghost" title="Move down" aria-label={`Move ${p.name} down`} disabled={index === draft.featuredProductIds.length - 1} onClick={() => move("featuredProductIds", index, 1)}><ArrowDown /></Button></>}</div></div></article>; })}</div></TabsContent>
      <TabsContent value="delivery" className="pt-5"><DeliveryEditor value={draft.delivery} onChange={(delivery) => setDraft((s) => ({ ...s, delivery }))} /></TabsContent>
    </Tabs>
  </div>;
}

const deliveryModes: { mode: DeliveryMode; title: string; hint: string }[] = [
  { mode: "fixed", title: "Always charge delivery", hint: "Every online order pays the delivery charge." },
  { mode: "free", title: "Free delivery", hint: "No delivery charge on any order." },
  { mode: "threshold", title: "Free above an amount", hint: "Charge delivery on small orders, free on bigger ones." },
];

function DeliveryEditor({ value, onChange }: { value: DeliverySettings; onChange: (value: DeliverySettings) => void }) {
  const num = (v: string) => Math.max(0, Math.round(Number(v) || 0));
  return (
    <div className="max-w-2xl space-y-5">
      <h2 className="text-2xl">Delivery charges</h2>
      <div role="radiogroup" aria-label="Delivery option" className="grid gap-3 sm:grid-cols-3">
        {deliveryModes.map((m) => (
          <button key={m.mode} type="button" role="radio" aria-checked={value.mode === m.mode} onClick={() => onChange({ ...value, mode: m.mode })}
            className={`rounded-lg border p-4 text-left transition-colors ${value.mode === m.mode ? "border-primary bg-primary/10" : "bg-card hover:bg-accent"}`}>
            <p className="font-semibold">{m.title}</p><p className="mt-1 text-xs text-muted-foreground">{m.hint}</p>
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {value.mode !== "free" && <div className="space-y-1"><Label htmlFor="delivery-fee">Delivery charge (Rs.)</Label><Input id="delivery-fee" type="number" min={0} inputMode="numeric" value={value.fee} onChange={(e) => onChange({ ...value, fee: num(e.target.value) })} /></div>}
        {value.mode === "threshold" && <div className="space-y-1"><Label htmlFor="delivery-free-over">Free delivery on orders of (Rs.) or more</Label><Input id="delivery-free-over" type="number" min={1} inputMode="numeric" value={value.freeOver} onChange={(e) => onChange({ ...value, freeOver: num(e.target.value) })} /></div>}
      </div>
      <p className="rounded-md bg-muted p-3 text-sm">Customers will see: <span className="font-semibold">{deliveryLabel(value, formatPKR)}</span></p>
      <p className="text-xs text-muted-foreground">Delivery only applies to online orders. Press Save to apply.</p>
    </div>
  );
}

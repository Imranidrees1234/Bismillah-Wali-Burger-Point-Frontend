import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Search, X, Flame, Star, FolderPlus } from "lucide-react";
import { fromPrice, type Category, type Product, type Variation, type AddOn } from "@/data/menu";
import { productsService, slugify, useCatalog, useUploadSession } from "@/services/products";
import { categoriesService, useCategories } from "@/services/categories";
import { usePermissions } from "@/components/admin/useOrders";
import { getErrorMessage } from "@/lib/error";
import { formatPKR } from "@/lib/pricing";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/products")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Products — BWB Management" },
      { name: "description", content: "Add, edit and remove menu products." },
      { property: "og:title", content: "Products — BWB Management" },
      { property: "og:description", content: "Menu product management." },
    ],
  }),
  component: ProductsPage,
});

type Draft = Omit<Product, "id"> & { id?: string };
const emptyDraft = (cats: Category[]): Draft => ({ name: "", categoryId: cats[0]?.id ?? "", description: "", image: cats[0]?.image ?? "", basePrice: 0, sizes: [], addOns: [], available: true, popular: false, spicy: false });

type CatDraft = Omit<Category, "id"> & { id?: string };

function ProductsPage() {
  const list = useCatalog();
  const categories = useCategories();
  const perms = usePermissions();
  const canEdit = perms.isAdmin || perms.manageBilling;
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [avail, setAvail] = useState("all");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [toDelete, setToDelete] = useState<Product | null>(null);
  const [catDraft, setCatDraft] = useState<CatDraft | null>(null);
  const [catToDelete, setCatToDelete] = useState<Category | null>(null);
  const [pageError, setPageError] = useState("");

  const filtered = useMemo(() => list.filter((p) =>
    (cat === "all" || p.categoryId === cat) &&
    (avail === "all" || (avail === "on" ? p.available : !p.available)) &&
    p.name.toLowerCase().includes(q.trim().toLowerCase())), [list, q, cat, avail]);

  const stats = { total: list.length, on: list.filter((p) => p.available).length, off: list.filter((p) => !p.available).length, popular: list.filter((p) => p.popular).length };

  const toggle = async (p: Product, available: boolean) => {
    setPageError("");
    try {
      await productsService.update(p.id, { available });
      toast.success(`${p.name} is now ${available ? "available" : "sold out"}`);
    } catch (err) {
      const msg = getErrorMessage(err, `Failed to update ${p.name}`);
      setPageError(msg);
      toast.error(msg);
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setPageError("");
    try {
      await productsService.remove(toDelete.id);
      toast.success(`${toDelete.name} deleted`);
      setToDelete(null);
    } catch (err) {
      const msg = getErrorMessage(err, `Failed to delete ${toDelete.name}`);
      setPageError(msg);
      toast.error(msg);
    }
  };

  const catProductCount = (id: string) => list.filter((p) => p.categoryId === id).length;

  const confirmCatDelete = async () => {
    if (!catToDelete) return;
    if (catProductCount(catToDelete.id) > 0) {
      const msg = "Move or delete its products first";
      setPageError(msg);
      toast.error(msg);
      return;
    }
    setPageError("");
    try {
      await categoriesService.remove(catToDelete.id);
      if (cat === catToDelete.id) setCat("all");
      toast.success(`${catToDelete.name} category deleted`);
      setCatToDelete(null);
    } catch (err) {
      const msg = getErrorMessage(err, `Failed to delete ${catToDelete.name} category`);
      setPageError(msg);
      toast.error(msg);
    }
  };

  const restoreMenu = async () => {
    setPageError("");
    try {
      await productsService.reset();
      await categoriesService.reset();
      toast.success("Menu restored to the original items");
    } catch (err) {
      const msg = getErrorMessage(err, "Failed to restore original menu");
      setPageError(msg);
      toast.error(msg);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-4xl">Products</h1><p className="text-sm text-muted-foreground">Changes show on the website and staff app right away</p></div>
        {canEdit && <div className="flex gap-2">
          <Button variant="outline" onClick={() => { setPageError(""); setCatDraft({ name: "", tagline: "", image: categories[0]?.image ?? "" }); }}><FolderPlus className="h-4 w-4" />Add category</Button>
          <Button variant="flame" onClick={() => { setPageError(""); setDraft(emptyDraft(categories)); }}><Plus className="h-4 w-4" />Add product</Button>
        </div>}
      </div>

      {pageError && <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{pageError}</p>}

      <div className="flex flex-wrap gap-2">
        {categories.map((c) => (
          <span key={c.id} className="flex items-center gap-1 rounded-full border bg-card py-1 pl-4 pr-1 text-sm font-semibold">
            {c.name}
            <span className="text-xs font-normal text-muted-foreground">({catProductCount(c.id)})</span>
            {canEdit && <>
              <Button size="icon" variant="ghost" className="h-7 w-7" aria-label={`Edit ${c.name} category`} onClick={() => { setPageError(""); setCatDraft(structuredClone(c)); }}><Pencil className="h-3.5 w-3.5" /></Button>
              <Button size="icon" variant="ghost" className="h-7 w-7" aria-label={`Delete ${c.name} category`} onClick={() => { setPageError(""); setCatToDelete(c); }}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
            </>}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[["Total", stats.total], ["Available", stats.on], ["Sold out", stats.off], ["Popular", stats.popular]].map(([l, v]) => (
          <div key={l} className="rounded-xl border bg-card p-4"><p className="text-xs text-muted-foreground">{l}</p><p className="text-2xl font-bold">{v}</p></div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-56 flex-1"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input aria-label="Search products" className="pl-9" placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <Select value={cat} onValueChange={setCat}><SelectTrigger className="w-44" aria-label="Category filter"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All categories</SelectItem>{categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent></Select>
        <Select value={avail} onValueChange={setAvail}><SelectTrigger className="w-40" aria-label="Availability filter"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Any status</SelectItem><SelectItem value="on">Available</SelectItem><SelectItem value="off">Sold out</SelectItem></SelectContent></Select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border bg-card py-16 text-center text-muted-foreground">No products match.</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p) => (
            <article key={p.id} className="overflow-hidden rounded-2xl border bg-card">
              <div className="relative">
                <img src={p.image} alt={p.name} className={cn("h-40 w-full object-cover", !p.available && "opacity-50 grayscale")} />
                <div className="absolute left-2 top-2 flex gap-1">
                  {p.popular && <span className="flex items-center gap-1 rounded-full bg-background/90 px-2 py-0.5 text-xs font-semibold"><Star className="h-3 w-3 text-primary" />Popular</span>}
                  {p.spicy && <span className="flex items-center gap-1 rounded-full bg-background/90 px-2 py-0.5 text-xs font-semibold"><Flame className="h-3 w-3 text-destructive" />Spicy</span>}
                </div>
              </div>
              <div className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0"><p className="truncate font-semibold">{p.name}</p><p className="text-xs text-muted-foreground">{categories.find((c) => c.id === p.categoryId)?.name} · {p.sizes.length} sizes · {p.addOns.length} add-ons</p></div>
                  <p className="font-bold">{`${p.sizes.length > 1 ? "from " : ""}${formatPKR(fromPrice(p))}`}</p>
                </div>
                <p className="line-clamp-2 text-sm text-muted-foreground">{p.description}</p>
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-sm"><Switch aria-label={`${p.name} available`} disabled={!canEdit} checked={p.available} onCheckedChange={(v) => toggle(p, v)} />{p.available ? "Available" : "Sold out"}</label>
                  {canEdit && <div className="flex gap-1">
                    <Button size="icon" variant="ghost" aria-label={`Edit ${p.name}`} onClick={() => { setPageError(""); setDraft(structuredClone(p)); }}><Pencil className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" aria-label={`Delete ${p.name}`} onClick={() => { setPageError(""); setToDelete(p); }}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {perms.isAdmin && <button className="text-xs text-muted-foreground underline" onClick={restoreMenu}>Restore original menu</button>}

      <ProductForm draft={draft} categories={categories} onClose={() => setDraft(null)} />
      <CategoryForm draft={catDraft} onClose={() => setCatDraft(null)} />

      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete {toDelete?.name}?</AlertDialogTitle><AlertDialogDescription>It will be removed from the website and the staff app. Past orders keep their details.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Keep it</AlertDialogCancel><AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!catToDelete} onOpenChange={(o) => !o && setCatToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete the {catToDelete?.name} category?</AlertDialogTitle><AlertDialogDescription>{catToDelete && catProductCount(catToDelete.id) > 0 ? `It still has ${catProductCount(catToDelete.id)} product(s). Move or delete them first.` : "It will be removed from the website and the staff app."}</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Keep it</AlertDialogCancel>{catToDelete && catProductCount(catToDelete.id) === 0 && <AlertDialogAction onClick={confirmCatDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>}</AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function CategoryForm({ draft, onClose }: { draft: CatDraft | null; onClose: () => void }) {
  return (
    <Dialog open={!!draft} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        {draft && <CategoryFormBody key={draft.id ?? "new"} initial={draft} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}

function CategoryFormBody({ initial, onClose }: { initial: CatDraft; onClose: () => void }) {
  const [d, setD] = useState<CatDraft>(initial);
  const [error, setError] = useState("");
  const isNew = !initial.id;

  const uploads = useUploadSession();

  const onImage = async (f?: File) => {
    if (!f) return;
    setError("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) {
      const msg = "Choose a JPEG, PNG or WebP image";
      setError(msg);
      toast.error(msg);
      return;
    }
    if (f.size > 1_500_000) {
      const msg = "Image must be under 1.5 MB";
      setError(msg);
      toast.error(msg);
      return;
    }
    try {
      const image = await productsService.uploadImage(f);
      uploads.track(image);
      setD((s) => ({ ...s, image }));
    } catch (err) {
      const msg = getErrorMessage(err, "Image upload failed");
      setError(msg);
      toast.error(msg);
    }
  };

  const submit = async () => {
    setError("");
    if (d.name.trim().length < 2) { setError("Enter a category name"); return; }
    try {
      const data = { name: d.name.trim(), tagline: d.tagline.trim(), image: d.image };
      if (d.id) await categoriesService.update(d.id, data); else await categoriesService.create(data);
      uploads.keep(data.image);
      toast.success(`${data.name} ${isNew ? "added" : "saved"}`);
      onClose();
    } catch (err) {
      const msg = getErrorMessage(err, isNew ? "Failed to add category" : "Failed to save category");
      setError(msg);
      toast.error(msg);
    }
  };

  return (
    <>
      <DialogHeader><DialogTitle className="text-2xl">{isNew ? "Add category" : `Edit ${initial.name}`}</DialogTitle></DialogHeader>
      <div className="space-y-3">
        {d.image && <img src={d.image} alt="Category preview" className="aspect-4/3 w-full rounded-xl object-cover" />}
        <Label className="block cursor-pointer rounded-md border py-2 text-center text-sm font-semibold hover:bg-accent">{d.image ? "Change photo" : "Add photo"}<input type="file" accept="image/*" className="sr-only" onChange={(e) => onImage(e.target.files?.[0])} /></Label>
        <div className="space-y-1"><Label htmlFor="cname">Name</Label><Input id="cname" maxLength={30} value={d.name} onChange={(e) => setD((s) => ({ ...s, name: e.target.value }))} /></div>
        <div className="space-y-1"><Label htmlFor="ctag">Tagline (shown on the home page)</Label><Input id="ctag" maxLength={60} value={d.tagline} onChange={(e) => setD((s) => ({ ...s, tagline: e.target.value }))} /></div>
        {error && <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
      </div>
      <DialogFooter><Button variant="outline" onClick={onClose}>Cancel</Button><Button variant="flame" onClick={submit}>{isNew ? "Add category" : "Save changes"}</Button></DialogFooter>
    </>
  );
}

function OptionRows<T extends Variation | AddOn>({ label, rows, onChange, pricePrefix }: { label: string; rows: T[]; onChange: (r: T[]) => void; pricePrefix: string }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between"><Label>{label}</Label><Button type="button" size="sm" variant="outline" onClick={() => onChange([...rows, { id: `opt-${Date.now()}`, name: "", price: 0 } as T])}><Plus className="h-3 w-3" />Add</Button></div>
      {rows.map((r, i) => (
        <div key={r.id} className="flex gap-2">
          <Input aria-label={`${label} name ${i + 1}`} placeholder="Name" value={r.name} onChange={(e) => onChange(rows.map((x, j) => j === i ? { ...x, name: e.target.value } : x))} />
          <div className="relative w-32"><span className="absolute left-2 top-2.5 text-xs text-muted-foreground">{pricePrefix}</span><Input aria-label={`${label} price ${i + 1}`} type="number" min={0} className="pl-8" value={r.price} onChange={(e) => onChange(rows.map((x, j) => j === i ? { ...x, price: Math.max(0, Number(e.target.value) || 0) } : x))} /></div>
          <Button type="button" size="icon" variant="ghost" aria-label={`Remove ${label} ${i + 1}`} onClick={() => onChange(rows.filter((_, j) => j !== i))}><X className="h-4 w-4" /></Button>
        </div>
      ))}
    </div>
  );
}

function ProductForm({ draft, categories, onClose }: { draft: Draft | null; categories: Category[]; onClose: () => void }) {
  return (
    <Dialog open={!!draft} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        {draft && <FormBody key={draft.id ?? "new"} initial={draft} categories={categories} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}

function FormBody({ initial, categories, onClose }: { initial: Draft; categories: Category[]; onClose: () => void }) {
  const [d, setD] = useState<Draft>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const isNew = !initial.id;
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((s) => ({ ...s, [k]: v }));
  const uploads = useUploadSession();

  const onImage = async (f?: File) => {
    if (!f) return;
    setErrors((prev) => ({ ...prev, ["submit"]: "" }));
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) {
      const msg = "Choose a JPEG, PNG or WebP image";
      setErrors((prev) => ({ ...prev, ["submit"]: msg }));
      toast.error(msg);
      return;
    }
    if (f.size > 1_500_000) {
      const msg = "Image must be under 1.5 MB";
      setErrors((prev) => ({ ...prev, ["submit"]: msg }));
      toast.error(msg);
      return;
    }
    try {
      const image = await productsService.uploadImage(f);
      uploads.track(image);
      set("image", image);
    } catch (err) {
      const msg = getErrorMessage(err, "Image upload failed");
      setErrors((prev) => ({ ...prev, ["submit"]: msg }));
      toast.error(msg);
    }
  };

  const submit = async () => {
    const e: Record<string, string> = {};
    if (d.name.trim().length < 2) e["name"] = "Enter a product name";
    if (d.description.trim().length < 5) e["description"] = "Add a short description";
    const sizes = d.sizes.filter((s) => s.name.trim());
    if (!sizes.length && !(d.basePrice > 0)) e["basePrice"] = "Price must be more than 0";
    if (sizes.some((s) => !(s.price > 0))) e["sizes"] = "Every size needs a price";
    setErrors(e);
    if (Object.keys(e).length) return;

    try {
      const clean = (rows: (Variation | AddOn)[]) => rows.filter((r) => r.name.trim()).map((r) => ({ ...r, id: r.id.startsWith("opt-") ? slugify(r.name) : r.id, name: r.name.trim() }));
      const data = { ...d, name: d.name.trim(), description: d.description.trim(), basePrice: Math.round(sizes.length ? fromPrice({ basePrice: 0, sizes }) : d.basePrice), sizes: clean(sizes), addOns: clean(d.addOns) };
      const { id, ...rest } = data;
      if (id) await productsService.update(id, rest); else await productsService.create(rest);
      uploads.keep(rest.image);
      toast.success(`${data.name} ${isNew ? "added" : "saved"}`);
      onClose();
    } catch (err) {
      const msg = getErrorMessage(err, isNew ? "Failed to add product" : "Failed to save product");
      setErrors({ ["submit"]: msg });
      toast.error(msg);
    }
  };

  const namedSizes = d.sizes.filter((s) => s.name.trim());
  const err = (k: string) => errors[k] && <p className="text-xs text-destructive">{errors[k]}</p>;

  return (
    <>
      <DialogHeader><DialogTitle className="text-2xl">{isNew ? "Add product" : `Edit ${initial.name}`}</DialogTitle></DialogHeader>
      <div className="grid gap-4 sm:grid-cols-[160px_1fr]">
        <div className="space-y-2">
          <img src={d.image} alt="Product preview" className="aspect-square w-full rounded-xl object-cover" />
          <Label className="block cursor-pointer rounded-md border py-2 text-center text-sm font-semibold hover:bg-accent">Change photo<input type="file" accept="image/*" className="sr-only" onChange={(e) => onImage(e.target.files?.[0])} /></Label>
        </div>
        <div className="space-y-3">
          <div className="space-y-1"><Label htmlFor="pname">Name</Label><Input id="pname" maxLength={60} value={d.name} onChange={(e) => set("name", e.target.value)} />{err("name")}</div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label>Category</Label>
              <Select value={d.categoryId} onValueChange={(v) => setD((s) => ({ ...s, categoryId: v, image: isNew && s.image === categories.find((c) => c.id === s.categoryId)?.image ? categories.find((c) => c.id === v)!.image : s.image }))}>
                <SelectTrigger aria-label="Category"><SelectValue /></SelectTrigger><SelectContent>{categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1"><Label htmlFor="pprice">Price (PKR)</Label>{namedSizes.length ? <p className="rounded-md border bg-muted px-3 py-2 text-sm text-muted-foreground">From {formatPKR(fromPrice({ basePrice: 0, sizes: namedSizes }))} (cheapest size)</p> : <Input id="pprice" type="number" min={0} value={d.basePrice || ""} onChange={(e) => set("basePrice", Number(e.target.value))} />}{err("basePrice")}</div>
          </div>
          <div className="space-y-1"><Label htmlFor="pdesc">Description</Label><Textarea id="pdesc" maxLength={200} value={d.description} onChange={(e) => set("description", e.target.value)} />{err("description")}</div>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">Leave sizes empty for a one-size item. Each size price is the full item price.</p>
      <OptionRows label="Sizes" pricePrefix="Rs" rows={d.sizes} onChange={(r) => set("sizes", r)} />{err("sizes")}
      <OptionRows label="Add-ons" pricePrefix="+Rs" rows={d.addOns} onChange={(r) => set("addOns", r)} />
      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2 text-sm"><Switch checked={d.available} onCheckedChange={(v) => set("available", v)} />Available</label>
        <label className="flex items-center gap-2 text-sm"><Switch checked={!!d.popular} onCheckedChange={(v) => set("popular", v)} />Popular</label>
        <label className="flex items-center gap-2 text-sm"><Switch checked={!!d.spicy} onCheckedChange={(v) => set("spicy", v)} />Spicy</label>
      </div>
      {errors["submit"] && <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{errors["submit"]}</p>}
      <DialogFooter><Button variant="outline" onClick={onClose}>Cancel</Button><Button variant="flame" onClick={submit}>{isNew ? "Add product" : "Save changes"}</Button></DialogFooter>
    </>
  );
}
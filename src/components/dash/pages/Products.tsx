"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowSquareOut, Copy, Eye, GridFour, ListBullets, PencilSimple, Plus, Rocket, Star, Trash, Package } from "@phosphor-icons/react";
import { toast } from "sonner";
import type { Product, ShopCategory } from "@/lib/types";
import { db, useSession, useShopMap } from "@/lib/db";
import { CAT, MARKET_CATEGORIES } from "@/lib/catalog";
import { discount } from "@/lib/search";
import { cn, img, money } from "@/lib/utils";
import { Btn, Card, PageHeader, SearchInput, Select, Table, Tabs, Td, Th, Toggle } from "../kit";
import { ImageUploader } from "../ImageUploader";
import { Drawer, Empty, ShopLogo, Stars } from "../../ui";
import { EASE } from "../../motion";

type Draft = Omit<Product, "id" | "createdAt"> & { id?: string };

export function ProductsPage() {
  const sp = useSearchParams();
  const role = useSession((s) => s.role);
  const shopId = useSession((s) => s.shopId);
  const all = db.products.use();
  const shops = db.shops.use();
  const shopMap = useShopMap();
  const shop = shopId ? shopMap.get(shopId) : undefined;
  const isAdmin = role === "admin";

  const [tab, setTab] = useState<"all" | "live" | "draft" | "out">("all");
  const [q, setQ] = useState("");
  const [shopF, setShopF] = useState("all");
  const [cat, setCat] = useState("all");
  const [view, setView] = useState<"grid" | "table">(isAdmin ? "table" : "grid");
  const [edit, setEdit] = useState<Draft | null>(null);
  const [limit, setLimit] = useState(60);

  const mine = useMemo(() => (isAdmin ? all : all.filter((p) => p.shopId === shopId)), [all, isAdmin, shopId]);
  const list = useMemo(
    () =>
      mine
        .filter((p) => (tab === "all" ? true : tab === "live" ? p.published : tab === "draft" ? !p.published : p.stock <= 0))
        .filter((p) => shopF === "all" || p.shopId === shopF)
        .filter((p) => cat === "all" || p.category === cat)
        .filter((p) => !q || `${p.name} ${p.brand} ${shopMap.get(p.shopId)?.name}`.toLowerCase().includes(q.toLowerCase()))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [mine, tab, shopF, cat, q, shopMap]
  );

  const blank = (): Draft => ({
    shopId: shopId ?? "",
    name: "",
    category: (shop?.category && CAT[shop.category].marketplace ? shop.category : "eyewear") as ShopCategory,
    brand: "",
    price: 0,
    images: [],
    description: "",
    stock: 10,
    rating: 0,
    reviews: 0,
    sold: 0,
    published: true,
    tags: [],
  });
  useEffect(() => {
    if (sp.get("new") === "1" && !isAdmin) setEdit(blank());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!isAdmin && shop && !shop.marketplace)
    return (
      <>
        <PageHeader title="My products" />
        <Card>
          <Empty icon={<Package size={26} />} title={`${CAT[shop.category].label} shops sell in person`} sub="Online selling is open for retail categories. Ask the mall office to enable the marketplace for your shop." />
        </Card>
      </>
    );

  const setPub = (p: Product, v: boolean) => {
    db.products.update(p.id, { published: v });
    toast.success(v ? "Published — now live on the marketplace" : "Unpublished — hidden from customers");
  };

  return (
    <>
      <PageHeader
        title={isAdmin ? "Marketplace products" : "My products"}
        sub={isAdmin ? `${all.length} products from ${new Set(all.map((p) => p.shopId)).size} shops. Hide anything that breaks mall rules, or feature the best on the homepage.` : "Add photos, set a price and publish — customers see it on the Bashundhara City marketplace instantly."}
        actions={
          !isAdmin && (
            <>
              <Link href={`/shops/${shopId}`} target="_blank">
                <Btn>
                  <ArrowSquareOut size={15} /> View my store
                </Btn>
              </Link>
              <Btn variant="primary" onClick={() => setEdit(blank())}>
                <Plus size={16} weight="bold" /> Add product
              </Btn>
            </>
          )
        }
      />

      <Card pad={false}>
        <div className="px-4 pt-2">
          <Tabs
            value={tab}
            onChange={setTab}
            items={[
              { key: "all", label: "All", count: mine.length },
              { key: "live", label: "Published", count: mine.filter((p) => p.published).length, tone: "ok" },
              { key: "draft", label: "Drafts / hidden", count: mine.filter((p) => !p.published).length },
              { key: "out", label: "Out of stock", count: mine.filter((p) => p.stock <= 0).length, tone: "bad" },
            ]}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2 border-b border-line p-4">
          <SearchInput value={q} onChange={setQ} placeholder="Search products" className="w-full sm:w-64" />
          {isAdmin && (
            <Select value={shopF} onChange={setShopF}>
              <option value="all">All shops</option>
              {shops
                .filter((s) => s.marketplace)
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
            </Select>
          )}
          <Select value={cat} onChange={setCat}>
            <option value="all">All categories</option>
            {MARKET_CATEGORIES.map((c) => (
              <option key={c.key} value={c.key}>
                {c.label}
              </option>
            ))}
          </Select>
          <div className="ms-auto flex overflow-hidden rounded-[8px] border border-line">
            <button onClick={() => setView("grid")} className={cn("grid h-9 w-10 place-items-center", view === "grid" ? "bg-ink text-bg" : "text-ink-muted")} aria-label="Grid">
              <GridFour size={16} />
            </button>
            <button onClick={() => setView("table")} className={cn("grid h-9 w-10 place-items-center", view === "table" ? "bg-ink text-bg" : "text-ink-muted")} aria-label="Table">
              <ListBullets size={16} />
            </button>
          </div>
        </div>

        {list.length === 0 ? (
          <Empty icon={<Package size={26} />} title="No products here" sub={isAdmin ? "Try another filter." : "Add your first product — it takes a minute."} action={!isAdmin && <Btn variant="primary" onClick={() => setEdit(blank())}><Plus size={15} /> Add product</Btn>} />
        ) : view === "grid" ? (
          <div className="grid grid-cols-2 gap-4 p-4 md:grid-cols-3 xl:grid-cols-5">
            {list.slice(0, limit).map((p, i) => (
              <motion.div key={p.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 15) * 0.02, ease: EASE }} className="group overflow-hidden rounded-[10px] border border-line bg-surface">
                <div className="relative aspect-square overflow-hidden bg-bg-soft">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img(p.images[0], 400, 400)} alt="" className={cn("h-full w-full object-cover transition duration-700 group-hover:scale-105", !p.published && "opacity-50 grayscale")} />
                  <span className={cn("pill absolute start-2 top-2", p.published ? "pill-ok" : "pill-mute")}>{p.published ? "Live" : "Hidden"}</span>
                  {p.stock <= 0 && <span className="pill pill-bad absolute end-2 top-2">Sold out</span>}
                  <div className="absolute inset-x-2 bottom-2 flex gap-1.5 opacity-0 transition group-hover:opacity-100">
                    <button onClick={() => setEdit(p)} className="flex h-8 flex-1 items-center justify-center gap-1 rounded-[6px] bg-white text-[12px] font-semibold text-black">
                      <PencilSimple size={13} /> Edit
                    </button>
                    <Link href={`/marketplace/${p.id}`} target="_blank" className="grid h-8 w-8 place-items-center rounded-[6px] bg-white text-black">
                      <Eye size={14} />
                    </Link>
                  </div>
                </div>
                <div className="p-3">
                  {isAdmin && <p className="truncate text-[11.5px] text-ink-muted">{shopMap.get(p.shopId)?.name}</p>}
                  <p className="line-clamp-1 text-[13.5px] font-medium text-ink">{p.name}</p>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="text-[14px] font-bold tabular text-ink">{money(p.price)}</span>
                    <span className={cn("text-[12px]", p.stock <= 0 ? "text-bad-ink" : p.stock <= 5 ? "text-warn-ink" : "text-ink-muted")}>{p.stock} in stock</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-line pt-2">
                    <span className="text-[12px] text-ink-muted">{p.published ? "Published" : "Unpublished"}</span>
                    <Toggle on={p.published} onChange={(v) => setPub(p, v)} label="Published" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <Table>
            <thead className="border-b border-line bg-surface-2">
              <tr>
                <Th>Product</Th>
                {isAdmin && <Th>Shop</Th>}
                <Th className="text-end">Price</Th>
                <Th className="text-end">Stock</Th>
                <Th>Rating</Th>
                <Th className="text-end">Sold</Th>
                {isAdmin && <Th>Featured</Th>}
                <Th>Live</Th>
                <Th />
              </tr>
            </thead>
            <tbody>
              {list.slice(0, limit).map((p) => (
                <tr key={p.id} className="border-b border-line hover:bg-bg-soft">
                  <Td>
                    <span className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img(p.images[0], 80, 80)} alt="" className="h-10 w-10 rounded-[6px] object-cover" />
                      <span className="min-w-0">
                        <span className="block max-w-[260px] truncate font-medium text-ink">{p.name}</span>
                        <span className="text-[12px] text-ink-muted">{CAT[p.category].short} · {p.brand}</span>
                      </span>
                    </span>
                  </Td>
                  {isAdmin && (
                    <Td>
                      <span className="flex items-center gap-2">
                        {shopMap.get(p.shopId) && <ShopLogo shop={shopMap.get(p.shopId)!} size={24} />}
                        <span className="max-w-[160px] truncate">{shopMap.get(p.shopId)?.name}</span>
                      </span>
                    </Td>
                  )}
                  <Td className="text-end tabular">
                    <span className="font-semibold text-ink">{money(p.price)}</span>
                    {discount(p) > 0 && <span className="block text-[11.5px] text-ok-ink">−{discount(p)}%</span>}
                  </Td>
                  <Td className={cn("text-end tabular", p.stock <= 0 ? "font-semibold text-bad-ink" : p.stock <= 5 ? "text-warn-ink" : "")}>{p.stock}</Td>
                  <Td>
                    <Stars value={p.rating} size={11} />
                  </Td>
                  <Td className="text-end tabular">{p.sold}</Td>
                  {isAdmin && (
                    <Td>
                      <button onClick={() => { db.products.update(p.id, { featured: !p.featured }); toast.success(p.featured ? "Removed from featured" : "Featured on the homepage"); }} className={cn("grid h-8 w-8 place-items-center rounded-full transition", p.featured ? "text-[#F5A524]" : "text-line hover:text-ink-muted")} aria-label="Feature">
                        <Star size={18} weight="fill" />
                      </button>
                    </Td>
                  )}
                  <Td>
                    <Toggle on={p.published} onChange={(v) => setPub(p, v)} label="Published" />
                  </Td>
                  <Td className="text-end">
                    <Btn size="sm" variant="ghost" onClick={() => setEdit(p)}>
                      <PencilSimple size={14} /> Edit
                    </Btn>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
        {limit < list.length && (
          <div className="flex justify-center border-t border-line p-4">
            <Btn onClick={() => setLimit((l) => l + 60)}>Show more ({list.length - limit})</Btn>
          </div>
        )}
      </Card>

      <ProductEditor draft={edit} onClose={() => setEdit(null)} />
    </>
  );
}

function ProductEditor({ draft, onClose }: { draft: Draft | null; onClose: () => void }) {
  const [d, setD] = useState<Draft | null>(draft);
  const [tagText, setTagText] = useState("");
  const shopMap = useShopMap();
  useEffect(() => {
    setD(draft);
    setTagText(draft?.tags.join(", ") ?? "");
  }, [draft]);
  if (!d) return <Drawer open={false} onClose={onClose}>{null}</Drawer>;
  const shop = shopMap.get(d.shopId);
  const up = (patch: Partial<Draft>) => setD({ ...d, ...patch });
  const off = d.compareAt && d.compareAt > d.price ? Math.round((1 - d.price / d.compareAt) * 100) : 0;

  const save = (publish: boolean) => {
    if (!d.name.trim()) return toast.error("Give the product a name.");
    if (!d.images.length) return toast.error("Add at least one photo.");
    if (!d.price || d.price <= 0) return toast.error("Set a price.");
    const tags = tagText
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);
    const data = { ...d, name: d.name.trim(), brand: d.brand.trim() || shop?.name || "", tags, published: publish, compareAt: d.compareAt && d.compareAt > d.price ? d.compareAt : undefined };
    if (d.id) {
      db.products.update(d.id, data);
      toast.success(publish ? "Saved & live on the marketplace" : "Saved as hidden draft");
    } else {
      const { id: _omit, ...rest } = data;
      void _omit;
      const created = db.products.create({ ...rest, id: `p-${Date.now().toString(36)}` });
      toast.success(publish ? "Published! 🎉" : "Draft saved", { description: publish ? "Customers can now find it in search." : undefined, action: publish ? { label: "View", onClick: () => window.open(`/marketplace/${created.id}`, "_blank") } : undefined });
    }
    onClose();
  };

  return (
    <Drawer open={!!draft} onClose={onClose} width="max-w-5xl" label="Product editor">
      <div className="flex items-center justify-between border-b border-line px-6 py-4">
        <div>
          <p className="text-[18px] font-semibold text-ink">{d.id ? "Edit product" : "Add a product"}</p>
          <p className="text-[12.5px] text-ink-muted">{shop?.name}</p>
        </div>
        <button onClick={onClose} className="text-[13px] text-ink-muted hover:text-ink">
          Close
        </button>
      </div>
      <div className="grid flex-1 overflow-y-auto lg:grid-cols-[1fr_320px]">
        <div className="space-y-6 p-6">
          <section>
            <p className="label">Photos</p>
            <ImageUploader value={d.images} onChange={(images) => up({ images })} />
          </section>
          <section className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label">Product name *</label>
              <input className="field" placeholder="e.g. Polarized Aviator Sunglasses" value={d.name} onChange={(e) => up({ name: e.target.value })} />
            </div>
            <div>
              <label className="label">Category</label>
              <select className="field" value={d.category} onChange={(e) => up({ category: e.target.value as ShopCategory })}>
                {MARKET_CATEGORIES.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Brand</label>
              <input className="field" placeholder={shop?.name} value={d.brand} onChange={(e) => up({ brand: e.target.value })} />
            </div>
            <div>
              <label className="label">Price (৳) *</label>
              <input type="number" min={0} className="field tabular" value={d.price || ""} onChange={(e) => up({ price: Number(e.target.value) })} />
            </div>
            <div>
              <label className="label">
                Original price (৳) <span className="font-normal text-ink-muted">— shows a sale badge</span>
              </label>
              <input type="number" min={0} className="field tabular" value={d.compareAt ?? ""} onChange={(e) => up({ compareAt: e.target.value ? Number(e.target.value) : undefined })} />
            </div>
            <div>
              <label className="label">Stock</label>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => up({ stock: Math.max(0, d.stock - 1) })} className="grid h-11 w-11 place-items-center rounded-[8px] border border-line text-[18px]">
                  −
                </button>
                <input type="number" min={0} className="field text-center tabular" value={d.stock} onChange={(e) => up({ stock: Math.max(0, Number(e.target.value)) })} />
                <button type="button" onClick={() => up({ stock: d.stock + 1 })} className="grid h-11 w-11 place-items-center rounded-[8px] border border-line text-[18px]">
                  +
                </button>
              </div>
            </div>
            <div>
              <label className="label">Search words</label>
              <input className="field" placeholder="sunglasses, shades, polarized" value={tagText} onChange={(e) => setTagText(e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Description</label>
              <textarea className="field" rows={4} placeholder="Material, size, warranty, what's in the box…" value={d.description} onChange={(e) => up({ description: e.target.value })} />
            </div>
          </section>
        </div>
        <aside className="border-s border-line bg-surface-2 p-6">
          <p className="meta-label mb-3">Customer preview</p>
          <div className="overflow-hidden rounded-[10px] border border-line bg-surface">
            <div className="relative aspect-[4/5] bg-bg-soft">
              {d.images[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={img(d.images[0], 500, 600)} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="grid h-full place-items-center text-[12.5px] text-ink-muted">Your cover photo</div>
              )}
              {off > 0 && <span className="absolute start-2 top-2 rounded-[3px] bg-accent px-2 py-1 text-[11px] font-bold text-white">−{off}%</span>}
            </div>
            <div className="p-3">
              <p className="text-[11.5px] text-ink-muted">
                {shop?.name} · L{shop?.floor}
              </p>
              <p className="mt-0.5 line-clamp-2 text-[14px] font-medium text-ink">{d.name || "Product name"}</p>
              <p className="mt-1.5 flex items-baseline gap-2">
                <span className="text-[15px] font-bold text-ink">{d.price ? money(d.price) : "৳ —"}</span>
                {off > 0 && <span className="text-[12px] text-ink-muted line-through">{money(d.compareAt!)}</span>}
              </p>
            </div>
          </div>
          <ul className="mt-5 space-y-2 text-[12.5px]">
            {[
              [d.images.length > 0, "At least one photo"],
              [d.images.length >= 3, "3+ photos sell better"],
              [!!d.name.trim(), "Clear product name"],
              [d.price > 0, "Price set"],
              [d.description.length > 40, "Helpful description"],
            ].map(([ok, l]) => (
              <li key={l as string} className={cn("flex items-center gap-2", ok ? "text-ok-ink" : "text-ink-muted")}>
                <span className={cn("grid h-4 w-4 place-items-center rounded-full text-[10px]", ok ? "bg-[#12B76A] text-white" : "border border-line")}>{ok ? "✓" : ""}</span>
                {l as string}
              </li>
            ))}
          </ul>
        </aside>
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-line px-6 py-4">
        {d.id && (
          <>
            <Btn
              variant="danger"
              onClick={() => {
                if (confirm("Delete this product?")) {
                  db.products.remove(d.id!);
                  toast("Product deleted");
                  onClose();
                }
              }}
            >
              <Trash size={15} /> Delete
            </Btn>
            <Btn
              variant="ghost"
              onClick={() => {
                const { id: _i, ...rest } = d;
                void _i;
                setD({ ...rest, name: `${d.name} (copy)`, published: false });
                toast("Duplicated — edit and save");
              }}
            >
              <Copy size={15} /> Duplicate
            </Btn>
          </>
        )}
        <span className="ms-auto" />
        <Btn onClick={() => save(false)}>Save as draft</Btn>
        <Btn variant="primary" onClick={() => save(true)}>
          <Rocket size={15} weight="fill" /> {d.id && d.published ? "Save changes" : "Publish now"}
        </Btn>
      </div>
    </Drawer>
  );
}

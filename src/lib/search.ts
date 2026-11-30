import type { FloorId, Product, Shop, ShopCategory } from "./types";
import { CAT, MARKET_CATEGORIES } from "./catalog";

/**
 * Marketplace search: forgiving, typo-tolerant, understands synonyms and
 * Banglish ("shari", "panjabi", "chosma"), and ranks by where the word matched.
 */
const SYNONYMS: Record<string, string[]> = {
  sunglass: ["sunglasses", "shades", "eyewear", "chosma", "chashma", "goggles", "glasses"],
  glass: ["glasses", "spectacles", "frame", "eyewear", "chosma"],
  phone: ["mobile", "smartphone", "iphone", "samsung", "handset"],
  shoe: ["shoes", "sneaker", "sneakers", "footwear", "juta", "boot", "boots"],
  watch: ["watches", "smartwatch", "ghori", "timepiece"],
  perfume: ["fragrance", "attar", "oud", "scent", "edp", "parfum"],
  saree: ["sari", "shari", "sharee", "jamdani"],
  panjabi: ["punjabi", "kurta", "eid"],
  bag: ["bags", "handbag", "tote", "backpack", "purse", "crossbody"],
  headphone: ["headphones", "earphone", "earbuds", "earbud", "headset", "airpods", "audio"],
  laptop: ["notebook", "computer", "macbook"],
  toy: ["toys", "game", "kids"],
  makeup: ["cosmetics", "lipstick", "beauty", "palette"],
  jewellery: ["jewelry", "gold", "necklace", "ring", "earrings", "bangles", "gohona"],
  tshirt: ["t-shirt", "tee", "tshirts"],
  camera: ["dslr", "mirrorless", "photography"],
};
const SYN_INDEX = new Map<string, string[]>();
for (const [k, vs] of Object.entries(SYNONYMS)) {
  const group = [k, ...vs];
  for (const w of group) SYN_INDEX.set(w, group);
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/t-shirt/g, "tshirt")
    .replace(/[^a-z0-9ঀ-৿ ]+/g, " ");
const stem = (w: string) => (w.length > 4 && w.endsWith("es") && !w.endsWith("ses") ? w.slice(0, -2) : w.length > 3 && w.endsWith("s") ? w.slice(0, -1) : w);
export const tokens = (s: string) => norm(s).split(/\s+/).filter(Boolean).map(stem);

function lev1(a: string, b: string) {
  // true if edit distance ≤ 1
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0,
    j = 0,
    edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else {
      i++;
      j++;
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

function expand(q: string): string[] {
  const set = new Set<string>([q]);
  const g = SYN_INDEX.get(q);
  if (g) g.forEach((w) => set.add(stem(w)));
  return [...set];
}

function matchWord(word: string, field: string[]): number {
  let best = 0;
  for (const f of field) {
    if (f === word) return 1;
    if (f.startsWith(word) && word.length >= 2) best = Math.max(best, 0.85);
    else if (word.length >= 5 && lev1(word, f)) best = Math.max(best, 0.7);
  }
  return best;
}

export interface Indexed {
  p: Product;
  name: string[];
  tags: string[];
  brand: string[];
  cat: string[];
  shop: string[];
  desc: string[];
}

export function buildIndex(products: Product[], shops: Map<string, Shop>): Indexed[] {
  return products.map((p) => ({
    p,
    name: tokens(p.name),
    tags: p.tags.flatMap(tokens),
    brand: tokens(p.brand),
    cat: tokens(CAT[p.category]?.label ?? p.category),
    shop: tokens(shops.get(p.shopId)?.name ?? ""),
    desc: tokens(p.description),
  }));
}

/** Score a product for a query (0 = no match). Every query word must match somewhere. */
export function score(ix: Indexed, q: string): number {
  const words = tokens(q);
  if (!words.length) return 1;
  let total = 0;
  for (const w of words) {
    let best = 0;
    for (const v of expand(w)) {
      const exact = v === w ? 1 : 0.9;
      best = Math.max(
        best,
        matchWord(v, ix.name) * 5 * exact,
        matchWord(v, ix.tags) * 4 * exact,
        matchWord(v, ix.brand) * 3 * exact,
        matchWord(v, ix.cat) * 2.5 * exact,
        matchWord(v, ix.shop) * 2 * exact,
        matchWord(v, ix.desc) * 0.8 * exact
      );
    }
    if (best === 0) return 0;
    total += best;
  }
  return total;
}

export type SortKey = "relevance" | "price-asc" | "price-desc" | "rating" | "newest" | "popular" | "discount";
export const SORTS: { key: SortKey; label: string }[] = [
  { key: "relevance", label: "Best match" },
  { key: "popular", label: "Best selling" },
  { key: "price-asc", label: "Price: low to high" },
  { key: "price-desc", label: "Price: high to low" },
  { key: "rating", label: "Top rated" },
  { key: "discount", label: "Biggest discount" },
  { key: "newest", label: "Newest" },
];

export interface Filters {
  q: string;
  cats: ShopCategory[];
  shops: string[];
  floors: FloorId[];
  min: number | null;
  max: number | null;
  rating: number;
  inStock: boolean;
  onSale: boolean;
  sort: SortKey;
}
export const EMPTY_FILTERS: Filters = { q: "", cats: [], shops: [], floors: [], min: null, max: null, rating: 0, inStock: false, onSale: false, sort: "relevance" };

export const discount = (p: Product) => (p.compareAt && p.compareAt > p.price ? Math.round((1 - p.price / p.compareAt) * 100) : 0);

export function runSearch(index: Indexed[], shops: Map<string, Shop>, f: Filters, opts: { ignore?: (keyof Filters)[] } = {}) {
  const ig = new Set(opts.ignore ?? []);
  const out: { p: Product; s: number }[] = [];
  for (const ix of index) {
    const p = ix.p;
    if (!p.published) continue;
    if (!ig.has("cats") && f.cats.length && !f.cats.includes(p.category)) continue;
    if (!ig.has("shops") && f.shops.length && !f.shops.includes(p.shopId)) continue;
    if (!ig.has("floors") && f.floors.length && !f.floors.includes(shops.get(p.shopId)?.floor as FloorId)) continue;
    if (!ig.has("min") && f.min != null && p.price < f.min) continue;
    if (!ig.has("max") && f.max != null && p.price > f.max) continue;
    if (f.rating && p.rating < f.rating) continue;
    if (f.inStock && p.stock <= 0) continue;
    if (f.onSale && !discount(p)) continue;
    const s = f.q ? score(ix, f.q) : 1;
    if (!s) continue;
    out.push({ p, s: s + (p.featured ? 0.3 : 0) + p.rating / 20 });
  }
  const cmp: Record<SortKey, (a: { p: Product; s: number }, b: { p: Product; s: number }) => number> = {
    relevance: (a, b) => b.s - a.s || b.p.sold - a.p.sold,
    popular: (a, b) => b.p.sold - a.p.sold,
    "price-asc": (a, b) => a.p.price - b.p.price,
    "price-desc": (a, b) => b.p.price - a.p.price,
    rating: (a, b) => b.p.rating - a.p.rating || b.p.reviews - a.p.reviews,
    discount: (a, b) => discount(b.p) - discount(a.p),
    newest: (a, b) => b.p.createdAt.localeCompare(a.p.createdAt),
  };
  return out.sort(cmp[f.sort]).map((x) => x.p);
}

/** Suggestions for the search box: products, categories and shops. */
export function suggest(index: Indexed[], shops: Shop[], q: string) {
  const query = q.trim();
  if (!query) return { products: [] as Product[], total: 0, cats: [] as typeof MARKET_CATEGORIES, shops: [] as Shop[] };
  const products = index
    .filter((ix) => ix.p.published)
    .map((ix) => ({ p: ix.p, s: score(ix, query) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || b.p.sold - a.p.sold);
  const seen = new Set<string>();
  const uniqueNames = products.filter((x) => (seen.has(x.p.name) ? false : (seen.add(x.p.name), true))).slice(0, 5);
  const qt = tokens(query);
  const cats = MARKET_CATEGORIES.filter((c) => qt.some((w) => expand(w).some((v) => matchWord(v, tokens(c.label + " " + c.short)) > 0)) || products.slice(0, 8).some((x) => x.p.category === c.key)).slice(0, 3);
  const shopHits = shops.filter((s) => s.marketplace && qt.every((w) => matchWord(w, tokens(s.name)) > 0)).slice(0, 4);
  return { products: uniqueNames.map((x) => x.p), total: products.length, cats, shops: shopHits };
}

/** "Shops selling this" summary for a result set. */
export function shopsSummary(results: Product[]) {
  const by = new Map<string, { shopId: string; count: number; min: number; max: number; rating: number }>();
  for (const p of results) {
    const e = by.get(p.shopId) ?? { shopId: p.shopId, count: 0, min: Infinity, max: 0, rating: 0 };
    e.count++;
    e.min = Math.min(e.min, p.price);
    e.max = Math.max(e.max, p.price);
    e.rating = Math.max(e.rating, p.rating);
    by.set(p.shopId, e);
  }
  return [...by.values()].sort((a, b) => b.count - a.count || a.min - b.min);
}

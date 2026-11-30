"use client";
/**
 * The prototype "database": one persisted zustand store per entity, saved in
 * localStorage under `btcl-v1:*` (same approach as the ICCB CRM).
 * Hydration is manual so the server render matches the first client render.
 */
import { useEffect, useMemo, useSyncExternalStore } from "react";
import { create, type StoreApi, type UseBoundStore } from "zustand";
import { persist, createJSONStorage, type StateStorage } from "zustand/middleware";
import { nanoid } from "nanoid";
import type { BaseRecord, Bill, ContactMessage, Enquiry, Order, Product, Review, Role, Shop, Unit } from "./types";
import { seed } from "./seed";

export const STORAGE_PREFIX = "btcl-v1";

/** localStorage that reports "storage full" instead of throwing. */
const safeStorage: StateStorage = {
  getItem: (k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  setItem: (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch {
      window.dispatchEvent(new CustomEvent("btcl:storage-full"));
    }
  },
  removeItem: (k) => {
    try {
      localStorage.removeItem(k);
    } catch {}
  },
};

type PersistedStore<S> = UseBoundStore<StoreApi<S>> & {
  persist: { rehydrate: () => Promise<void> | void; clearStorage: () => void };
};

export type CreateInput<T extends BaseRecord> = Omit<T, "id" | "createdAt"> & Partial<Pick<T, "id" | "createdAt">>;

export interface Repository<T extends BaseRecord> {
  store: PersistedStore<{ items: T[] }>;
  all(): T[];
  get(id: string): T | undefined;
  create(input: CreateInput<T>): T;
  createMany(inputs: CreateInput<T>[]): T[];
  update(id: string, patch: Partial<T>): T | undefined;
  updateMany(ids: string[], patch: Partial<T> | ((t: T) => Partial<T>)): void;
  remove(id: string): void;
  reset(): void;
  use(): T[];
}

function createRepository<T extends BaseRecord>(name: string, seedFn: () => T[]): Repository<T> {
  const store = create<{ items: T[] }>()(
    persist(() => ({ items: seedFn() }), {
      name: `${STORAGE_PREFIX}:${name}`,
      storage: createJSONStorage(() => safeStorage),
      skipHydration: true,
    })
  ) as PersistedStore<{ items: T[] }>;
  const set = (fn: (items: T[]) => T[]) => store.setState((s) => ({ items: fn(s.items) }));
  const make = (input: CreateInput<T>) => ({ ...input, id: input.id ?? nanoid(10), createdAt: input.createdAt ?? new Date().toISOString() }) as T;
  return {
    store,
    all: () => store.getState().items,
    get: (id) => store.getState().items.find((i) => i.id === id),
    create(input) {
      const item = make(input);
      set((items) => [item, ...items]);
      return item;
    },
    createMany(inputs) {
      const made = inputs.map(make);
      set((items) => [...made, ...items]);
      return made;
    },
    update(id, patch) {
      let next: T | undefined;
      set((items) =>
        items.map((i) => {
          if (i.id !== id) return i;
          next = { ...i, ...patch };
          return next;
        })
      );
      return next;
    },
    updateMany(ids, patch) {
      const s = new Set(ids);
      set((items) => items.map((i) => (s.has(i.id) ? { ...i, ...(typeof patch === "function" ? patch(i) : patch) } : i)));
    },
    remove(id) {
      set((items) => items.filter((i) => i.id !== id));
    },
    reset() {
      store.setState({ items: seedFn() });
    },
    use: () => store((s) => s.items),
  };
}

export const db = {
  units: createRepository<Unit>("units", () => seed().units),
  shops: createRepository<Shop>("shops", () => seed().shops),
  products: createRepository<Product>("products", () => seed().products),
  orders: createRepository<Order>("orders", () => seed().orders),
  bills: createRepository<Bill>("bills", () => seed().bills),
  enquiries: createRepository<Enquiry>("enquiries", () => seed().enquiries),
  reviews: createRepository<Review>("reviews", () => seed().reviews),
  messages: createRepository<ContactMessage>("messages", () => []),
};

/* ─── Session (demo sign-in) ─────────────────────────────────────────────── */
interface SessionState {
  role: Role | null;
  shopId: string | null;
  collapsed: boolean;
  signIn: (role: Role, shopId?: string) => void;
  signOut: () => void;
  setCollapsed: (v: boolean) => void;
}
export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      role: null,
      shopId: null,
      collapsed: false,
      signIn: (role, shopId) => set({ role, shopId: shopId ?? null }),
      signOut: () => set({ role: null, shopId: null }),
      setCollapsed: (collapsed) => set({ collapsed }),
    }),
    { name: `${STORAGE_PREFIX}:session`, storage: createJSONStorage(() => safeStorage), skipHydration: true }
  )
) as UseBoundStore<StoreApi<SessionState>> & { persist: { rehydrate: () => Promise<void> | void } };

/* ─── Cart ───────────────────────────────────────────────────────────────── */
export interface CartLine {
  productId: string;
  qty: number;
}
interface CartState {
  lines: CartLine[];
  open: boolean;
  add: (productId: string, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  clear: (productIds?: string[]) => void;
  setOpen: (v: boolean) => void;
}
export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      open: false,
      add: (productId, qty = 1) =>
        set((s) => {
          const ex = s.lines.find((l) => l.productId === productId);
          return { lines: ex ? s.lines.map((l) => (l.productId === productId ? { ...l, qty: l.qty + qty } : l)) : [...s.lines, { productId, qty }] };
        }),
      setQty: (productId, qty) => set((s) => ({ lines: qty <= 0 ? s.lines.filter((l) => l.productId !== productId) : s.lines.map((l) => (l.productId === productId ? { ...l, qty } : l)) })),
      remove: (productId) => set((s) => ({ lines: s.lines.filter((l) => l.productId !== productId) })),
      clear: (ids) => set((s) => ({ lines: ids ? s.lines.filter((l) => !ids.includes(l.productId)) : [] })),
      setOpen: (open) => set({ open }),
    }),
    { name: `${STORAGE_PREFIX}:cart`, storage: createJSONStorage(() => safeStorage), skipHydration: true, partialize: (s) => ({ lines: s.lines }) as CartState }
  )
) as UseBoundStore<StoreApi<CartState>> & { persist: { rehydrate: () => Promise<void> | void } };

/* ─── Hydration ──────────────────────────────────────────────────────────── */
let hydrated = false;
const listeners = new Set<() => void>();
let started = false;

export async function hydrateAll() {
  if (started) return;
  started = true;
  await Promise.all([...Object.values(db).map((r) => r.store.persist.rehydrate()), useSession.persist.rehydrate(), useCart.persist.rehydrate()]);
  hydrated = true;
  listeners.forEach((l) => l());
}

export function useHydrated() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => hydrated,
    () => false
  );
}

export function useHydrate() {
  useEffect(() => {
    hydrateAll();
  }, []);
}

export function resetDemo() {
  Object.values(db).forEach((r) => r.reset());
  useCart.getState().clear();
}

/* ─── Small selectors ────────────────────────────────────────────────────── */
export function useShopMap() {
  const shops = db.shops.use();
  return useMemo(() => new Map(shops.map((s) => [s.id, s])), [shops]);
}

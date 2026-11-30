---
name: btcl-development
description: Working rules and recipes for the Bashundhara City (BTCL) website and mall dashboard. Use when adding or changing pages, components, styling, data, billing, search, floor maps or marketplace features in this repository.
---

# BTCL development

Frontend-only Next.js prototype with two surfaces: a public mall website and a dashboard for mall admins and shop owners. Data lives in localStorage.

Background: [techstack.md](techstack.md) for architecture, [design.md](design.md) for visual rules.

## Before coding

1. Read [AGENTS.md](AGENTS.md). This Next.js version may differ from what you know, so read the relevant guide in `node_modules/next/dist/docs/` first.
2. Read [design.md](design.md) before any UI change.
3. Find the closest existing page or component and follow its pattern.

## Rules

**Structure**
- Keep `page.tsx` thin: metadata, `await params`, `<Suspense>`. UI goes in `src/components`.
- Use a named export for feature components, and `"use client"` when they use hooks, stores or motion.
- Wrap any component that calls `useSearchParams` in `<Suspense>` in its page.
- Put business logic in `src/lib`. Import it through `@/lib/...`.

**Data**
- Read with `db.x.use()` in components and `db.x.get()` or `db.x.all()` in event handlers. Never use `localStorage` directly.
- Write only through repository methods. Never mutate a record.
- Wait for `useHydrated()` before rendering or redirecting on session, cart or saved data.
- `useX(selector)` must return a stable value. Filter and sort in `useMemo`, not in a Zustand selector.
- Keep seed data deterministic: use `rng()` and `hash()`, never `Math.random()` or the current time.

**Roles**
- Wrap role-specific dashboard pages in `<RoleGate role="admin">` or `<RoleGate role="shop">`.
- On shared pages, filter by `shopId` for shop owners.
- These checks are for the demo only. They are not security.

**UI**
- Use tokens, not hex values. Use `accent-text` for small red text.
- Redesigned site pages use `.cta`, older ones `.btn`; dashboard uses `<Btn>` and the other parts of `dash/kit.tsx`.
- Reuse `Modal`, `Drawer`, `Empty`, `ShopLogo`, `Stars` and the motion primitives.
- Merge classes with `cn()`.
- Format with `money()`, `moneyShort()`, `num()`, `fmtDate()`, `fmtPeriod()`, `timeAgo()`.
- Render photos with `img(src, width, height)`.
- Use `billState()`, `BILL_STATE_META` and `ORDER_META` for status. Never store "due" or "overdue".
- Confirm each action with a toast; ask before destructive ones.

## Recipes

### Add a public page

1. Create `src/app/(site)/(pages)/<route>/page.tsx` with `metadata`.
2. Create the client component in the matching folder under `src/components`.
3. Start with `PageHero` from `site/kit.tsx`, which leaves room for the fixed header, then use `.container-site`, `.section-y` and `SectionHead`.
4. Link it from `Header.tsx` and `Footer.tsx` if needed.

### Add a dashboard page

1. Create `src/app/dashboard/<route>/page.tsx`:

   ```tsx
   import { Suspense } from "react";
   import { ReportsPage } from "@/components/dash/pages/Reports";

   export default function Page() {
     return (
       <Suspense>
         <ReportsPage />
       </Suspense>
     );
   }
   ```

2. Create `src/components/dash/pages/Reports.tsx`:

   ```tsx
   "use client";
   import { RoleGate } from "../Shell";
   import { Card, PageHeader } from "../kit";

   export function ReportsPage() {
     return (
       <RoleGate role="admin">
         <Reports />
       </RoleGate>
     );
   }

   function Reports() {
     return (
       <>
         <PageHeader title="Reports" sub="Collection by month." />
         <Card title="Summary">…</Card>
       </>
     );
   }
   ```

3. Add it to `ADMIN_NAV` or `SHOP_NAV` in `src/components/dash/Shell.tsx`.

### Add a data entity

1. Add a type extending `BaseRecord` in `types.ts`.
2. Add records to `SeedData` and `seed()` in `seed.ts`.
3. Add a `createRepository` line to `db` in `db.ts`. Hydration and reset pick it up automatically.

### Change a stored shape or the seed

Browsers with saved data keep the old version. Make new fields optional, or bump `STORAGE_PREFIX` in `db.ts`, which discards all saved demo data. While developing, use **Reset demo data** in the dashboard user menu.

### Add a shop category

1. Extend `ShopCategory` in `types.ts`.
2. Add it to `CATEGORIES` in `catalog.ts`, and to `FLOORS[].cats` where it belongs.
3. Map its icon in `icons.tsx`.
4. Add `TAGLINES` in `seed.ts`. Add `TEMPLATES` and `BRANDS` too if it sells online.

### Add a bill type

1. Extend `BillType` in `types.ts`.
2. Add it to `BILL_TYPES` in `catalog.ts`, and to `DEFAULT_RATES` if it has a rate.
3. Handle it in `GenerateOptions`, `defaultGenerate` and `planBills` in `billing.ts`. An unhandled type is skipped without an error.
4. Update the generate form in `dash/pages/Facility.tsx`.

### Improve search

Add words to `SYNONYMS` in `search.ts`. Adjust field weights in `score()`. Test English, Banglish and misspelled queries.

### Add a marketplace filter

1. Extend `Filters` and `EMPTY_FILTERS`, then apply it in `runSearch()`.
2. Read and write its URL parameter in `Marketplace.tsx`.
3. Add its control and its way to clear it.

### Change the floor plan

Edit `floorplan.ts`. Keep each `door` on the corridor loop (`RING`), or routes will be wrong. Unit codes look like `L2-A07` and are also unit IDs, so renaming them breaks saved links between units and shops.

## Before finishing

```bash
npm run typecheck
npm run build
```

There are no automated tests or linter, so check in the browser at `http://localhost:3100`:

- [ ] Light and dark theme
- [ ] Phone (about 375px) and desktop widths
- [ ] Admin and shop owner, if the dashboard changed
- [ ] Fresh data (after a reset) and after a page reload
- [ ] No hydration warnings in the console
- [ ] Keyboard: Tab, Esc, visible focus
- [ ] Empty state and invalid input

Update `design.md`, `techstack.md` or this file when a change makes them wrong.

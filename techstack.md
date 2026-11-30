# Tech stack

What the Bashundhara City (BTCL) project is built with and how the parts fit. For look and feel, see [design.md](design.md); for working rules, see [skill.md](skill.md).

> **Status: frontend-only prototype.** There is no backend, API, real authentication or payment processing. All data lives in each visitor's browser.

## Stack

"Installed" versions are those found in `node_modules` on 30 November 2026.

| Area | Package | `package.json` | Installed | Role |
|---|---|---|---|---|
| Framework | `next` | 16.4.6 | 16.4.6 | App Router, Turbopack |
| UI | `react`, `react-dom` | 19.3.0 | 19.3.0 | Rendering |
| Language | `typescript` | ^5 | 5.9.3 | Strict mode |
| Styling | `tailwindcss` | 4.3.3 | 4.3.3 | CSS-first config in `globals.css` |
| Styling | `@tailwindcss/turbopack` | 4.3.3 | – | Tailwind loader for Turbopack |
| Styling | `clsx`, `tailwind-merge` | ^2.1.1, ^3.7.0 | 2.1.1, 3.7.1 | Combined as `cn()` |
| State | `zustand` | ^5.1.0 | 5.1.0 | Stores persisted to localStorage |
| IDs | `nanoid` | ^5.1.16 | 5.1.16 | Record IDs |
| Animation | `framer-motion` | ^14.12.0 | 14.14.0 | Transitions and reveals |
| Scrolling | `lenis` | ^1.3.27 | 1.3.29 | Smooth scroll, public site only |
| Icons | `@phosphor-icons/react` | ^2.1.10 | 2.1.10 | Icon set |
| Charts | `recharts` | ^3.10.1 | 3.11.3 | Dashboard overview only |
| Theme | `next-themes` | ^0.4.6 | 0.4.6 | Light and dark |
| Toasts | `sonner` | ^2.0.8 | 2.0.8 | Notifications |
| Fonts | `next/font/google` | – | – | Inter and Oswald |

**Not in the project:** test runner, ESLint, Prettier, CI configuration, database, environment variables.

## Commands

Next.js 16.4.6 requires Node.js 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:3100
npm run typecheck  # tsc --noEmit
npm run build      # production build
npm run start      # serve the build on port 3100
```

`typecheck` and `build` both passed on 30 November 2026 (Node 25.3.0).

## Configuration

- **[next.config.ts](next.config.ts)**: Tailwind runs as a Turbopack loader for `*.css`, so there is no `postcss.config` file. It also sets the Turbopack root and `optimizePackageImports` for Phosphor, Framer Motion and Recharts.
- **[src/app/globals.css](src/app/globals.css)**: Tailwind v4 theme in `@theme inline`; there is no `tailwind.config`.
- **[tsconfig.json](tsconfig.json)**: strict; `@/*` maps to `src/*`.
- **[.npmrc](.npmrc)**: allows install scripts for `@parcel/watcher` and `@swc/core`.
- **[AGENTS.md](AGENTS.md)**: written by `next dev`. It says to read the bundled docs in `node_modules/next/dist/docs/` before writing code.

## Folder structure

```
src/
  app/
    layout.tsx         fonts, metadata, Providers
    globals.css        tokens and shared classes
    (site)/            public pages: header, footer, bag, smooth scroll
      (pages)/         home, visit, about, contact, with a page transition
    dashboard/         admin and shop pages, inside Shell
    sign-in/           demo account picker
  components/
    Providers.tsx      hydration, theme, motion settings, toasts
    ui.tsx             shared UI (Modal, Drawer, Empty, ...)
    motion.tsx         animation primitives
    icons.tsx          category icons
    home/ market/ floor/ site/   public features
    dash/              Shell, kit, SignIn, uploader
    dash/pages/        one file per dashboard page
  lib/
    types.ts           domain types
    db.ts              repositories, session, cart, hydration
    seed.ts            deterministic demo data
    catalog.ts         mall info, categories, floors, rates
    billing.ts         bill state and generation, order states
    search.ts          search, filters, suggestions
    floorplan.ts       map geometry and walking routes
    hours.ts           open/closed status in Dhaka time
    utils.ts           cn, money, dates, images, seeded random
```

## Architecture

```
app/**/page.tsx      thin server component: metadata, params, Suspense
        ↓
components/**        client components with the UI and behaviour
        ↓
lib/db.ts            repositories, useSession, useCart
        ↓
localStorage         btcl-v1:*
```

### Routing and rendering

Pages are thin server components that render one client component. Most routes are static; `/marketplace/[id]`, `/shops/[id]` and `/order/[id]` are rendered on demand. Dynamic `params` is a Promise and must be awaited. Pages whose components call `useSearchParams` are wrapped in `<Suspense>`.

### Data layer

`createRepository` in [src/lib/db.ts](src/lib/db.ts) makes one persisted Zustand store per entity:

| Repository | Seeded records | Contents |
|---|---|---|
| `db.units` | 165 | Spaces: 135 occupied, 25 vacant, 5 reserved |
| `db.shops` | 135 | Tenants, 101 of them on the marketplace |
| `db.products` | 505 | Marketplace products |
| `db.orders` | 82 | One per shop per checkout |
| `db.bills` | 1,908 | Rent, service, electricity, water, generator, marketing, other |
| `db.enquiries` | 5 | Leasing enquiries |
| `db.messages` | 0 | Contact form messages; no dashboard page shows them yet |
| `db.reviews` | 0 | Reviews visitors add; sample reviews are generated per product |

Each has `all`, `get`, `create`, `createMany`, `update`, `updateMany`, `remove`, `reset`, and the React hook `use()`. `useSession` holds the demo role and sidebar state; `useCart` holds the bag.

```
Unit 1─0..1 Shop 1─* Product 1─* Review
                 1─* Order
                 1─* Bill
Unit 1─* Enquiry
```

Types are in [src/lib/types.ts](src/lib/types.ts). There is no foreign-key enforcement.

### Hydration

Server HTML uses seed data, so the stores use `skipHydration`. After mount, `Providers` calls `hydrateAll()`, which loads localStorage. Components whose output depends on saved data wait for `useHydrated()`. Seed data must stay deterministic to avoid hydration mismatches.

### Other modules

- **Search:** in-memory weighted scoring (name 5, tags 4, brand 3, category 2.5, shop 2, description 0.8), one-edit typo tolerance for words of five or more letters, and synonym groups. Every query word must match.
- **Floor plan:** one 1200 × 720 plan reused on five levels, with larger merged units on Level 5. Routes follow the corridor loop in the shorter direction.
- **Billing:** `planBills()` skips a charge the shop already has for that period. Electricity readings are simulated.
- **Images:** `next/image` with an Unsplash loader on the redesigned pages (`Photo`), plain `<img>` elsewhere; `img()` requests sized Unsplash files. Uploads are shrunk to JPEG data URLs, at most 900px on the long side by default, to save storage.

### External services

| Service | Used for |
|---|---|
| Google Fonts | Fonts fetched by `next/font`, then self-hosted |
| Unsplash | Demo photos, loaded in the browser |
| OpenStreetMap | Embedded map on `/visit` and `/contact` |
| Google Maps | Directions link |

## Limitations and path to production

| Today | Effect | Needed for production |
|---|---|---|
| localStorage data | Not shared between users or devices; limited space | Database and API |
| Role picker, client-side `RoleGate` | Anyone can act as admin or any shop | Real authentication and server-side authorisation |
| Payment method is only recorded | No money moves | bKash and card gateways |
| Reminders are toasts | Nothing is sent | SMS or email service |
| Simulated electricity readings | Amounts are not real | Meter data or manual entry |
| Photos stored as data URLs | Can fill browser storage | Object storage and `next/image` |
| Search runs in the browser | Suits a small catalogue | Server-side search |
| Stock is reduced in the browser | Can be oversold | Server transaction |
| No store version or migration | Old browsers keep old data | Versioned schema |
| No tests, linting or CI | Regressions are easy to miss | Tests for billing, search and routing first |

Also worth knowing:

- Ending a lease removes the shop but not its products, orders or bills.
- `planBills()` numbers invoices from the count of existing bills, so codes can repeat after bills are deleted.
- `salesByDay()` groups by UTC date, so orders between midnight and 6 AM in Dhaka count toward the previous day.
- Seed data is fixed around 30 November 2026, but bill state uses today's date, so more demo bills become overdue over time.
- `package-lock.json` exists but is not committed. Commit it for repeatable installs.
- Some files contain ESLint comments although ESLint is not installed.

The repository interface in `db.ts` is the natural place to introduce a backend. Its methods are synchronous today, so call sites will need loading and error handling.

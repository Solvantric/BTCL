# Design

How the Bashundhara City (BTCL) website and mall dashboard look, move and behave. For the code behind it, see [techstack.md](techstack.md); for step-by-step working rules, see [skill.md](skill.md).

The source of truth for tokens and shared classes is [src/app/globals.css](src/app/globals.css). If this file and the CSS disagree, the CSS wins.

## 1. Two surfaces, one brand

| | Public website | Dashboard |
|---|---|---|
| Who | Shoppers, prospective tenants | Mall admins, shop owners |
| Routes | `/`, `/directory`, `/marketplace`, `/shops/[id]`, `/checkout`, `/order/[id]`, `/rent`, `/offers`, `/visit`, `/about`, `/contact` | `/dashboard/*`, entered from `/sign-in` |
| Feel | Light, airy, organised | Dense, calm, data first |
| Corners | 4px buttons and cards | 12px cards, 8px controls |
| Body text | 16px / 1.6 | 14px / 1.5 |
| Buttons | `.cta` on home, visit, about and contact; `.btn` on marketplace, offers, rent and directory | `<Btn>` (sentence case, 40px or 32px high) |
| Scrolling | Lenis smooth scroll | Native |

Both follow the same Bashundhara Group red/white system as the ICCB site. Do not mix the two button styles or radius scales within one surface. The exception is `/sign-in`, which bridges them.

## 2. Colour

### Brand and neutrals

Always use the token utility (`bg-accent`, `text-ink-muted`, `border-line`), so dark mode works automatically.

| Token | Light | Dark | Use |
|---|---|---|---|
| `accent` | `#EB2127` | `#EB2127` | Brand fills, rules, active indicators |
| `accent-hover` | `#D11319` | `#F04A4F` | Hover on accent fills |
| `accent-text` | `#D11319` | `#FF5A5F` | Red **text** on a page or surface |
| `accent-deep` | `#AC090A` | `#AC090A` | Gradient end, selected map outline |
| `on-accent` | `#FFFFFF` | `#FFFFFF` | Text on accent fills |
| `bg` | `#FFFFFF` | `#0E0F11` | Page |
| `bg-soft` | `#F1F2F2` | `#15171A` | Alternate sections, hover fill |
| `bg-tint` | `#FEF2F2` | `#1F1213` | Red-tinted chips, active nav |
| `bg-deep` | `#15171C` | `#08090A` | Dark panels |
| `surface` | `#FFFFFF` | `#17191C` | Cards, drawers, modals |
| `surface-2` | `#F7F7F8` | `#1C1F23` | Modal footers, nested surfaces |
| `ink` | `#000000` | `#F5F5F5` | Headings, key values |
| `ink-body` | `#30333F` | `#C4C6CC` | Body text |
| `ink-muted` | `#6D6E71` | `#8E9096` | Labels, secondary text |
| `line` | `#E9EAEA` | `#262A30` | Borders, dividers |

The full `brand-50` to `brand-950` ramp also exists, but it does not change with the theme. Prefer the tokens above.

### Status

In the dashboard, colour always carries the same meaning:

| Meaning | Token family | Pill | Examples |
|---|---|---|---|
| Problem | `bad` (red) | `.pill-bad` | Overdue bill |
| Good | `ok` (green) | `.pill-ok` | Paid, completed |
| Pending | `warn` (amber) | `.pill-warn` | Payment to verify, new order |
| Information | `info` (blue) | `.pill-info` | Bill due, order confirmed or ready |
| Inactive | `mute` (grey) | `.pill-mute` | Draft, cancelled |

Each of `ok`, `warn`, `bad` and `info` has a solid (`ok`), a text (`ok-ink`) and a background (`ok-bg`) value. Status red (`#D92D20`) is deliberately different from brand red (`#EB2127`).

Bill and order labels and pills come from `BILL_STATE_META` and `ORDER_META` in [src/lib/billing.ts](src/lib/billing.ts). Do not redefine them in a page.

### Category colours

Each of the 16 shop categories has a colour, icon and photo in `CATEGORIES`, in [src/lib/catalog.ts](src/lib/catalog.ts). The directory map mixes the category colour with the surface so it stays a soft tint in both themes.

### Contrast (measured)

| Pair | Ratio | WCAG AA, normal text |
|---|---|---|
| `ink-body` on white | 12.57 | Pass |
| White on `accent-deep` | 7.51 | Pass |
| `accent-text` on white | 5.50 | Pass |
| `ink-muted` on white | 5.10 | Pass |
| `ink-muted` on `bg-soft` | 4.55 | Pass |
| Dark: `ink-muted` on `bg` | 6.01 | Pass |
| Dark: `accent-text` on `bg` | 6.28 | Pass |
| White on `accent` | 4.39 | Just below 4.5; fine for large text |
| White on `#12B76A` (`<Btn variant="ok">`) | 2.62 | **Fail** |

So use `accent-text`, not `accent`, for small red text. The green button needs a darker fill; see [Known gaps](#10-known-gaps).

## 3. Typography

- **Oswald** (`font-display`): headings, large numbers, logo initials. Usually weight 600 and uppercase.
- **Inter** (`font-sans`): everything else.

| Class | Use |
|---|---|
| `.text-hero` | Homepage hero, `clamp(2.6rem, 6.4vw, 6rem)` |
| `.text-display` | Section and page headings; set the size per use |
| `.text-eyebrow` | Small red label with a leading rule, above a heading |
| `.meta-label` | Small uppercase grey label |
| `.num-accent` | Large red figure |
| `.tabular` | Any number that aligns in a column or changes live |

In multi-line `TextReveal` headings, the last line is brand red by default. Dashboard page titles are 28px Oswald uppercase with a 40px red rule; use `PageHeader`.

## 4. Layout

- **Site container:** `.container-site`, 1320px max, side padding `clamp(1rem, 4vw, 3rem)`.
- **Section rhythm:** `.section-y`, `clamp(4rem, 8vw, 7.5rem)` top and bottom.
- **Dashboard:** 248px sidebar (72px collapsed, hidden below `lg`), 64px sticky top bar, content up to 1400px. Below `lg` the sidebar opens as a 272px drawer.
- **Breakpoints:** Tailwind defaults, mobile first. `lg` (1024px) is the main layout switch.
- **Modals** are bottom sheets on phones and centred from `sm` up. **Tables** scroll sideways below 720px. **Floor maps** scroll sideways and bring the selected shop into view.
- **Elevation:** flat with a 1px `line` border by default; `--shadow-card` on hover; `--shadow-pop` for overlays.

## 5. Components

| Need | Use | File |
|---|---|---|
| Modal, drawer, empty state | `Modal`, `Drawer`, `Empty` | [ui.tsx](src/components/ui.tsx) |
| Rating, shop logo, quantity | `Stars`, `ShopLogo`, `QtyStepper` | [ui.tsx](src/components/ui.tsx) |
| Dashboard title, KPI, card | `PageHeader`, `Stat`, `Card` | [kit.tsx](src/components/dash/kit.tsx) |
| Dashboard controls | `Btn`, `SearchInput`, `Select`, `Tabs`, `Toggle` | [kit.tsx](src/components/dash/kit.tsx) |
| Dashboard table | `Table`, `Th`, `Td` | [kit.tsx](src/components/dash/kit.tsx) |
| Photo upload | `ImageUploader` | [ImageUploader.tsx](src/components/dash/ImageUploader.tsx) |
| Category icon | `CatIcon` | [icons.tsx](src/components/icons.tsx) |
| Floor plan | `FloorMap` (`directory`, `rent`, `admin`) | [FloorMap.tsx](src/components/floor/FloorMap.tsx) |

Redesigned pages (home, visit, about, contact, header, footer) use [site/kit.tsx](src/components/site/kit.tsx): `PageHero`, `SectionHead`, `Enter`, `EnterGroup`, `EnterItem`, `LevelTag`, `CountStat`, `MapEmbed`, `Placeholder`, `useFocusTrap`. Their classes are `.cta`, `.cat-btn`, `.glass` (inside `.glass-host`), `.line-field`, `.site-card`, `.site-zoom`, `.level-tag`, and `.aisle-host` with `.aisle-rule`. Their signature is the **aisle line**: a 2px red line with a square end-cap. They do not use `.btn`, dark sections, corner brackets or `Tilt`.

Shared classes: `.btn` with `.btn-primary`, `.btn-secondary`, `.btn-ghost-light` or `.btn-sm`; `.card` and `.card-hover`; `.dash-card`; `.field` and `.label`; `.chip` (selected with `data-on="true"`); `.pill-*`; `.icon-chip`; `.skeleton`.

Icons are Phosphor: `regular` by default, `fill` for active items, `bold` for small arrows on buttons.

## 6. Motion

Primitives live in [src/components/motion.tsx](src/components/motion.tsx).

| Primitive | Effect |
|---|---|
| `FadeUp` | Fade and rise once when scrolled into view |
| `TextReveal` | Words slide up from a mask |
| `Stagger`, `StaggerItem` | Grid items enter in sequence |
| `Counter` | Number counts up |
| `Parallax`, `RevealImage` | Drifting image; red wipe reveal |
| `Magnetic`, `Tilt` | Element reacts to the cursor |
| `AisleLine` | Red line draws in |
| `Photo`, `RevealPhoto` | `next/image` photo; with a red wipe and slow drift |
| `RevealBlock`, `RevealGroup`, `RevealItem` | Blur and rise entrance, used by the redesigned pages |
| `SectionHeading` | Eyebrow, reveal heading, subtext and action |

- **Easing:** `EASE` `[0.22, 1, 0.36, 1]`, or `EASE_PREMIUM` `[0.16, 1, 0.3, 1]` for site entrances.
- **Duration:** about 0.75–0.9s for site entrances, 0.35–0.5s for the dashboard and overlays.
- **Reduced motion:** `MotionConfig reducedMotion="user"` covers Framer Motion, Lenis does not start, and the map and page-enter animations stop. Any new CSS keyframe animation needs its own rule in the `prefers-reduced-motion` block of `globals.css`.

- **Autoplay:** the hero photos (2s) and brands slider (3s) use `useAutoplay`. Anything that moves by itself needs a `PauseButton` and starts paused under reduced motion.

## 7. Theming

Light is the default and the system preference is ignored. `next-themes` sets a `.dark` class on `<html>`. Build with tokens first and use `dark:` only when no token fits. Check every new screen in both themes.

## 8. Key flows

**Find a shop.** Search or pick a category in `/directory`. Matches stay bright and others fade to 28%. Selecting a shop draws the walking route from the information desk, with distance and minutes.

**Buy.** `/marketplace` → product → bag → `/checkout` → `/order/[group code]`. The bag is split by shop, and each shop receives its own order. Delivery is ৳80 per shop; pickup is free.

**Fulfil an order.** New → Confirmed → Ready → Completed, or Cancelled.

**Bill a tenant.** Draft → Sent → Submitted (shop pays and enters a reference) → Paid (admin confirms). "Due" and "Overdue" are not stored; they are derived from the due date of a sent bill.

**Lease a space.** `/rent` → enquiry → admin Spaces page. An enquiry moves New → Contacted → Closed, and the admin can mark the unit reserved.

| Dashboard page | Admin | Shop owner |
|---|---|---|
| Overview `/dashboard` | Yes | Yes |
| Products, Orders | All shops | Own shop |
| Tenants, Facility & billing, Spaces & leasing | Yes | No |
| Bills & payments, Shop profile | No | Yes |

## 9. Content and accessibility

- Plain, short, friendly sentences. Say what happened and what to do next.
- Site headings and buttons are uppercase; dashboard labels are sentence case.
- Money: `৳12,50,000` with `money()`; `৳12.5L` or `৳1.2Cr` with `moneyShort()`. Dates: `30 Nov 2026` with `fmtDate()`.
- Search understands common Banglish ("chosma", "shari", "juta"). Extend `SYNONYMS` in [src/lib/search.ts](src/lib/search.ts).
- Icon-only buttons need an `aria-label`. Overlays close on Esc and lock page scroll; use `Modal` and `Drawer` to get this.
- Never rely on colour alone. Pills pair colour with a text label.
- Keep the global `:focus-visible` outline.

## 10. Known gaps

- White text on the green `ok` button has a contrast of 2.62, below AA.
- The sale badge on `ProductCard` is white on `accent`, 4.39, just below AA.
- `Modal` and `Drawer` do not trap focus or return it when they close, and the `Modal` dialog has no accessible name.
- Many form labels are not linked to their inputs with `htmlFor` and `id`.
- The photo uploader can be focused but does not respond to Enter or Space.
- The interface is English only.

# Bashundhara City (BTCL) — website + mall CRM prototype

Frontend-only prototype for Bashundhara City Shopping Complex, Panthapath. Same red/white
design system as the ICCB site (Oswald + Inter, brand red #EB2127). All data lives in the
browser (localStorage, `btcl-v1:*`), like the ICCB CRM.

```bash
npm run dev      # http://localhost:3100
npm run build
```

## Public website
| Page | What it does |
|---|---|
| `/` | Cinematic hero with search, interactive 5-level building, categories, trending products, deals, dine & entertain, leasing, owner CTA, visit info |
| `/directory` | Floor map L1–L5: search any shop, highlight matches per level, click a shop → walking route from the info desk |
| `/marketplace` | Search across every mall shop (typo + Banglish tolerant: "chosma", "shari"), "shops selling this" comparison, price histogram slider, filters (category, shop, floor, rating, stock, sale), sort, URL-synced |
| `/marketplace/[id]` | Product page with zoom gallery, same-item price comparison across shops, reviews, shop location |
| `/shops/[id]` | Shop storefront |
| `/checkout` → `/order/[ref]` | Bag split per shop; one order goes to each shop's dashboard |
| `/rent` | Vacant units with size, rent, service charge, location; list or map; enquiry form → admin |
| `/offers`, `/visit` | Deals; hours, map, transport, facilities, FAQ |

## Dashboard (`/sign-in`, demo — no password)
**Mall admin**: overview (occupancy, collection, overdue), Tenants, **Facility & billing**
(generate monthly rent / service charge / electricity / water / generator / marketing bills,
one-off charges, confirm shop payments, invoices), Spaces & leasing (edit vacant units,
enquiries), all products, all orders.

**Shop owner**: overview, My products (drag-drop photos → publish), Orders (confirm → ready →
completed), Bills & payments (pay + submit reference → admin confirms), Shop profile.

Colour meaning in the dashboard: red = problem/overdue, green = paid/good, amber = pending,
blue = info. Reset demo data from the user menu.

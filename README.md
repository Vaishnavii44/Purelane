# Purelane — Shopify theme

Production Shopify sections for **Purelane**, a plant-powered homecare brand, built on
[Shopify Dawn](README-dawn.md) (v15.5.0). The interactive homepage prototype
(`purelane-homepage.html`) has been rebuilt as real, merchant-editable Online Store 2.0
sections that a marketing team can run from the theme editor — no developer required.

---

## Live preview

| | |
|---|---|
| **Storefront** | https://purelane-wjfcjwto.myshopify.com |
| **Preview password** | `towzow` |
| **Admin** | https://admin.shopify.com/store/purelane-wjfcjwto |
| **Currency** | Indian Rupee (INR ₹) |

> The store data (products, bundles, reviews, collections) is created by the seed script in
> [`setup/seed.mjs`](setup/seed.mjs). See [Seeding the store](#seeding-the-store).

---

## What was built

Five production sections, each faithful to the prototype and fully configurable in the theme
editor. The first five are the required deliverables; everything is namespaced `purelane-` /
`pl-` so it never collides with stock Dawn.

| Prototype block | Section file | Editor name | Anchor |
|---|---|---|---|
| Hero carousel (1 → 2 → 3 products) | [`sections/purelane-hero.liquid`](sections/purelane-hero.liquid) | Purelane · Hero | — |
| Bestsellers grid | [`sections/purelane-product-grid.liquid`](sections/purelane-product-grid.liquid) | Purelane · Shop grid | `#shop` |
| Best-selling combos rail | [`sections/purelane-combos.liquid`](sections/purelane-combos.liquid) | Purelane · Combos | `#combos` |
| Build-a-box bundle tiers | [`sections/purelane-bundles.liquid`](sections/purelane-bundles.liquid) | Purelane · Bundles | `#bundles` |
| Reviews marquee | [`sections/purelane-reviews.liquid`](sections/purelane-reviews.liquid) | Purelane · Reviews | `#reviews` |

The composed homepage lives in [`templates/index.json`](templates/index.json).
A component QA harness is available at [`sections/purelane-lab.liquid`](sections/purelane-lab.liquid)
via the `page.pl-lab` template.

---

## Architecture

```
assets/
  purelane-tokens.css        Design system: CSS variables, type scale, glass,
                             buttons, cards, reveal utilities, reduced-motion.
  purelane-motion.js         Reveal-on-scroll + section lifecycle registry that
                             survives theme-editor reloads (shopify:section:*).
  purelane-hero.js           Hero carousel behaviour (registered with the runtime).
  purelane-art-*.svg         14 decoded bottle illustrations used by the hero.
snippets/
  purelane-icon.liquid       Inline SVG icon set (leaf, shield, check, arrow …).
  purelane-price.liquid      Price + compare-at + % off / save amount.
  purelane-rating.liquid     "★ 4.8 · 237 reviews" from product metafields.
  purelane-badge.liquid      Pill / flag / save badge.
  purelane-product-media.liquid   Responsive image_tag with no-image fallback tile.
  purelane-product-card.liquid    Glass card + AJAX add-to-cart (<product-form>).
  purelane-combo-card.liquid      Bundle "tray" card with component stack.
  purelane-review-card.liquid     One review card for the marquee.
  purelane-section-head.liquid    Shared kicker + heading + leaf-rule header.
  purelane-hero-bottle.liquid     One hero bottle illustration.
sections/                    The five sections above + purelane-lab.
templates/
  index.json                 The Purelane homepage.
  page.pl-lab.json           Component lab page.
setup/                       Data model + seed script (see below).
```

### Design system

All visual language is centralised in `assets/purelane-tokens.css`:

- **Tokens** — `--pl-ink` (page), `--pl-paper*` (text), `--pl-accent` (terracotta),
  `--pl-green` / `--pl-green-2` (leaf greens), `--pl-teal-*` (buttons), radii, max-width,
  section rhythm and easing.
- **Scope + reset** — every section wraps content in `.pl-section`, so styles never leak
  into (or out of) stock Dawn.
- **Reveal** — `.pl-rv` elements fade/slide in once; `prefers-reduced-motion` disables all
  motion.

### Motion & the theme editor

`purelane-motion.js` exposes `window.Purelane` with a tiny registry. A section opts in with
`data-pl-section="name"` and (if it needs behaviour) `Purelane.register('name', initFn)`.
The runtime listens to `shopify:section:load/unload/select` and `shopify:block:select`, so
interactive sections (the hero carousel) re-initialise and tear down cleanly while a merchant
edits them. Reveal-on-scroll is applied per section, so newly-loaded sections animate too.

---

## Data model ("solve it properly")

Ratings, reviews and bundle composition are modelled with real Shopify primitives, not
hard-coded markup. Full definitions and value tables are in
[`setup/definitions.md`](setup/definitions.md).

- **Product metafields** (`custom.*`): `rating`, `review_count`, `benefit`, `volume`,
  `components` (product list), `component_benefits` (list), `product_count`, `flag_text`,
  `highlight`, and an optional `badge`.
- **`review` metaobject**: `rating`, `title`, `body`, `author`, `product`, `verified` —
  published to the storefront and read by the reviews marquee.
- **Collections**: `bestsellers` (manual), `combos` (smart, tag `Combo`), `build-a-box`
  (smart, tag `Build-a-box`).
- **Save amounts** are computed from `compare_at_price − price`; per-product bundle pricing is
  computed from the linked build-a-box product.

The seed also creates the required edge cases: a **sold-out** product, a **no-image** product
(renders the leaf fallback tile), and a **very long title** product.

---

## Running the theme locally

Prerequisites: Node 18+, the [Shopify CLI](https://shopify.dev/docs/themes/tools/cli).

```bash
# from the repo root
npx @shopify/cli theme dev --store purelane-wjfcjwto.myshopify.com
```

Validate before committing:

```bash
npx @shopify/cli theme check
```

Deploy to the store:

```bash
npx @shopify/cli theme push --store purelane-wjfcjwto.myshopify.com
```

---

## Seeding the store

The store content is created idempotently via the Admin GraphQL API.

1. In the store admin, create a **custom app** (Settings → Apps and sales channels →
   Develop apps) and grant Admin API scopes:
   `read/write_products`, `read/write_publications`, `read/write_metaobjects`,
   `read/write_metaobject_definitions`, `read/write_inventory`.
2. Install it and copy the **Admin API access token**.
3. Put it in a local, git-ignored `.env` (never commit or paste it anywhere shared):
   ```
   SHOPIFY_STORE=purelane-wjfcjwto.myshopify.com
   SHOPIFY_ADMIN_TOKEN=shpat_xxxxxxxxxxxxxxxx
   SHOPIFY_API_VERSION=2025-07
   ```
4. Run it:
   ```bash
   node --env-file=.env setup/seed.mjs
   ```

The script is safe to re-run — existing products (by handle) and definitions are skipped.
CSV fallbacks (`setup/purelane-products.csv`, `setup/purelane-bundles.csv`) are provided for
manual import if you prefer the admin importer.

---

## Editing guide for the marketing team

Everything below is editable in **Online Store → Themes → Customize** with no code.

- **Hero** — edit the heading/accent/lede and buttons; add or reorder **promise badges** and
  **carousel slides** (choose bottles, set the price-tag label/price/compare/saving); tune the
  autoplay interval.
- **Shop grid** — pick the collection, number of products (2–12), desktop columns (2–4),
  header copy, ratings on/off. Add-to-cart opens the cart drawer.
- **Combos** — pick the combos collection, product count, header copy, swipe cue and note.
- **Bundles** — add a **tier** per box, link each to a build-a-box product (price and the
  per-product figure come from real data), and edit the tag, bullets and button label.
- **Reviews** — edit the aggregate copy and scroll speed; content comes from the `review`
  metaobjects (Content → Metaobjects).

---

## Prototype issues found & addressed

The prototype was analysed in depth (`../CODE-ANALYSIS.md`). Notable fixes carried into the
production build:

- **Shop cards had no desktop height** and could collapse — the production grid drives card
  height from the media aspect ratio.
- **Global IIFE with no theme-editor lifecycle** — replaced with a registry that survives
  `shopify:section:*` events.
- **Duplicated review cards were not hidden from assistive tech** — the marquee's duplicate
  set uses `display:contents` + `aria-hidden`, so each review is announced once.
- **Inconsistent currency formatting** (`₹1,495` vs `₹1495`) — all prices use Shopify money
  filters.
- **Dead PDP/voices CSS and broken nav anchors** — dropped; anchors point at the real
  sections (`#shop`, `#combos`, `#bundles`, `#reviews`).

---

## Accessibility & performance

- `prefers-reduced-motion` disables the hero autoplay, reveal animations and the reviews
  marquee (which becomes a scrollable rail).
- Carousels are keyboard operable (dot buttons + arrow keys); scroll rails are focusable.
- Decorative art is `aria-hidden`; the accessible content is the real text (price tags,
  review copy).
- No heavy filter/turbulence backgrounds were ported from the prototype; illustrations are
  small static SVG assets served with `asset_url`.
- `npx @shopify/cli theme check` reports **0 errors** across the theme; the only remaining
  warnings are pre-existing in stock Dawn files.

---

## How AI was used

See [`AI-WORKFLOW.md`](AI-WORKFLOW.md) for the full workflow, prompts and guardrails.

---

## Credits & license

Built on [Shopify Dawn](README-dawn.md), MIT licensed (see [`LICENSE.md`](LICENSE.md)).
All `purelane-*` / `pl-*` code in this repository is original work for this project.

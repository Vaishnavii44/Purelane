# Data model — metafield & metaobject definitions

All definitions are created **reproducibly and idempotently** by
[`setup/seed.mjs`](setup/seed.mjs) (Admin GraphQL API). Re-running is safe —
existing definitions/products are detected and skipped. This keeps the store
setup in version control rather than as undocumented manual clicks.

```bash
cd purelane-theme
node --env-file=.env setup/seed.mjs
```

## Product metafields — namespace `custom`, owner `PRODUCT`, storefront access `PUBLIC_READ`

| Key                  | Type                          | Purpose                                     |
| -------------------- | ----------------------------- | ------------------------------------------- |
| `rating`             | `number_decimal`              | Star rating shown on product / combo cards  |
| `review_count`       | `number_integer`              | "· N reviews" next to the rating            |
| `benefit`            | `single_line_text_field`      | One-line benefit ("Cuts grease instantly")  |
| `volume`             | `single_line_text_field`      | Pack size ("500 ml", "8 tablets")           |
| `components`         | `list.product_reference`      | Products contained in a bundle/combo        |
| `component_benefits` | `list.single_line_text_field` | Benefit line per component (index-aligned)  |
| `product_count`      | `number_integer`              | "N products" on bundle tiers                |
| `flag_text`          | `single_line_text_field`      | Ribbon text ("Most popular", "Best value")  |
| `highlight`          | `boolean`                     | Marks the featured/hero tier in a group     |

## Metaobject `review` — storefront `PUBLIC_READ`, `publishable` enabled

| Field     | Type                     |
| --------- | ------------------------ |
| `rating`  | `number_integer`         |
| `title`   | `single_line_text_field` |
| `body`    | `multi_line_text_field`  |
| `author`  | `single_line_text_field` |
| `product` | `product_reference`      |
| `verified`| `boolean`                |

Consumed by the reviews marquee via `shop.metaobjects.review.values`.

## Collections
- `bestsellers` — **manual** (the 11 single products, ordered).
- `combos` — **smart** (`tag = Combo`).
- `build-a-box` — **smart** (`tag = Build-a-box`).

## Good-practice notes
- **Storefront read access is set explicitly** on every definition — Liquid can't
  read a metafield/metaobject otherwise.
- **Bundle → component links use `list.product_reference`** (real references, not
  copied strings), so pricing and titles stay in sync with the source products.
- **Reviews are metaobjects**, not hard-coded markup — publishable, queryable, and
  swappable for a review app later without touching the theme.

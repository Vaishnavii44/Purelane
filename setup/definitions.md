# Phase 0 — Metafield & metaobject definitions + seed data

> Deliverable artifact for the assessment ("any metafield or metaobject definitions you created").
> Create the **definitions first**, then import the CSVs, then set the values.
> All money is INR (₹) — set the store currency to India / INR before importing.

---

## 1. Product metafield definitions — namespace `custom`

Admin: **Settings → Custom data → Products → Add definition**

| Name | Namespace + key | Type | Notes |
| --- | --- | --- | --- |
| Rating | `custom.rating` | Decimal (number_decimal) | 0–5, one decimal. Shown on cards. |
| Review count | `custom.review_count` | Integer (number_integer) | "· 237 reviews". |
| Benefit line | `custom.benefit` | Single line text | Short benefit used in combo/bundle stacks. |
| Pack size | `custom.volume` | Single line text | e.g. "500 ml" (optional label). |
| Badge | `custom.badge` | Single line text | Optional override; by default the card badge comes from the product **tag** (Best seller / Top rated / New). |

Storefront access: **enabled** for all (needed for Liquid rendering).

## 2. Bundle-product metafield definitions — namespace `custom` (applied to the bundle products)

| Name | Namespace + key | Type | Notes |
| --- | --- | --- | --- |
| Components | `custom.components` | Product reference (list) | Products shown in the card stack / tierpix (display order). |
| Component benefits | `custom.component_benefits` | Single line text (list) | One benefit per component, same order as `components`. |
| Product count | `custom.product_count` | Integer | "N products" + per-unit = price ÷ count. |
| Flag text | `custom.flag_text` | Single line text | Ribbon: "Most popular" / "Best value" (blank = none). |
| Highlight | `custom.highlight` | Boolean | Highlights the `.best` / `.hero-combo` card. |

## 3. Metaobject definition — `review`

Admin: **Settings → Custom data → Metaobjects → Add definition** → name **Review** (type `review`). Enable **storefront access**.

| Field | Key | Type |
| --- | --- | --- |
| Rating | `rating` | Integer (1–5) |
| Title | `title` | Single line text |
| Body | `body` | Multi line text |
| Author | `author` | Single line text |
| Product | `product` | Product reference (optional) |
| Verified | `verified` | Boolean |

### Review entries to seed (5)

| rating | title | body | author | product | verified |
| --- | --- | --- | --- | --- | --- |
| 5 | Works like a charm | Finally an eco option that cleans as well as the chemical detergent I used for years, and it smells better. | Anita | natural-laundry-detergent | true |
| 5 | Best dishwash ever | Our old dishwash left my help with dry, cracked skin. That stopped completely after we switched. | Priya | organic-dishwash-liquid-gel | true |
| 5 | Great product, great packaging | Very soft on hands with a lovely fragrance, and it feels good to be using far less plastic. | Sunita | gentle-liquid-handwash | true |
| 5 | Dog friendly | We switched because chemical floor cleaners were setting off my dog's allergies. No reactions since. | Rohit S. | herbal-floor-cleaner | true |
| 5 | Sparkling taps again | Hard water had ruined our bathroom fittings. Two sprays and the scale wipes straight off, no scrubbing. | Verified buyer | tap-cleaner-limescale-remover | true |

> The Reviews-rail aggregate ("★★★★★ 4.8 from 8,000+ reviews", "Loved by 12 lakh+ homes") is a **section setting**, not data — configured in Phase 3.

---

## 4. Product metafield values (set after importing `purelane-products.csv`)

Bulk editor: **Products → select all → Edit products →** add columns for the metafields.

| handle | custom.rating | custom.review_count | custom.benefit | custom.volume |
| --- | --- | --- | --- | --- |
| foaming-kitchen-cleaner | 4.8 | 254 | Cuts grease instantly | 500 ml |
| tap-cleaner-limescale-remover | 4.8 | 237 | Melts hard water stains | 500 ml |
| copper-bronze-brass-cleaner | 4.8 | 231 | Brings back the shine | 300 ml |
| washing-machine-cleaner-descaler | 4.8 | 183 | Deep-cleans your machine | 8 tablets |
| organic-dishwash-liquid-gel | 4.9 | 402 | Squeaky clean dishes | 500 ml |
| natural-laundry-detergent | 4.7 | 318 | Removes tough stains & odour | 1 L |
| herbal-floor-cleaner | 4.8 | 276 | Kills 99.9% germs | 1 L |
| non-toxic-toilet-cleaner | 4.7 | 205 | Fights limescale in the bowl | 500 ml |
| gentle-liquid-handwash | 4.9 | 189 | Gentle hydration for hands | 250 ml |
| magic-eraser-cleaning-pad | 4.6 | 142 | Scrubs away soap scum | 2 pads |
| fabric-conditioner | 4.7 | 167 | Softens & freshens every wash | 1 L |

### Edge-case products (required by the brief)
- **Sold out:** `copper-bronze-brass-cleaner` (inventory 0, policy deny) → "Sold out" state.
- **No image:** `fabric-conditioner` → leave with **no** product image (upload images to all others) → tests the dashed no-image tile.
- **Very long title:** `organic-dishwash-liquid-gel` → tests title wrap/clamp in every card variant.

---

## 5. Bundle-product metafield values (set after importing `purelane-bundles.csv`)

`components` = ordered product handles; `component_benefits` = matching list. Save amount is **computed** in Liquid (compare_at − price), never stored.

| handle | product_count | flag_text | highlight | components (ordered) | component_benefits (ordered) |
| --- | --- | --- | --- | --- | --- |
| kitchen-essentials-combo | 3 | Most popular | false | foaming-kitchen-cleaner; organic-dishwash-liquid-gel; tap-cleaner-limescale-remover | Cuts grease instantly; Squeaky clean dishes; Melts hard water stains |
| laundry-care-bundle | 3 | | false | natural-laundry-detergent; fabric-conditioner; washing-machine-cleaner-descaler | Removes tough stains & odour; Softens & freshens every wash; Deep-cleans your machine |
| complete-home-bundle | 5 | Best value | true | foaming-kitchen-cleaner; herbal-floor-cleaner; gentle-liquid-handwash; non-toxic-toilet-cleaner; natural-laundry-detergent | Cuts grease instantly; Kills 99.9% germs; Gentle hydration for hands; Fights limescale in the bowl; Removes tough stains & odour |
| bathroom-deep-clean-combo | 3 | | false | non-toxic-toilet-cleaner; tap-cleaner-limescale-remover; magic-eraser-cleaning-pad | Kills 99.9% germs; Melts hard water stains; Scrubs away soap scum |
| hard-water-solution-kit | 2 | | false | tap-cleaner-limescale-remover; non-toxic-toilet-cleaner | Melts hard water stains; Fights limescale in the bowl |
| starter-box-any-2 | 2 | Starter | false | foaming-kitchen-cleaner; tap-cleaner-limescale-remover | (build-a-box — display only) |
| popular-box-any-3 | 3 | Most popular | true | foaming-kitchen-cleaner; tap-cleaner-limescale-remover; organic-dishwash-liquid-gel | (build-a-box — display only) |
| whole-home-box-any-5 | 5 | Whole home | false | foaming-kitchen-cleaner; tap-cleaner-limescale-remover; herbal-floor-cleaner; non-toxic-toilet-cleaner; natural-laundry-detergent | (build-a-box — display only) |

> **Sub-decision (bundle mechanism):** by default these are standalone priced products (purchasable as one line item; components metafield is for display). To make them explode into component line items at checkout, install the free first-party **Shopify Bundles** app and rebuild each as a fixed-price bundle. Standalone is the default for the demo.

---

## 6. Collections

| Collection | Type | Rule / contents | Used by |
| --- | --- | --- | --- |
| Bestsellers | Manual | The 11 single products (grid renders up to 8) | Shop grid (#shop) |
| Combos | Smart | Product tag = `Combo` | Combos rail (#combos) |
| Build-a-box | Smart | Product tag = `Build-a-box` | Bundles tiers (#bundles) |

---

## 7. Section-level content (configured in the sections, not data)
- Reviews aggregate: rating `4.8`, count text `8,000+ reviews`, homes text `12 lakh+ homes`, kicker `That's what they said`.
- Shop heading: kicker `Bestsellers`, heading `Loved by 30,000 homes`.
- Combos heading: kicker `Pre-built to save you money`, heading `Best selling combos`.
- Bundles heading: kicker `Build your bundle`, heading `One box. Every room.`
- Hero: heading `Clean / That / Lasts` (accent word "Lasts"), lede, buttons "Shop now" → #shop, "How it works" → #how; slides reference: (1) `foaming-kitchen-cleaner`, (2) `starter-box-any-2`, (3) `popular-box-any-3`.

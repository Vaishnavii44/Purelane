# Phase 0 — Setup runbook (Purelane → Shopify Dawn)

Steps marked **[you]** need a browser login / your credentials and cannot be automated here.
Steps marked **[done]** are already completed in this repo.

## Status
- [done] Stock **Dawn v15.5.0** cloned into this folder with a clean git history (`chore: baseline stock Dawn theme v15.5.0`).
- [done] Import-ready data artifacts staged in `setup/` (`purelane-products.csv`, `purelane-bundles.csv`, `definitions.md`).
- [you] Everything below.

---

## A. Partner account + dev store  **[you]**
1. Create a free Partner account → https://partners.shopify.com
2. **Stores → Add store → Create development store** (Store type: "Create a store to test and build").
3. **Settings → General → Store currency** → set to **Indian Rupee (INR ₹)** and Country **India**.
   (Set this before any test order — currency locks after the first order.)

## B. Shopify CLI  **[you to run]**
```powershell
npm install -g @shopify/cli@latest      # gives the `shopify` command
cd "c:\Projects\Temp\Gungun\purelane-theme"
shopify theme dev --store your-store.myshopify.com   # opens browser OAuth, live preview
```
`shopify theme push` / `pull` also work once authenticated. Share the `*.myshopify.com` handle + the storefront **preview password** (Online Store → Preferences) when ready.

## C. GitHub remote  **[you]**
Create an empty repo (github.com/new), then:
```powershell
cd "c:\Projects\Temp\Gungun\purelane-theme"
git remote add origin https://github.com/<you>/purelane-theme.git
git push -u origin main
```

## D. Custom data — definitions  **[you, from `setup/definitions.md`]**
1. **Settings → Custom data → Products** → add the 5 product metafield definitions (§1) + the 5 bundle-product definitions (§2).
2. **Settings → Custom data → Metaobjects** → create the **Review** metaobject (§3), enable storefront access, add the 5 review entries.

## E. Products  **[you]**
1. **Products → Import** → `setup/purelane-products.csv` (11 single products).
2. Upload a product image to every product **except** `fabric-conditioner` (keep it image-less).
3. Bulk-edit the product metafield values (§4 table): rating, review_count, benefit, volume.
4. Sanity: `copper-bronze-brass-cleaner` shows **Sold out**; `organic-dishwash-liquid-gel` has the **long title**.

## F. Bundle products  **[you]**
1. **Products → Import** → `setup/purelane-bundles.csv` (5 combos + 3 tiers).
2. Set the bundle metafield values (§5): components, component_benefits, product_count, flag_text, highlight.
3. (Optional) Install the free **Shopify Bundles** app to make them true component bundles.

## G. Collections  **[you]** (§6)
- **Bestsellers** (manual, the 11 singles) — used by the Shop grid.
- **Combos** (smart, tag = `Combo`) — used by the Combos rail.
- **Build-a-box** (smart, tag = `Build-a-box`) — used by the Bundles tiers.

---

## Phase 0 exit criteria (quality gate)
- [ ] Dev store on clean Dawn, currency INR.
- [ ] All metafield + metaobject definitions created; 5 reviews entered.
- [ ] 11 products imported (incl. sold-out / no-image / long-title); metafield values set.
- [ ] 8 bundle products imported; bundle metafields set.
- [ ] 3 collections created.
- [ ] Repo pushed to GitHub (`main`), history clean.
- [ ] Storefront preview loads.

## What unblocks the rest of the build
Phase 1 (design tokens + shared snippets) can be built against this local Dawn **without** the store.
The store is needed for live preview + real product data from Phase 2 onward. Provide the
`*.myshopify.com` handle + preview password when B–G are done.

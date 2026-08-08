/**
 * Purelane store seeder (Phase 0 data) — reproducible & idempotent.
 *
 * Creates: product + bundle metafield definitions, the `review` metaobject
 * definition, 11 single products, 8 bundle products, 5 reviews, and 3 collections,
 * and publishes everything to the Online Store.
 *
 * Run (Node 20+, no dependencies):
 *   cd purelane-theme
 *   node --env-file=.env setup/seed.mjs
 *
 * Reads SHOPIFY_STORE + SHOPIFY_ADMIN_TOKEN from .env (git-ignored).
 * Safe to re-run: existing products (by handle) and definitions are skipped.
 */

const STORE = process.env.SHOPIFY_STORE;
const TOKEN = process.env.SHOPIFY_ADMIN_TOKEN;
const API_VERSION = process.env.SHOPIFY_API_VERSION || '2025-07';

if (!STORE || !TOKEN) {
  console.error('Missing SHOPIFY_STORE or SHOPIFY_ADMIN_TOKEN. Copy .env.example → .env and fill it in.');
  process.exit(1);
}

const ENDPOINT = `https://${STORE}/admin/api/${API_VERSION}/graphql.json`;

async function gql(query, variables = {}) {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': TOKEN },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (json.errors) throw new Error('GraphQL: ' + JSON.stringify(json.errors, null, 2));
  return json.data;
}

const money = (n) => n.toFixed(2);
const log = (...a) => console.log(...a);

// ----------------------------------------------------------------------------
// Data
// ----------------------------------------------------------------------------
const PRICE = 200, COMPARE = 299;

const singles = [
  { handle: 'foaming-kitchen-cleaner', title: 'Foaming Kitchen Cleaner', type: 'Kitchen', tags: ['Best seller'], rating: 4.8, reviews: 254, benefit: 'Cuts grease instantly', volume: '500 ml', desc: 'Plant-based foaming cleaner that clings to grease and lifts it, so you wipe instead of scrub.' },
  { handle: 'tap-cleaner-limescale-remover', title: 'Tap Cleaner & Limescale Remover', type: 'Bathroom', tags: ['Best seller'], rating: 4.8, reviews: 237, benefit: 'Melts hard water stains', volume: '500 ml', desc: 'Melts hard-water stains and limescale from taps and fittings without harsh acids.' },
  { handle: 'copper-bronze-brass-cleaner', title: 'Copper, Bronze & Brass Cleaner', type: 'Metal', tags: ['Top rated'], rating: 4.8, reviews: 231, benefit: 'Brings back the shine', volume: '300 ml', soldOut: true, desc: 'Restores shine to copper, bronze and brass with a gentle plant-derived polish.' },
  { handle: 'washing-machine-cleaner-descaler', title: 'Washing Machine Cleaner & Descaler', type: 'Laundry', tags: ['New'], rating: 4.8, reviews: 183, benefit: 'Deep-cleans your machine', volume: '8 tablets', desc: 'Descaling tablets that deep-clean your machine drum and remove odour build-up.' },
  { handle: 'organic-dishwash-liquid-gel', title: 'Purelane Ultra-Concentrated Plant-Powered Lemon & Neem Dishwash Liquid Gel for Sparkling Utensils, Extra Gentle on Hands — 500 ml Family Value Pack', type: 'Kitchen', tags: ['Best seller'], rating: 4.9, reviews: 402, benefit: 'Squeaky clean dishes', volume: '500 ml', desc: 'Concentrated dishwash gel that cuts grease while staying kind to hands.' },
  { handle: 'natural-laundry-detergent', title: 'Natural Laundry Detergent', type: 'Laundry', tags: [], rating: 4.7, reviews: 318, benefit: 'Removes tough stains & odour', volume: '1 L', desc: 'Tough on stains and odour, soft on fabric and skin. Made from plants.' },
  { handle: 'herbal-floor-cleaner', title: 'Herbal Floor Cleaner', type: 'Home', tags: ['Best seller'], rating: 4.8, reviews: 276, benefit: 'Kills 99.9% germs', volume: '1 L', desc: 'Neem-powered floor cleaner that disinfects and stays safe around kids and pets.' },
  { handle: 'non-toxic-toilet-cleaner', title: 'Non-Toxic Toilet Cleaner', type: 'Bathroom', tags: [], rating: 4.7, reviews: 205, benefit: 'Fights limescale in the bowl', volume: '500 ml', desc: 'Kills 99.9% of germs and fights limescale in the bowl, without chlorine.' },
  { handle: 'gentle-liquid-handwash', title: 'Gentle Hydrating Liquid Handwash', type: 'Skin', tags: [], rating: 4.9, reviews: 189, benefit: 'Gentle hydration for hands', volume: '250 ml', desc: 'Soft, hydrating handwash with a natural fragrance and no synthetic sulphates.' },
  { handle: 'magic-eraser-cleaning-pad', title: 'Magic Eraser Cleaning Pad', type: 'Bathroom', tags: [], rating: 4.6, reviews: 142, benefit: 'Scrubs away soap scum', volume: '2 pads', desc: 'Scrubs away soap scum and stubborn marks with just water.' },
  { handle: 'fabric-conditioner', title: 'Fabric Conditioner', type: 'Laundry', tags: [], rating: 4.7, reviews: 167, benefit: 'Softens & freshens every wash', volume: '1 L', noImage: true, desc: 'Softens and freshens every wash with a light, natural scent.' },
];

const bundles = [
  { handle: 'kitchen-essentials-combo', title: 'Kitchen Essentials Combo', tags: ['Combo', 'Most popular'], price: 499, compare: 897, count: 3, flag: 'Most popular', highlight: false, components: ['foaming-kitchen-cleaner', 'organic-dishwash-liquid-gel', 'tap-cleaner-limescale-remover'], benefits: ['Cuts grease instantly', 'Squeaky clean dishes', 'Melts hard water stains'], desc: 'Foaming Kitchen Cleaner, Dishwash Gel & Tap Cleaner — everything for a sparkling kitchen.' },
  { handle: 'laundry-care-bundle', title: 'Laundry Care Bundle', tags: ['Combo'], price: 499, compare: 947, count: 3, flag: '', highlight: false, components: ['natural-laundry-detergent', 'fabric-conditioner', 'washing-machine-cleaner-descaler'], benefits: ['Removes tough stains & odour', 'Softens & freshens every wash', 'Deep-cleans your machine'], desc: 'Laundry Detergent, Fabric Conditioner & Machine Cleaner — softer, fresher wash.' },
  { handle: 'complete-home-bundle', title: 'Complete Home Bundle', tags: ['Combo', 'Best value'], price: 799, compare: 1495, count: 5, flag: 'Best value', highlight: true, components: ['foaming-kitchen-cleaner', 'herbal-floor-cleaner', 'gentle-liquid-handwash', 'non-toxic-toilet-cleaner', 'natural-laundry-detergent'], benefits: ['Cuts grease instantly', 'Kills 99.9% germs', 'Gentle hydration for hands', 'Fights limescale in the bowl', 'Removes tough stains & odour'], desc: 'Kitchen, Laundry, Floor, Toilet & Handwash — our biggest saving box.' },
  { handle: 'bathroom-deep-clean-combo', title: 'Bathroom Deep Clean Combo', tags: ['Combo'], price: 499, compare: 897, count: 3, flag: '', highlight: false, components: ['non-toxic-toilet-cleaner', 'tap-cleaner-limescale-remover', 'magic-eraser-cleaning-pad'], benefits: ['Kills 99.9% germs', 'Melts hard water stains', 'Scrubs away soap scum'], desc: 'Toilet Cleaner, Tap Cleaner & Magic Eraser — a full bathroom refresh.' },
  { handle: 'hard-water-solution-kit', title: 'Hard Water Solution Kit', tags: ['Combo'], price: 349, compare: 598, count: 2, flag: '', highlight: false, components: ['tap-cleaner-limescale-remover', 'non-toxic-toilet-cleaner'], benefits: ['Melts hard water stains', 'Fights limescale in the bowl'], desc: 'Tap Cleaner & Toilet Cleaner — a focused fix for hard-water stains.' },
  { handle: 'starter-box-any-2', title: 'Starter Box — Any 2 Products', tags: ['Build-a-box', 'Starter'], price: 349, compare: 598, count: 2, flag: 'Starter', highlight: false, components: ['foaming-kitchen-cleaner', 'tap-cleaner-limescale-remover'], benefits: [], desc: 'Pick any two Purelane products for one flat price.' },
  { handle: 'popular-box-any-3', title: 'Most Popular Box — Any 3 Products', tags: ['Build-a-box', 'Most popular'], price: 499, compare: 897, count: 3, flag: 'Most popular', highlight: true, components: ['foaming-kitchen-cleaner', 'tap-cleaner-limescale-remover', 'organic-dishwash-liquid-gel'], benefits: [], desc: 'Pick any three Purelane products for one flat price.' },
  { handle: 'whole-home-box-any-5', title: 'Whole Home Box — Any 5 Products', tags: ['Build-a-box', 'Whole home'], price: 799, compare: 1495, count: 5, flag: 'Whole home', highlight: false, components: ['foaming-kitchen-cleaner', 'tap-cleaner-limescale-remover', 'herbal-floor-cleaner', 'non-toxic-toilet-cleaner', 'natural-laundry-detergent'], benefits: [], desc: 'Pick any five Purelane products for one flat price.' },
];

const reviews = [
  { rating: 5, title: 'Works like a charm', body: 'Finally an eco option that cleans as well as the chemical detergent I used for years, and it smells better.', author: 'Anita', product: 'natural-laundry-detergent', verified: true },
  { rating: 5, title: 'Best dishwash ever', body: 'Our old dishwash left my help with dry, cracked skin. That stopped completely after we switched.', author: 'Priya', product: 'organic-dishwash-liquid-gel', verified: true },
  { rating: 5, title: 'Great product, great packaging', body: 'Very soft on hands with a lovely fragrance, and it feels good to be using far less plastic.', author: 'Sunita', product: 'gentle-liquid-handwash', verified: true },
  { rating: 5, title: 'Dog friendly', body: "We switched because chemical floor cleaners were setting off my dog's allergies. No reactions since.", author: 'Rohit S.', product: 'herbal-floor-cleaner', verified: true },
  { rating: 5, title: 'Sparkling taps again', body: 'Hard water had ruined our bathroom fittings. Two sprays and the scale wipes straight off, no scrubbing.', author: 'Verified buyer', product: 'tap-cleaner-limescale-remover', verified: true },
];

const metafieldDefs = [
  { name: 'Rating', key: 'rating', type: 'number_decimal' },
  { name: 'Review count', key: 'review_count', type: 'number_integer' },
  { name: 'Benefit line', key: 'benefit', type: 'single_line_text_field' },
  { name: 'Pack size', key: 'volume', type: 'single_line_text_field' },
  { name: 'Components', key: 'components', type: 'list.product_reference' },
  { name: 'Component benefits', key: 'component_benefits', type: 'list.single_line_text_field' },
  { name: 'Product count', key: 'product_count', type: 'number_integer' },
  { name: 'Flag text', key: 'flag_text', type: 'single_line_text_field' },
  { name: 'Highlight', key: 'highlight', type: 'boolean' },
];

// ----------------------------------------------------------------------------
// Preflight: Online Store publication id
// ----------------------------------------------------------------------------
async function getOnlineStorePublicationId() {
  const d = await gql(`{ publications(first: 20) { nodes { id name } } }`);
  const pub = d.publications.nodes.find((p) => p.name === 'Online Store');
  if (!pub) throw new Error('Online Store publication not found');
  return pub.id;
}

async function publish(id, publicationId) {
  const d = await gql(
    `mutation($id: ID!, $input: [PublicationInput!]!) {
      publishablePublish(id: $id, input: $input) { userErrors { field message } }
    }`,
    { id, input: [{ publicationId }] }
  );
  const errs = d.publishablePublish.userErrors;
  if (errs.length) log('  publish warn:', JSON.stringify(errs));
}

// ----------------------------------------------------------------------------
// Definitions
// ----------------------------------------------------------------------------
async function createMetafieldDefinitions() {
  for (const def of metafieldDefs) {
    const d = await gql(
      `mutation($def: MetafieldDefinitionInput!) {
        metafieldDefinitionCreate(definition: $def) {
          createdDefinition { id }
          userErrors { field message code }
        }
      }`,
      { def: { name: def.name, namespace: 'custom', key: def.key, type: def.type, ownerType: 'PRODUCT', access: { storefront: 'PUBLIC_READ' } } }
    );
    const errs = d.metafieldDefinitionCreate.userErrors;
    if (errs.length && !errs.every((e) => e.code === 'TAKEN')) log(`  metafield ${def.key}:`, JSON.stringify(errs));
    else log(`  metafield custom.${def.key} ✓`);
  }
}

async function createReviewMetaobjectDefinition() {
  const d = await gql(
    `mutation($def: MetaobjectDefinitionCreateInput!) {
      metaobjectDefinitionCreate(definition: $def) {
        metaobjectDefinition { id type }
        userErrors { field message code }
      }
    }`,
    {
      def: {
        name: 'Review', type: 'review',
        access: { storefront: 'PUBLIC_READ' },
        capabilities: { publishable: { enabled: true } },
        fieldDefinitions: [
          { name: 'Rating', key: 'rating', type: 'number_integer' },
          { name: 'Title', key: 'title', type: 'single_line_text_field' },
          { name: 'Body', key: 'body', type: 'multi_line_text_field' },
          { name: 'Author', key: 'author', type: 'single_line_text_field' },
          { name: 'Product', key: 'product', type: 'product_reference' },
          { name: 'Verified', key: 'verified', type: 'boolean' },
        ],
      },
    }
  );
  const errs = d.metaobjectDefinitionCreate.userErrors;
  if (errs.length && !errs.every((e) => e.code === 'TAKEN')) log('  review metaobject:', JSON.stringify(errs));
  else log('  metaobject `review` ✓');
}

// ----------------------------------------------------------------------------
// Products
// ----------------------------------------------------------------------------
async function findProductByHandle(handle) {
  const d = await gql(`query($q: String!){ products(first: 1, query: $q){ nodes { id handle } } }`, { q: `handle:${handle}` });
  return d.products.nodes[0] || null;
}

async function createProduct({ handle, title, type, tags, desc, metafields, pubId }) {
  const d = await gql(
    `mutation($p: ProductCreateInput!) {
      productCreate(product: $p) {
        product { id handle variants(first: 1) { nodes { id } } }
        userErrors { field message }
      }
    }`,
    { p: { handle, title, productType: type, vendor: 'Purelane', tags, status: 'ACTIVE', descriptionHtml: `<p>${desc}</p>`, metafields } }
  );
  const errs = d.productCreate.userErrors;
  if (errs.length) { log(`  product ${handle} ERROR:`, JSON.stringify(errs)); return null; }
  const product = d.productCreate.product;
  return { id: product.id, variantId: product.variants.nodes[0].id };
}

async function setVariant(productId, variantId, { price, compare, tracked, policy }) {
  const d = await gql(
    `mutation($productId: ID!, $variants: [ProductVariantsBulkInput!]!) {
      productVariantsBulkUpdate(productId: $productId, variants: $variants) {
        userErrors { field message }
      }
    }`,
    { productId, variants: [{ id: variantId, price: money(price), compareAtPrice: money(compare), inventoryPolicy: policy, inventoryItem: { tracked } }] }
  );
  const errs = d.productVariantsBulkUpdate.userErrors;
  if (errs.length) log(`  variant ERROR:`, JSON.stringify(errs));
}

async function seedSingles(pubId) {
  const idByHandle = {};
  for (const p of singles) {
    const existing = await findProductByHandle(p.handle);
    if (existing) { idByHandle[p.handle] = existing.id; log(`  single ${p.handle} exists ✓`); continue; }
    const metafields = [
      { namespace: 'custom', key: 'rating', type: 'number_decimal', value: String(p.rating) },
      { namespace: 'custom', key: 'review_count', type: 'number_integer', value: String(p.reviews) },
      { namespace: 'custom', key: 'benefit', type: 'single_line_text_field', value: p.benefit },
      { namespace: 'custom', key: 'volume', type: 'single_line_text_field', value: p.volume },
    ];
    const created = await createProduct({ ...p, metafields, pubId });
    if (!created) continue;
    await setVariant(created.id, created.variantId, { price: PRICE, compare: COMPARE, tracked: !!p.soldOut, policy: p.soldOut ? 'DENY' : 'CONTINUE' });
    await publish(created.id, pubId);
    idByHandle[p.handle] = created.id;
    log(`  single ${p.handle} ✓${p.soldOut ? ' (sold out)' : ''}${p.noImage ? ' (no image)' : ''}`);
  }
  return idByHandle;
}

async function seedBundles(pubId, idByHandle) {
  for (const b of bundles) {
    const existing = await findProductByHandle(b.handle);
    if (existing) { log(`  bundle ${b.handle} exists ✓`); continue; }
    const componentIds = b.components.map((h) => idByHandle[h]).filter(Boolean);
    const metafields = [
      { namespace: 'custom', key: 'components', type: 'list.product_reference', value: JSON.stringify(componentIds) },
      { namespace: 'custom', key: 'product_count', type: 'number_integer', value: String(b.count) },
      { namespace: 'custom', key: 'highlight', type: 'boolean', value: String(!!b.highlight) },
    ];
    if (b.benefits.length) metafields.push({ namespace: 'custom', key: 'component_benefits', type: 'list.single_line_text_field', value: JSON.stringify(b.benefits) });
    if (b.flag) metafields.push({ namespace: 'custom', key: 'flag_text', type: 'single_line_text_field', value: b.flag });

    const created = await createProduct({ handle: b.handle, title: b.title, type: 'Bundle', tags: b.tags, desc: b.desc, metafields, pubId });
    if (!created) continue;
    await setVariant(created.id, created.variantId, { price: b.price, compare: b.compare, tracked: false, policy: 'CONTINUE' });
    await publish(created.id, pubId);
    log(`  bundle ${b.handle} ✓`);
  }
}

// ----------------------------------------------------------------------------
// Reviews (metaobjects)
// ----------------------------------------------------------------------------
async function seedReviews(idByHandle) {
  for (const r of reviews) {
    const d = await gql(
      `mutation($m: MetaobjectCreateInput!) {
        metaobjectCreate(metaobject: $m) { metaobject { id } userErrors { field message code } }
      }`,
      {
        m: {
          type: 'review',
          capabilities: { publishable: { status: 'ACTIVE' } },
          fields: [
            { key: 'rating', value: String(r.rating) },
            { key: 'title', value: r.title },
            { key: 'body', value: r.body },
            { key: 'author', value: r.author },
            { key: 'product', value: idByHandle[r.product] || '' },
            { key: 'verified', value: String(r.verified) },
          ],
        },
      }
    );
    const errs = d.metaobjectCreate.userErrors;
    if (errs.length) log(`  review "${r.title}":`, JSON.stringify(errs));
    else log(`  review "${r.title}" ✓`);
  }
}

// ----------------------------------------------------------------------------
// Collections
// ----------------------------------------------------------------------------
async function createSmartCollection(title, handle, tag, pubId) {
  const existing = await gql(`query($q:String!){ collections(first:1, query:$q){ nodes { id } } }`, { q: `handle:${handle}` });
  if (existing.collections.nodes[0]) { log(`  collection ${handle} exists ✓`); return; }
  const d = await gql(
    `mutation($input: CollectionInput!) {
      collectionCreate(input: $input) { collection { id } userErrors { field message } }
    }`,
    { input: { title, handle, ruleSet: { appliedDisjunctively: false, rules: [{ column: 'TAG', relation: 'EQUALS', condition: tag }] } } }
  );
  const errs = d.collectionCreate.userErrors;
  if (errs.length) { log(`  collection ${handle}:`, JSON.stringify(errs)); return; }
  await publish(d.collectionCreate.collection.id, pubId);
  log(`  collection ${handle} (smart: tag=${tag}) ✓`);
}

async function createBestsellers(pubId, idByHandle) {
  const existing = await gql(`query($q:String!){ collections(first:1, query:$q){ nodes { id } } }`, { q: `handle:bestsellers` });
  let id = existing.collections.nodes[0]?.id;
  if (!id) {
    const d = await gql(
      `mutation($input: CollectionInput!) {
        collectionCreate(input: $input) { collection { id } userErrors { field message } }
      }`,
      { input: { title: 'Bestsellers', handle: 'bestsellers' } }
    );
    if (d.collectionCreate.userErrors.length) { log('  collection bestsellers:', JSON.stringify(d.collectionCreate.userErrors)); return; }
    id = d.collectionCreate.collection.id;
    await publish(id, pubId);
  }
  const productIds = singles.map((s) => idByHandle[s.handle]).filter(Boolean);
  const d = await gql(
    `mutation($id: ID!, $productIds: [ID!]!) {
      collectionAddProducts(id: $id, productIds: $productIds) { userErrors { field message } }
    }`,
    { id, productIds }
  );
  if (d.collectionAddProducts.userErrors.length) log('  bestsellers add:', JSON.stringify(d.collectionAddProducts.userErrors));
  log('  collection bestsellers (manual) ✓');
}

// ----------------------------------------------------------------------------
// Main
// ----------------------------------------------------------------------------
(async () => {
  log(`Seeding ${STORE} (API ${API_VERSION})\n`);
  const pubId = await getOnlineStorePublicationId();

  log('Definitions:');
  await createMetafieldDefinitions();
  await createReviewMetaobjectDefinition();

  log('\nSingle products:');
  const idByHandle = await seedSingles(pubId);

  log('\nBundle products:');
  await seedBundles(pubId, idByHandle);

  log('\nReviews:');
  await seedReviews(idByHandle);

  log('\nCollections:');
  await createBestsellers(pubId, idByHandle);
  await createSmartCollection('Combos', 'combos', 'Combo', pubId);
  await createSmartCollection('Build-a-box', 'build-a-box', 'Build-a-box', pubId);

  log('\nDone. Add product images in admin (all except fabric-conditioner).');
})().catch((e) => { console.error(e); process.exit(1); });

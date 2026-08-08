/**
 * Full Purelane deploy — pushes every Purelane theme file to the live (MAIN)
 * theme via the Admin GraphQL API, so the live store matches this repo.
 *
 * Usage (after putting a token with read_themes+write_themes in .env):
 *   cd purelane-theme
 *   node --env-file=.env setup/deploy-all.mjs
 *
 * Pushes: assets/purelane-*, all purelane-art-*.svg, sections/purelane-*.liquid,
 * header-group.json, footer-group.json, all snippets/purelane-*.liquid,
 * layout/theme.liquid and templates/index.json. Dawn base files are left as-is.
 */
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

const STORE = process.env.SHOPIFY_STORE;
const TOKEN = process.env.SHOPIFY_ADMIN_TOKEN;
const VER = process.env.SHOPIFY_API_VERSION || '2025-07';
if (!STORE || !TOKEN) { console.error('Missing SHOPIFY_STORE or SHOPIFY_ADMIN_TOKEN in .env'); process.exit(1); }

const endpoint = `https://${STORE}/admin/api/${VER}/graphql.json`;
const headers = { 'X-Shopify-Access-Token': TOKEN, 'Content-Type': 'application/json' };

async function gql(query, variables) {
  const r = await fetch(endpoint, { method: 'POST', headers, body: JSON.stringify({ query, variables }) });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors, null, 2));
  return j.data;
}

async function collect() {
  const files = [];
  const add = (f) => files.push(f);

  for (const f of await readdir('assets')) {
    if (f.startsWith('purelane-')) add(`assets/${f}`);
  }
  for (const f of await readdir('sections')) {
    if (f.startsWith('purelane-')) add(`sections/${f}`);
  }
  add('sections/header-group.json');
  add('sections/footer-group.json');
  for (const f of await readdir('snippets')) {
    if (f.startsWith('purelane-')) add(`snippets/${f}`);
  }
  add('layout/theme.liquid');
  add('templates/index.json');
  return [...new Set(files)];
}

const chunk = (arr, n) => Array.from({ length: Math.ceil(arr.length / n) }, (_, i) => arr.slice(i * n, i * n + n));

const data = await gql(`{ themes(first: 50) { nodes { id name role } } }`);
const main = data.themes.nodes.find((t) => t.role === 'MAIN');
if (!main) { console.error('No MAIN theme found'); process.exit(1); }
console.log(`Main theme: ${main.name} (${main.id})`);

const keys = await collect();
console.log(`Deploying ${keys.length} Purelane files in batches...`);

let ok = 0;
for (const batch of chunk(keys, 10)) {
  const inputs = [];
  for (const key of batch) {
    inputs.push({ filename: key, body: { type: 'TEXT', value: await readFile(key, 'utf8') } });
  }
  const res = await gql(
    `mutation($themeId: ID!, $files: [OnlineStoreThemeFilesUpsertFileInput!]!) {
      themeFilesUpsert(themeId: $themeId, files: $files) {
        upsertedThemeFiles { filename }
        userErrors { filename field message }
      }
    }`,
    { themeId: main.id, files: inputs }
  );
  const out = res.themeFilesUpsert;
  if (out.userErrors.length) console.log('  userErrors:', JSON.stringify(out.userErrors, null, 2));
  ok += out.upsertedThemeFiles.length;
  console.log(`  +${out.upsertedThemeFiles.length}: ${out.upsertedThemeFiles.map((f) => f.filename).join(', ')}`);
}
console.log(`\nDone. Upserted ${ok}/${keys.length} files to the live theme.`);

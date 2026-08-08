/**
 * Push specific theme files to the live (main) theme via the Admin GraphQL API.
 * Usage: node --env-file=.env setup/deploy-theme.mjs [file1 file2 ...]
 * Defaults to the files changed after the initial zip upload.
 * Reads SHOPIFY_STORE / SHOPIFY_ADMIN_TOKEN / SHOPIFY_API_VERSION from the env.
 */
import { readFile } from 'node:fs/promises';

const STORE = process.env.SHOPIFY_STORE;
const TOKEN = process.env.SHOPIFY_ADMIN_TOKEN;
const VER = process.env.SHOPIFY_API_VERSION || '2025-07';
if (!STORE || !TOKEN) { console.error('Missing SHOPIFY_STORE or SHOPIFY_ADMIN_TOKEN'); process.exit(1); }

const endpoint = `https://${STORE}/admin/api/${VER}/graphql.json`;
const headers = { 'X-Shopify-Access-Token': TOKEN, 'Content-Type': 'application/json' };

async function gql(query, variables) {
  const r = await fetch(endpoint, { method: 'POST', headers, body: JSON.stringify({ query, variables }) });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors));
  return j.data;
}

const files = process.argv.slice(2);
if (files.length === 0) files.push('assets/purelane-motion.js', 'sections/purelane-hero.liquid');

const data = await gql(`{ themes(first: 25) { nodes { id name role } } }`);
const main = data.themes.nodes.find((t) => t.role === 'MAIN');
if (!main) { console.error('No main theme found'); process.exit(1); }
console.log('Main theme:', main.name, main.id);

const inputs = [];
for (const key of files) {
  const value = await readFile(key, 'utf8');
  inputs.push({ filename: key, body: { type: 'TEXT', value } });
}

const res = await gql(
  `mutation($themeId: ID!, $files: [OnlineStoreThemeFilesUpsertFileInput!]!) {
    themeFilesUpsert(themeId: $themeId, files: $files) {
      upsertedThemeFiles { filename }
      userErrors { field message }
    }
  }`,
  { themeId: main.id, files: inputs }
);

const out = res.themeFilesUpsert;
if (out.userErrors.length) console.log('userErrors:', JSON.stringify(out.userErrors, null, 2));
console.log('Upserted:', out.upsertedThemeFiles.map((f) => f.filename).join(', ') || '(none)');

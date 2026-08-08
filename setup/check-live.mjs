/** Read specific files back from the MAIN theme to verify a deploy landed. */
const STORE = process.env.SHOPIFY_STORE, TOKEN = process.env.SHOPIFY_ADMIN_TOKEN, VER = process.env.SHOPIFY_API_VERSION || '2025-07';
const endpoint = `https://${STORE}/admin/api/${VER}/graphql.json`;
const headers = { 'X-Shopify-Access-Token': TOKEN, 'Content-Type': 'application/json' };
async function gql(query, variables) {
  const r = await fetch(endpoint, { method: 'POST', headers, body: JSON.stringify({ query, variables }) });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors, null, 2));
  return j.data;
}
const themes = (await gql(`{ themes(first: 50) { nodes { id name role } } }`)).themes.nodes;
console.log('Themes:', themes.map(t => `${t.name} [${t.role}]`).join(' | '));
const main = themes.find(t => t.role === 'MAIN');
const data = await gql(
  `query($id: ID!, $keys: [String!]) {
    theme(id: $id) { name
      files(filenames: $keys, first: 5) { nodes { filename size body { ... on OnlineStoreThemeFileBodyText { content } } } }
    }
  }`,
  { id: main.id, keys: ['templates/index.json', 'layout/theme.liquid', 'sections/header-group.json'] }
);
for (const f of data.theme.files.nodes) {
  const c = f.body?.content || '';
  console.log(`\n=== ${f.filename} (size ${f.size}) ===`);
  if (f.filename.endsWith('index.json')) {
    try { const j = JSON.parse(c); console.log('order:', JSON.stringify(j.order)); }
    catch { console.log('parse failed; first 200:', c.slice(0, 200)); }
  } else if (f.filename.endsWith('header-group.json')) {
    console.log('has purelane-header:', c.includes('purelane-header'));
  } else {
    console.log('has purelane-background:', c.includes('purelane-background'), '| has pl-scenes render:', c.includes('purelane-background'));
  }
}

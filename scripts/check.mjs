// Validates the Atlas data files and asset references. No dependencies.
// Usage: node scripts/check.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let errors = 0;
const err = (m) => { errors++; console.log('  ERROR: ' + m); };
const warn = (m) => console.log('  warn:  ' + m);

function loadData(rel) {
  const f = path.join(root, rel);
  if (!fs.existsSync(f)) return null;
  const win = {};
  try { vm.runInNewContext(fs.readFileSync(f, 'utf8'), { window: win }, { timeout: 2000 }); }
  catch (e) { err(`${rel} failed to run: ${e.message}`); return undefined; }
  if (!win.CATALOGUE || typeof win.CATALOGUE !== 'object') { err(`${rel} does not set window.CATALOGUE`); return undefined; }
  return win.CATALOGUE;
}

function validate(rel, c) {
  console.log(`Checking ${rel}`);
  if (!Array.isArray(c.categories)) { err('categories must be an array'); return; }
  const ids = new Map();
  const use = (id, where) => {
    if (ids.has(id)) err(`duplicate id "${id}" (${where} and ${ids.get(id)})`); else ids.set(id, where);
  };
  const catIds = new Set();
  let subs = 0, types = 0, specs = 0, terms = 0;
  c.categories.forEach((cat, i) => {
    const w = `categories[${i}]`;
    if (!cat || !cat.id) { err(`${w} missing id`); return; }
    if (!cat.name) err(`${w} (${cat.id}) missing name`);
    use(cat.id, w); catIds.add(cat.id);
    if (cat.subcategories !== undefined && !Array.isArray(cat.subcategories)) err(`${w}.subcategories must be an array`);
    (cat.subcategories || []).forEach((s, j) => {
      const sw = `${cat.id}.subcategories[${j}]`;
      if (!s || !s.id) { err(`${sw} missing id`); return; }
      if (!s.name) err(`${sw} (${s.id}) missing name`);
      use(s.id, sw); subs++;
      if (s.category && s.category !== cat.id) warn(`${s.id}: category "${s.category}" differs from parent "${cat.id}"`);
      types += (s.types || []).length; specs += (s.key_specs || []).length; terms += (s.glossary_terms || []).length;
    });
  });
  const known = new Set(ids.keys());
  c.categories.forEach((cat) => (cat.subcategories || []).forEach((s) => {
    (s.pairs_with || []).forEach((p) => { if (typeof p !== 'string') err(`${s.id}.pairs_with must hold strings`); });
    ['aliases', 'ecomm_facets'].forEach((k) => { if (s[k] !== undefined && !Array.isArray(s[k])) err(`${s.id}.${k} must be an array`); });
  }));
  const refCheck = (list, label) => (list || []).forEach((x, i) => (x.relevant_category_ids || x.category_ids || []).forEach((id) => {
    if (!catIds.has(id)) err(`${label}[${i}] "${x.name}" references unknown category "${id}"`);
  }));
  refCheck(c.trades, 'trades'); refCheck(c.brands, 'brands');
  (c.categories).forEach((cat) => (cat.brands !== undefined && !Array.isArray(cat.brands)) && err(`${cat.id}.brands must be an array`));
  if (c.decoder === undefined) warn('no decoder data (Decode page will use its built-in fallback set)');
  else if (!Array.isArray(c.decoder)) err('decoder must be an array');
  else c.decoder.forEach((d, i) => {
    const w = `decoder[${i}]`;
    if (!d || typeof d.pattern !== 'string') { err(`${w} needs a pattern string`); return; }
    try { new RegExp(d.pattern, 'gi'); } catch (e) { err(`${w} "${d.label}" pattern does not compile: ${e.message}`); }
    if (!d.label) warn(`${w} has no label`);
    if (d.item_ids !== undefined && !Array.isArray(d.item_ids)) err(`${w}.item_ids must be an array`);
    (d.item_ids || []).forEach((id) => { if (!known.has(id)) err(`${w} "${d.label}" references unknown item "${id}"`); });
  });
  c.categories.forEach((cat) => (cat.subcategories || []).forEach((s) => {
    if (s.enquiry_checklist !== undefined && !(Array.isArray(s.enquiry_checklist) && s.enquiry_checklist.every((q) => q && typeof q.ask === 'string'))) err(`${s.id}.enquiry_checklist must be [{ask, why}]`);
    if (s.sold_as !== undefined && typeof s.sold_as !== 'string') err(`${s.id}.sold_as must be a string`);
  }));
  (c.uk_essentials || []).forEach((u, i) => {
    if (!u.id || !u.title) err(`uk_essentials[${i}] needs id and title`); else use(u.id, `uk_essentials[${i}]`);
    if (u.items !== undefined && !Array.isArray(u.items)) err(`uk_essentials[${i}].items must be an array`);
  });
  console.log(`  ${c.categories.length} categories, ${subs} subcategories, ${types} types, ${specs} specs, ${terms} glossary terms, ` +
    `${(c.trades || []).length} trades, ${(c.brands || []).length} brands, ${(c.uk_essentials || []).length} UK essentials`);
}

const catalogue = loadData('data/catalogue.js');
const sample = loadData('data/sample.js');
if (catalogue === null) console.log('data/catalogue.js not present (sample data will be used)');
else if (catalogue) validate('data/catalogue.js', catalogue);
if (sample === null) err('data/sample.js is missing'); else if (sample) validate('data/sample.js', sample);

console.log('Checking index.html');
const htmlPath = path.join(root, 'index.html');
if (!fs.existsSync(htmlPath)) err('index.html missing');
else {
  const html = fs.readFileSync(htmlPath, 'utf8');
  const refs = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map((m) => m[1]).filter((r) => !/^(https?:|mailto:)/.test(r));
  for (const need of ['assets/app.css', 'assets/app.js', 'data/catalogue.js']) if (!refs.includes(need)) err(`index.html does not reference ${need}`);
  for (const r of refs) {
    if (r === 'data/catalogue.js') continue; // optional file
    if (!fs.existsSync(path.join(root, r))) err(`index.html references missing file ${r}`);
  }
  if (/(?:src|href)="https?:/.test(html)) err('index.html references an external resource');
  console.log(`  ${refs.length} local references checked`);
}

console.log(errors ? `\nFAILED with ${errors} error(s)` : '\nOK: no problems found');
process.exit(errors ? 1 : 0);

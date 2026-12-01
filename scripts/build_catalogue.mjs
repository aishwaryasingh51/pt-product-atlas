import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const groupsDir = path.join(root, 'data', 'groups');
const outPath = path.join(root, 'data', 'catalogue.js');

const CANONICAL_ORDER = [
  'fix', 'abr', 'pta', 'pow', 'pos', 'wel', 'han',
  'qra', 'kee', 'vf', 'coa', 'saf', 'sit',
];

const DEFAULT_ICON_HINTS = {
  fix: 'bolt',
  abr: 'disc',
  pta: 'drill',
  pow: 'power',
  pos: 'cable',
  wel: 'weld',
  han: 'spanner',
  qra: 'wall',
  kee: 'pipe',
  vf: 'pipe',
  coa: 'paint',
  saf: 'safety',
  sit: 'box',
};

const COMPANY = {
  tagline:
    "Canterbury's UK trade supplier for structural fixings, metalwork tools, abrasives, welding & site gear.",
  summary:
    'ParkerTools (ParkerSteel Limited, part of the ParkerSteel Group) is a UK B2B trade supplier of tools, fixings, abrasives, welding gear, balustrades and industrial consumables, based at Vauxhall Road in Canterbury, Kent (founded 1904). Serving steel fabricators, engineers, construction trades and DIY counter customers nationwide with 12,000+ lines and 100+ brands.',
  usps: [
    'Part of ParkerSteel Group (Canterbury, Kent — founded 1904) with Vauxhall Road trade counter and nationwide next-day UK delivery',
    '12,000+ stocked lines across 13 trade ranges and 50+ specialist industrial brands (plus own-label Parker Tools Pro)',
    'Structural steelwork & fabrication specialists: certified structural bolt sets (EN 15048 & HSFG), no-drill steel beam clamps (Lindapter), magnetic steel drills (Rotabroach & HMT), glass balustrades (Q-Railing) and modular handrail systems (Kee Klamp)',
  ],
};

function readJsonIfExists(filePath) {
  if (!existsSync(filePath)) return null;
  return JSON.parse(readFileSync(filePath, 'utf8'));
}

function upsertCategory(categoryMap, incoming) {
  if (!incoming || typeof incoming !== 'object' || !incoming.id) return;
  const existing = categoryMap.get(incoming.id);
  if (!existing) {
    categoryMap.set(incoming.id, { ...incoming });
    return;
  }

  const merged = { ...existing };
  for (const key of ['name', 'code', 'url', 'summary', 'icon_hint']) {
    if (incoming[key] !== undefined && incoming[key] !== null && incoming[key] !== '') {
      merged[key] = incoming[key];
    }
  }

  const subMap = new Map();
  for (const sub of existing.subcategories || []) {
    if (sub && typeof sub === 'object' && sub.id) subMap.set(sub.id, sub);
  }
  for (const sub of incoming.subcategories || []) {
    if (sub && typeof sub === 'object' && sub.id) subMap.set(sub.id, sub);
  }
  merged.subcategories = [...subMap.values()];

  if (Array.isArray(existing.brands) || Array.isArray(incoming.brands)) {
    merged.brands = [...new Set([...(existing.brands || []), ...(incoming.brands || [])])];
  }

  categoryMap.set(incoming.id, merged);
}

const ukEssentialsRaw = readJsonIfExists(path.join(groupsDir, '_uk_essentials.json'));
const uk_essentials = Array.isArray(ukEssentialsRaw) ? ukEssentialsRaw : [];

const categoryMap = new Map();
let trades = [];
let brands = [];

if (existsSync(groupsDir)) {
  const groupFiles = readdirSync(groupsDir)
    .filter(
      (name) =>
        name.endsWith('.json') &&
        name !== '_uk_essentials.json' &&
        name !== '_raw_tree.json' &&
        (name.startsWith('batch') || name.startsWith('custom_'))
    )
    .sort();

  for (const fileName of groupFiles) {
    const data = readJsonIfExists(path.join(groupsDir, fileName));
    if (!data) continue;

    if (Array.isArray(data)) {
      for (const cat of data) upsertCategory(categoryMap, cat);
    } else if (typeof data === 'object') {
      if (data.category && typeof data.category === 'object') {
        upsertCategory(categoryMap, data.category);
      } else if (data.id && Array.isArray(data.subcategories)) {
        upsertCategory(categoryMap, data);
      }
      if (Array.isArray(data.trades)) trades.push(...data.trades);
      if (Array.isArray(data.brands)) brands.push(...data.brands);
    }
  }
}

const categories = [...categoryMap.values()];

const orderIndex = new Map(CANONICAL_ORDER.map((id, idx) => [id, idx]));
categories.sort((a, b) => {
  const ia = orderIndex.has(a.id) ? orderIndex.get(a.id) : Number.MAX_SAFE_INTEGER;
  const ib = orderIndex.has(b.id) ? orderIndex.get(b.id) : Number.MAX_SAFE_INTEGER;
  return ia - ib;
});

function applyOverlayMap(targetMap, entries) {
  if (!entries || typeof entries !== 'object' || Array.isArray(entries)) return;
  for (const [id, patch] of Object.entries(entries)) {
    const target = targetMap.get(id);
    if (!target || !patch || typeof patch !== 'object' || Array.isArray(patch)) continue;
    for (const [key, value] of Object.entries(patch)) {
      if (key !== 'id' && value !== undefined && value !== null) {
        target[key] = value;
      }
    }
  }
}

function applyImageMap(targetMap, entries) {
  if (!entries || typeof entries !== 'object' || Array.isArray(entries)) return;
  for (const [id, url] of Object.entries(entries)) {
    if (typeof url !== 'string' || !url.trim()) continue;
    const target = targetMap.get(id);
    if (target) target.image_url = url.trim();
  }
}

for (const cat of categories) {
  if (!cat.icon_hint) {
    cat.icon_hint = DEFAULT_ICON_HINTS[cat.id] || 'box';
  }
  if (Array.isArray(cat.subcategories)) {
    for (const sub of cat.subcategories) {
      if (sub && typeof sub === 'object') {
        sub.category = cat.id;
      }
    }
  } else {
    cat.subcategories = [];
  }
}

const catById = new Map(categories.map((cat) => [cat.id, cat]));
const subById = new Map();
for (const cat of categories) {
  for (const sub of cat.subcategories) {
    if (sub && typeof sub === 'object' && sub.id) {
      subById.set(sub.id, sub);
    }
  }
}

if (existsSync(groupsDir)) {
  const cardFiles = readdirSync(groupsDir)
    .filter((name) => /^_cards_.*\.json$/.test(name))
    .sort();

  for (const fileName of cardFiles) {
    const overlay = readJsonIfExists(path.join(groupsDir, fileName));
    if (!overlay || typeof overlay !== 'object' || Array.isArray(overlay)) continue;
    applyOverlayMap(catById, overlay.categories);
    applyOverlayMap(subById, overlay.subcategories);
  }
}

const imagesOverlay = readJsonIfExists(path.join(groupsDir, '_images.json'));
if (imagesOverlay && typeof imagesOverlay === 'object' && !Array.isArray(imagesOverlay)) {
  if (imagesOverlay.categories || imagesOverlay.subcategories) {
    applyImageMap(catById, imagesOverlay.categories);
    applyImageMap(subById, imagesOverlay.subcategories);
  } else {
    applyImageMap(subById, imagesOverlay);
  }
}

if (existsSync(groupsDir)) {
  const purchasingFiles = readdirSync(groupsDir)
    .filter((name) => /^_purchasing_.*\.json$/.test(name))
    .sort();

  for (const fileName of purchasingFiles) {
    const raw = readJsonIfExists(path.join(groupsDir, fileName));
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) continue;
    const entries =
      raw.subcategories && typeof raw.subcategories === 'object' && !Array.isArray(raw.subcategories)
        ? raw.subcategories
        : raw;

    for (const [subId, patch] of Object.entries(entries)) {
      const sub = subById.get(subId);
      if (!sub || !patch || typeof patch !== 'object' || Array.isArray(patch)) continue;

      if (typeof patch.sold_as === 'string' && patch.sold_as.trim() !== '') {
        sub.sold_as = patch.sold_as;
      }
      if (Array.isArray(patch.enquiry_checklist)) {
        sub.enquiry_checklist = patch.enquiry_checklist;
      }
      if (Array.isArray(patch.buyer_tips)) {
        sub.buyer_tips = patch.buyer_tips;
      }
      if (Array.isArray(patch.key_specs)) {
        sub.key_specs = patch.key_specs;
      }
      if (Array.isArray(patch.spec_examples) && Array.isArray(sub.key_specs)) {
        for (let i = 0; i < patch.spec_examples.length && i < sub.key_specs.length; i += 1) {
          const ex = patch.spec_examples[i];
          if (
            typeof ex === 'string' &&
            ex.trim() !== '' &&
            sub.key_specs[i] &&
            typeof sub.key_specs[i] === 'object'
          ) {
            sub.key_specs[i] = { ...sub.key_specs[i], example: ex };
          }
        }
      }
    }
  }
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const exactNameAliasMap = new Map();
for (const sub of subById.values()) {
  if (typeof sub.name === 'string' && sub.name.trim()) {
    const key = sub.name.trim().toLowerCase();
    if (!exactNameAliasMap.has(key)) exactNameAliasMap.set(key, sub.id);
  }
  if (Array.isArray(sub.aliases)) {
    for (const alias of sub.aliases) {
      if (typeof alias === 'string' && alias.trim()) {
        const key = alias.trim().toLowerCase();
        if (!exactNameAliasMap.has(key)) exactNameAliasMap.set(key, sub.id);
      }
    }
  }
}

const PAIRS_WITH_KEYWORDS = [
  ['angle grinder', 'pow-grd'],
  ['safety glasses', 'saf-eye'],
  ['safety goggles', 'saf-eye'],
  ['cutting discs', 'abr-cu2'],
  ['cutting disc', 'abr-cu2'],
  ['grinding discs', 'abr-gri'],
  ['grinding disc', 'abr-gri'],
  ['flap discs', 'abr-gri'],
  ['flap disc', 'abr-gri'],
  ['wire brushes', 'abr-wir'],
  ['wire brush', 'abr-wir'],
  ['impact sockets', 'pta-imw'],
  ['impact socket', 'pta-imw'],
  ['tape measures', 'han-ta3'],
  ['tape measure', 'han-ta3'],
  ['hand cleaners', 'sit-ha4'],
  ['hand cleaner', 'sit-ha4'],
  ['cutting oil', 'pta-oil'],
  ['hard hats', 'saf-hee'],
  ['hard hat', 'saf-hee'],
  ['mag drill', 'pos-mag'],
  ['kee klamp', 'kee-kee'],
  ['key clamp', 'kee-kee'],
  ['van vault', 'sit-sse'],
  ['screwdrivers', 'han-sc1'],
  ['screwdriver', 'han-sc1'],
  ['respirator', 'saf-rep'],
  ['ear defenders', 'saf-her'],
  ['earplugs', 'saf-her'],
  ['gauntlets', 'saf-glo'],
  ['batteries', 'pta-bch'],
  ['battery', 'pta-bch'],
  ['chargers', 'pta-bch'],
  ['charger', 'pta-bch'],
  ['studding', 'fix-stu'],
  ['spanners', 'han-spn'],
  ['spanner', 'han-spn'],
  ['sealants', 'coa-se3'],
  ['sealant', 'coa-se3'],
  ['washers', 'fix-was'],
  ['washer', 'fix-was'],
  ['anchors', 'fix-anc'],
  ['anchor', 'fix-anc'],
  ['sockets', 'han-sws'],
  ['socket', 'han-sws'],
  ['welding', 'wel-mig'],
  ['annular', 'pta-mca'],
  ['masonry', 'pta-drc'],
  ['hearing', 'saf-her'],
  ['gloves', 'saf-glo'],
  ['glove', 'saf-glo'],
  ['levels', 'han-lev'],
  ['level', 'han-lev'],
  ['clamps', 'han-vcc'],
  ['clamp', 'han-vcc'],
  ['primer', 'coa-coa'],
  ['broach', 'pta-mca'],
  ['masks', 'saf-rep'],
  ['mask', 'saf-rep'],
  ['bolts', 'fix-bol'],
  ['bolt', 'fix-bol'],
  ['resin', 'fix-res'],
  ['tubes', 'kee-tub'],
  ['tube', 'kee-tub'],
  ['paint', 'coa-coa'],
  ['wipes', 'sit-cl1'],
  ['spill', 'sit-spi'],
  ['nuts', 'fix-nut'],
  ['nut', 'fix-nut'],
  ['rags', 'sit-cl1'],
  ['sds+', 'pta-drc'],
  ['sds', 'pta-drc'],
  ['ear', 'saf-her'],
  ['ptfe', 'sit-pl4'],
  ['lanyards', 'han-acc'],
  ['lanyard', 'han-acc'],
  ['tether', 'han-acc'],
  ['padlock', 'han-pad'],
  ['fix-bolts', 'fix-bol'],
  ['han-b&p', 'han-bnp'],
  ['han-bp', 'han-bnp'],
  ['fix-st', 'fix-snt'],
];

const keywordMatchers = PAIRS_WITH_KEYWORDS
  .filter(([, targetId]) => subById.has(targetId))
  .sort((a, b) => b[0].length - a[0].length)
  .map(([kw, targetId]) => ({
    regex: new RegExp(`(?<![a-z0-9])${escapeRegex(kw)}(?![a-z0-9])`, 'i'),
    targetId,
  }));

let resolvedPairsCount = 0;
let upgradedFreeTextCount = 0;

for (const sub of subById.values()) {
  if (!Array.isArray(sub.pairs_with)) continue;
  const seen = new Set();
  const upgraded = [];

  for (const raw of sub.pairs_with) {
    if (typeof raw !== 'string' || !raw.trim()) continue;
    const entry = raw.trim();
    let targetId = null;

    if (subById.has(entry)) {
      targetId = entry;
    } else {
      const lower = entry.toLowerCase();
      if (exactNameAliasMap.has(lower)) {
        targetId = exactNameAliasMap.get(lower);
      } else {
        for (const matcher of keywordMatchers) {
          if (matcher.regex.test(lower)) {
            targetId = matcher.targetId;
            break;
          }
        }
      }
      if (targetId) upgradedFreeTextCount += 1;
    }

    if (targetId) {
      if (targetId !== sub.id && !seen.has(targetId)) {
        seen.add(targetId);
        upgraded.push(targetId);
        resolvedPairsCount += 1;
      }
    } else if (!seen.has(entry)) {
      seen.add(entry);
      upgraded.push(entry);
    }
  }

  sub.pairs_with = upgraded;
}

const journeysRaw = readJsonIfExists(path.join(groupsDir, '_journeys.json'));
const journeys = Array.isArray(journeysRaw)
  ? journeysRaw
      .filter((j) => j && typeof j === 'object' && j.id)
      .map((journey) => {
        const rawSteps = Array.isArray(journey.steps) ? journey.steps : [];
        const validSteps = [];
        for (const step of rawSteps) {
          if (!step || typeof step !== 'object' || !subById.has(step.item_id)) {
            console.warn(
              `[build_catalogue] Dropped invalid journey step in "${journey.id}": ${step?.item_id}`
            );
            continue;
          }
          validSteps.push(step);
        }
        return { ...journey, steps: validSteps };
      })
  : [];

const reversePairs = new Map();
for (const sub of subById.values()) {
  for (const targetId of sub.pairs_with || []) {
    if (!subById.has(targetId)) continue;
    if (!reversePairs.has(targetId)) reversePairs.set(targetId, []);
    reversePairs.get(targetId).push(sub.id);
  }
}

const journeyNeighbors = new Map();
for (const journey of journeys) {
  const steps = journey.steps || [];
  for (let i = 0; i < steps.length; i += 1) {
    const id = steps[i].item_id;
    if (!journeyNeighbors.has(id)) journeyNeighbors.set(id, []);
    const neighbors = journeyNeighbors.get(id);
    if (i > 0) neighbors.push(steps[i - 1].item_id);
    if (i + 1 < steps.length) neighbors.push(steps[i + 1].item_id);
  }
}

for (const sub of subById.values()) {
  const list = Array.isArray(sub.pairs_with) ? [...sub.pairs_with] : [];
  const seen = new Set(list);
  let resolvedCount = list.filter((id) => subById.has(id)).length;
  if (resolvedCount < 3) {
    const siblings = (catById.get(sub.category)?.subcategories || []).map((s) => s.id);
    const candidates = [
      ...(journeyNeighbors.get(sub.id) || []),
      ...(reversePairs.get(sub.id) || []),
      ...siblings,
    ];
    for (const candId of candidates) {
      if (resolvedCount >= 3) break;
      if (!candId || candId === sub.id || !subById.has(candId) || seen.has(candId)) continue;
      seen.add(candId);
      list.push(candId);
      resolvedCount += 1;
    }
  }
  sub.pairs_with = list;
}

const decoderRaw = readJsonIfExists(path.join(groupsDir, '_decoder.json'));
const decoderCandidates = Array.isArray(decoderRaw)
  ? decoderRaw
  : Array.isArray(decoderRaw?.rules)
    ? decoderRaw.rules
    : Array.isArray(decoderRaw?.decoder)
      ? decoderRaw.decoder
      : [];
const decoder = [];
for (const rule of decoderCandidates) {
  if (!rule || typeof rule !== 'object' || typeof rule.pattern !== 'string' || !rule.pattern) {
    console.warn(`[build_catalogue] Skipped invalid decoder rule (missing pattern)`);
    continue;
  }
  try {
    new RegExp(rule.pattern, 'i');
  } catch (err) {
    console.warn(
      `[build_catalogue] Skipped decoder rule with invalid regex "${rule.pattern}": ${err.message}`
    );
    continue;
  }
  const item_ids = Array.isArray(rule.item_ids)
    ? rule.item_ids.filter((id) => typeof id === 'string' && subById.has(id))
    : [];
  decoder.push({ ...rule, item_ids });
}

const presentCategoryIds = new Set(categories.map((c) => c.id));

trades = trades.map((trade) => ({
  ...trade,
  relevant_category_ids: Array.isArray(trade.relevant_category_ids)
    ? trade.relevant_category_ids.filter((id) => presentCategoryIds.has(id))
    : [],
}));

brands = brands.map((brand) => ({
  ...brand,
  category_ids: Array.isArray(brand.category_ids)
    ? brand.category_ids.filter((id) => presentCategoryIds.has(id))
    : [],
}));

const catalogue = {
  site: 'https://www.parkertools.co.uk/',
  fetched: '2026-12-01',
  company: COMPANY,
  categories,
  trades,
  brands,
  uk_essentials,
  journeys,
  decoder,
};

const header =
  '/* Auto-generated by scripts/build_catalogue.mjs from data/groups/*.json\n' +
  ' * Do not edit directly — update JSON files in data/groups/ and re-run build_catalogue.mjs. */\n';

writeFileSync(outPath, `${header}window.CATALOGUE = ${JSON.stringify(catalogue, null, 2)};\n`, 'utf8');

const allSubcategories = categories.flatMap((cat) =>
  Array.isArray(cat.subcategories) ? cat.subcategories : []
);
const subcategoryCount = allSubcategories.length;
const taglineCount = allSubcategories.filter(
  (sub) => typeof sub.tagline === 'string' && sub.tagline.trim() !== ''
).length;
const imageCount = allSubcategories.filter(
  (sub) => typeof sub.image_url === 'string' && sub.image_url.trim() !== ''
).length;
const purchasingCount = allSubcategories.filter(
  (sub) => Array.isArray(sub.enquiry_checklist) && sub.enquiry_checklist.length > 0
).length;
const specExampleCount = allSubcategories.reduce(
  (sum, sub) =>
    sum +
    (Array.isArray(sub.key_specs)
      ? sub.key_specs.filter((spec) => spec && typeof spec.example === 'string' && spec.example.trim() !== '').length
      : 0),
  0
);

console.log(
  `Built data/catalogue.js: ${categories.length} categories, ${subcategoryCount} subcategories (${taglineCount} with tagline, ${imageCount} with image_url, ${purchasingCount} purchasing checklists, ${specExampleCount} spec examples), ${trades.length} trades, ${brands.length} brands, ${uk_essentials.length} uk_essentials, ${journeys.length} journeys, ${decoder.length} decoder rules; resolved ${resolvedPairsCount} pairs_with links to real subcategory IDs (${upgradedFreeTextCount} upgraded from free text).`
);

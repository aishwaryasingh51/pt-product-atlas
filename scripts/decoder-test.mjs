// Decoder regression test: realistic enquiry / PO lines run against the
// decoder rules in data/catalogue.js (window.CATALOGUE.decoder).
// Each case lists text that MUST be recognised by some rule (`hit`) and
// text that must NOT be recognised (`miss`, false-positive guards).
// Run: node scripts/decoder-test.mjs   (exit 1 on any failure)
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';

const CASES = [
  // Fixings
  { line: 'M12 x 75 HT bolts 8.8 BZP x 200', hit: ['M12', '75', '8.8', 'BZP', 'HT'], miss: ['200'] },
  { line: 'M16x80 setscrew grade 10.9 self colour', hit: ['M16x80', '10.9', 'self colour'] },
  { line: '50 off M20 x 100 HDG bolts with nuts & washers', hit: ['M20', 'HDG'] },
  { line: 'M10 A4 stainless hex nuts box of 100', hit: ['M10', 'A4'] },
  { line: 'A2 M8 x 25 socket cap screws DIN 912', hit: ['A2', 'M8', 'DIN 912'] },
  { line: 'M24 x 90 EN 15048 assemblies, 8.8 HDG, with 3.1 certs', hit: ['M24', 'EN 15048', '8.8', 'HDG', '3.1'] },
  { line: 'HSFG M20 x 70 EN 14399 preload sets', hit: ['HSFG', 'EN 14399'] },
  { line: 'M12 studding 1m lengths BZP', hit: ['M12', 'studding', 'BZP'] },
  { line: 'Form A washers M16 BZP', hit: ['Form A', 'BZP'] },
  { line: 'M10 x 95 throughbolts', hit: ['M10', 'throughbolt'] },
  { line: '6.3 x 25 self drilling tek screws', hit: ['tek'] },
  { line: 'Lindapter Type AF girder clamp M16', hit: ['M16', 'Lindapter'] },
  { line: 'M8 nyloc nuts', hit: ['M8', 'nyloc'] },
  // Abrasives
  { line: '115mm x 1mm inox cutting discs x 50', hit: ['115mm', 'inox'] },
  { line: '230 x 3 x 22 metal cutting disc', hit: ['230'] },
  { line: '125mm zirconium flap disc P60', hit: ['125mm', 'P60', 'flap disc'] },
  { line: 'P120 aluminium oxide sanding sheets', hit: ['P120'] },
  { line: '115mm twist knot wire brush M14', hit: ['115mm', 'M14'] },
  // Power tools & accessories
  { line: 'Makita DGA504Z 18V body only grinder', hit: ['18V', 'body only'] },
  { line: '110V SDS Max breaker', hit: ['110V', 'SDS Max'] },
  { line: '240v drill', hit: ['240v'] },
  { line: '18V 5.0Ah LXT battery x 2', hit: ['18V', '5.0Ah', 'LXT'] },
  { line: 'SDS plus masonry bit 10 x 160', hit: ['SDS plus'] },
  { line: 'HSS cobalt drill bits 6.5mm', hit: ['HSS', 'cobalt'] },
  { line: '14mm x 50mm TCT mag drill cutter 3/4" weldon shank', hit: ['TCT', 'weldon'] },
  { line: 'bi-metal holesaw 51mm', hit: ['bi-metal', 'holesaw'] },
  { line: 'M10 x 1.5 HSS tap', hit: ['M10 x 1.5', 'HSS'] },
  { line: '1/2" drive impact socket 19mm', hit: ['1/2" drive'] },
  { line: '3.3kVA site transformer 110V', hit: ['3.3kVA', '110V'] },
  // Welding
  { line: '0.8mm SG2 MIG wire 15kg', hit: ['0.8mm', 'SG2', '15kg'] },
  { line: '3.2mm 6013 electrodes', hit: ['6013'] },
  { line: 'MB25 contact tips 1.0mm M6', hit: ['MB25'] },
  { line: '2.4mm red thoriated tungsten', hit: ['tungsten'] },
  // Pipework & handrail
  { line: '1" BSP malleable iron elbow', hit: ['BSP', 'malleable'] },
  { line: 'PN16 flange DN50', hit: ['PN16', 'DN50'] },
  { line: '3/4" BSPT 316 ball valve', hit: ['BSPT', '316'] },
  { line: 'Kee Klamp size 8 tee 10-8', hit: ['Kee Klamp', 'size 8'] },
  { line: '48.3mm galv tube 6.4m', hit: ['48.3mm'] },
  // Safety
  { line: 'S3 SRC safety boots size 9', hit: ['S3', 'SRC'] },
  { line: 'EN 388 4544 cut level gloves', hit: ['EN 388'] },
  { line: 'FFP3 masks box of 10', hit: ['FFP3'] },
  { line: 'EN ISO 20471 class 2 hi-vis vest', hit: ['EN ISO 20471', 'hi-vis'] },
  { line: 'red hi vis jackets size XL', hit: ['hi vis'] },
  { line: 'Please quote 20 boxes of M10 x 100 throughbolts', hit: ['M10 x 100', 'throughbolts'], miss: ['20', 'boxes'] },
  { line: 'SNR 33 ear defenders', hit: ['SNR'] },
];

const path = new URL('../data/catalogue.js', import.meta.url);
if (!existsSync(path)) { console.error('data/catalogue.js missing'); process.exit(1); }
const ctx = { window: {} };
vm.runInNewContext(readFileSync(path, 'utf8'), ctx);
const cat = ctx.window.CATALOGUE || {};
const rules = Array.isArray(cat.decoder) ? cat.decoder : [];
if (!rules.length) { console.log('No decoder rules yet (catalogue.decoder empty) — skipping.'); process.exit(0); }

const ids = new Set((cat.categories || []).flatMap(c => (c.subcategories || []).map(s => s.id)));
const compiled = [];
let problems = 0;
for (const r of rules) {
  try { compiled.push({ r, re: new RegExp(r.pattern, 'gi') }); }
  catch (e) { problems++; console.log(`BAD REGEX  ${r.label}: ${r.pattern} (${e.message})`); }
  for (const id of r.item_ids || []) if (!ids.has(id)) { problems++; console.log(`BAD ITEM   ${r.label}: ${id}`); }
}

// Mirror the app (assets/app.js decTerms): glossary terms also decode, whole-word.
const STOP = new Set(['x', 'and', 'of', 'the', 'for', 'a', 'an', 'to', 'with', 'pcs', 'no', 'qty', '-', '&']);
const gloss = new Set();
for (const c of cat.categories || []) for (const s of c.subcategories || []) for (const g of s.glossary_terms || []) {
  if (!g || !g.term || !g.meaning) continue;
  for (const t of [String(g.term).trim(), String(g.term).split(/\s*[(/]/)[0].trim()]) {
    if (t.length >= 2 && !STOP.has(t.toLowerCase())) gloss.add(t.toLowerCase().replace(/-/g, ' '));
  }
}
for (const c of cat.categories || []) for (const s of c.subcategories || []) {
  for (const n of [s.name, ...(s.aliases || [])].map(String)) {
    for (let t of n.split(/\s*(?:&|,|\/|\band\b)\s*/i)) {
      t = t.replace(/\(.*?\)/g, '').trim();
      if (/[^sui]s$/i.test(t)) t = t.slice(0, -1);
      if (t.length >= 3 && !STOP.has(t.toLowerCase()) && !/^accessor/i.test(t)) gloss.add(t.toLowerCase().replace(/-/g, ' '));
    }
  }
}
const wordCh = ch => !!ch && /[a-z0-9]/i.test(ch);

const spans = line => {
  const out = [];
  const low = line.toLowerCase().replace(/-/g, ' ');
  for (const k of gloss) {
    let p = -1;
    while ((p = low.indexOf(k, p + 1)) > -1) {
      let end = p + k.length;
      if (low.slice(end, end + 2) === 'es' && !wordCh(low[end + 2])) end += 2;
      else if (low[end] === 's' && !wordCh(low[end + 1])) end += 1;
      if (!wordCh(low[p - 1]) && !wordCh(low[end])) out.push({ start: p, end, text: line.slice(p, end), label: 'glossary' });
    }
  }
  for (const { r, re } of compiled) {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(line))) {
      if (!m[0]) { re.lastIndex++; continue; }
      out.push({ start: m.index, end: m.index + m[0].length, text: m[0], label: r.label });
    }
  }
  return out;
};
const covered = (ss, line, frag) => {
  const i = line.toLowerCase().indexOf(frag.toLowerCase());
  if (i < 0) return false;
  return ss.some(s => s.start <= i && s.end >= i + frag.length) ||
         ss.some(s => s.start >= i && s.end <= i + frag.length); // rule matched part of fragment
};

let fails = 0;
for (const c of CASES) {
  const ss = spans(c.line);
  const missed = (c.hit || []).filter(f => !covered(ss, c.line, f));
  const falsePos = (c.miss || []).filter(f => {
    const i = c.line.indexOf(f);
    return ss.some(s => s.start <= i && s.end >= i + f.length && s.text.trim() === f);
  });
  if (missed.length || falsePos.length) {
    fails++;
    console.log(`FAIL  "${c.line}"`);
    if (missed.length) console.log(`        not recognised: ${missed.join(', ')}`);
    if (falsePos.length) console.log(`        wrongly matched: ${falsePos.join(', ')}`);
  }
}
const total = CASES.reduce((n, c) => n + (c.hit || []).length, 0);
console.log(`\n${rules.length} rules, ${CASES.length} lines, ${fails} failing lines, ${problems} rule problems (${total} expected hits).`);
process.exit(fails || problems ? 1 : 0);

/* ParkerTools Product Atlas. Plain JS, no dependencies, works from file://. */
(function () {
  'use strict';
  var KEY = 'ptatlas.v1';
  var RAW = window.CATALOGUE || {};
  // Sections switched off (not needed for purchasing).
  // Data stays in data/groups; set a flag to true to bring a section back.
  var SHOW = {uk_essentials: false, journeys: false, trades: false};
  Object.keys(SHOW).forEach(function (k) { if (!SHOW[k]) RAW[k] = []; });
  var HIDDEN_ROUTES = {uk: !SHOW.uk_essentials, journeys: !SHOW.journeys, journey: !SHOW.journeys, trades: !SHOW.trades, trade: !SHOW.trades};
  var app = document.getElementById('app');
  var qBox = document.getElementById('q');
  // Shorter search hint on phones so it isn't cut off.
  (function () { var full = qBox.getAttribute('placeholder'), mq = window.matchMedia ? window.matchMedia('(max-width: 520px)') : null; function set() { qBox.setAttribute('placeholder', mq && mq.matches ? 'Search…' : full); } set(); if (mq && mq.addEventListener) mq.addEventListener('change', set); })();
  var resBox = document.getElementById('results');

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function arr(x) { return Array.isArray(x) ? x : []; }
  function str(x) { return typeof x === 'string' ? x : ''; }
  function has(x) { return arr(x).length > 0; }
  function enc(s) { return encodeURIComponent(s); }
  function url(u) { return /^https?:\/\//i.test(str(u)) ? u : ''; }
  var ICONS = {bolt:'🔩',screw:'🔩',anchor:'⚓',wall:'🧱',disc:'💿',drill:'🔨',saw:'🪚',hammer:'🔨',spanner:'🔧',wrench:'🔧',tool:'🛠️',steel:'🏗️',weld:'🔥',safety:'🦺',glove:'🧤',paint:'🎨',chem:'🧪',glue:'🧪',measure:'📏',ladder:'🪜',cable:'🔌',power:'⚡',light:'💡',pipe:'🚰',cut:'✂️',file:'🗂️',box:'📦',clamp:'🗜️',lift:'⛓️',chain:'⛓️'};
  function icon(hint) {
    var h = str(hint).toLowerCase(); if (!h) return '🔧';
    if (/^[^\w]/.test(h)) return esc(hint); // already an emoji
    for (var k in ICONS) { if (h.indexOf(k) > -1) return ICONS[k]; }
    return '🔧';
  }

  /* ---------- storage (always guarded) ---------- */
  var mem = {learned: {}, notes: {}, added: []};
  function load() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (d && typeof d === 'object') { mem.learned = d.learned || {}; mem.notes = d.notes || {}; mem.added = arr(d.added); }
    } catch (e) {}
  }
  var storageOk = true;
  function save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); storageOk = true; } catch (e) { storageOk = false; } }
  load();

  /* ---------- model: catalogue merged with the user's additions ---------- */
  var M;
  function build() {
    var cats = arr(RAW.categories).filter(function (c) { return c && c.id && c.name; }).map(function (c) {
      var copy = {}; for (var k in c) copy[k] = c[k];
      copy.subcategories = arr(c.subcategories).filter(function (s) { return s && s.id && s.name; }).map(function (s) { var x = {}; for (var k in s) x[k] = s[k]; x.category = c.id; return x; });
      return copy;
    });
    var byCat = {}; cats.forEach(function (c) { byCat[c.id] = c; });
    arr(mem.added).forEach(function (a) {
      if (!a || !a.id || !a.name) return;
      var c = byCat[a.category]; if (!c) { c = cats[0]; } if (!c) return;
      var s = {id: a.id, category: c.id, name: a.name, what_it_is: a.what_it_is, used_for: a.used_for, types: a.types, buyer_tips: a.notes ? [a.notes] : [], _mine: true};
      c.subcategories.push(s);
    });
    var subs = {}, all = [];
    cats.forEach(function (c) { c.subcategories.forEach(function (s) { subs[s.id] = s; all.push(s); }); });
    M = {cats: cats, byCat: byCat, subs: subs, all: all}; decCache = null;
    buildIndex();
  }

  /* ---------- search ---------- */
  var IDX = [];
  function buildIndex() {
    IDX = [];
    function add(group, title, sub, href, text, w) { IDX.push({g: group, t: title, s: sub, h: href, x: String(text).toLowerCase(), w: w}); }
    M.cats.forEach(function (c) { add('Categories', c.name, str(c.summary).slice(0, 80), '#/cat/' + enc(c.id), [c.name, c.code, c.summary].join(' '), 3); });
    M.all.forEach(function (s) {
      var href = '#/item/' + enc(s.id), cn = (M.byCat[s.category] || {}).name || '';
      add('Products', s.name, cn, href, [s.name, arr(s.aliases).join(' ')].join(' '), 4);
      if (str(s.what_it_is)) add('Descriptions', s.name, str(s.what_it_is).slice(0, 90), href, s.what_it_is + ' ' + str(s.used_for), 1);
      arr(s.types).forEach(function (t) { if (t && t.name) add('Types', t.name, 'in ' + s.name, href, t.name + ' ' + str(t.note), 2); });
      arr(s.key_specs).forEach(function (k) { if (k && k.spec) add('Specs', k.spec, 'in ' + s.name, href, k.spec + ' ' + str(k.example) + ' ' + str(k.explain), 2); });
      arr(s.enquiry_checklist).forEach(function (q) { if (q && str(q.ask)) add('Before you order', str(q.ask).slice(0, 70), 'in ' + s.name, href, str(q.ask) + ' ' + str(q.why), 2); });
      if (str(s.sold_as)) add('Before you order', 'Sold as: ' + str(s.sold_as).slice(0, 60), 'in ' + s.name, href, 'sold as ' + str(s.sold_as), 1);
      arr(s.buyer_tips).forEach(function (t) { if (str(t)) add('Buyer tips', str(t).slice(0, 70), 'in ' + s.name, href, t, 1); });
      arr(s.glossary_terms).forEach(function (g) { if (g && g.term) add('Glossary', g.term, str(g.meaning).slice(0, 80), href, g.term + ' ' + str(g.meaning), 2); });
    });
    arr(RAW.decoder).forEach(function (d) { if (d && str(d.label)) add('Decoder', d.label, str(d.meaning).slice(0, 80), '#/decode', d.label + ' ' + str(d.meaning), 2); });
    arr(RAW.brands).forEach(function (b) { if (b && b.name) add('Brands', b.name, str(b.known_for).slice(0, 80), '#/brands', b.name + ' ' + str(b.known_for), 3); });
    arr(RAW.trades).forEach(function (t) { if (t && t.name) add('Trades', t.name, str(t.plain_note).slice(0, 80), '#/trades', t.name + ' ' + str(t.plain_note), 2); });
    arr(RAW.uk_essentials).forEach(function (u) {
      if (!u || !u.title) return;
      add('UK Essentials', u.title, str(u.summary).slice(0, 80), '#/uk/' + encodeURIComponent(str(u.id)), u.title + ' ' + str(u.summary), 2);
      arr(u.items).forEach(function (i) { if (i && i.label) add('UK Essentials', i.label, 'in ' + u.title, '#/uk/' + encodeURIComponent(str(u.id)), [i.label, i.detail, i.trap].map(str).join(' '), 2); });
    });
  }
  function subseq(q, t) { var i = 0; for (var j = 0; j < t.length && i < q.length; j++) if (t[j] === q[i]) i++; return i === q.length; }
  function search(q) {
    q = q.toLowerCase().trim(); if (!q) return [];
    var toks = q.split(/\s+/), out = [];
    IDX.forEach(function (e) {
      var score = 0, ok = true;
      for (var i = 0; i < toks.length; i++) {
        var t = toks[i], p = e.x.indexOf(t);
        if (p > -1) { score += (p === 0 || e.x[p - 1] === ' ' ? 3 : 1) * e.w; if (e.t.toLowerCase().indexOf(t) > -1) score += 4; }
        else if (t.length >= 4 && subseq(t, e.t.toLowerCase())) score += 1;
        else { ok = false; break; }
      }
      if (ok) out.push({e: e, s: score});
    });
    out.sort(function (a, b) { return b.s - a.s; });
    return out.map(function (o) { return o.e; });
  }
  var selIdx = -1;
  function renderResults() {
    var v = qBox.value, r = search(v);
    if (!v.trim()) { resBox.hidden = true; return; }
    var order = ['Categories', 'Products', 'Types', 'Specs', 'Before you order', 'Decoder', 'Brands', 'Glossary', 'Buyer tips', 'Trades', 'UK Essentials', 'Descriptions'], groups = {}, seen = {};
    r.forEach(function (e) { var k = e.g + e.t + e.h; if (seen[k]) return; seen[k] = 1; (groups[e.g] = groups[e.g] || []).push(e); });
    var html = '';
    order.forEach(function (g) {
      if (!groups[g]) return;
      html += '<h4>' + esc(g) + '</h4>';
      groups[g].slice(0, 5).forEach(function (e) { html += '<a href="' + esc(e.h) + '"><b>' + esc(e.t) + '</b><small>' + esc(e.s) + '</small></a>'; });
    });
    resBox.innerHTML = html || '<p class="empty" style="padding:8px">No matches. Try a shorter word.</p>';
    resBox.hidden = false; selIdx = -1;
  }
  qBox.addEventListener('input', renderResults);
  qBox.addEventListener('focus', renderResults);
  qBox.addEventListener('keydown', function (e) {
    var links = resBox.querySelectorAll('a');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); if (!links.length) return;
      selIdx = (selIdx + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
      links.forEach(function (a, i) { a.classList.toggle('sel', i === selIdx); });
      links[selIdx].scrollIntoView({block: 'nearest'});
    } else if (e.key === 'Enter') {
      var a = links[selIdx >= 0 ? selIdx : 0]; if (a) { location.hash = a.getAttribute('href'); closeSearch(); }
    } else if (e.key === 'Escape') { closeSearch(); qBox.blur(); }
  });
  function closeSearch() { resBox.hidden = true; qBox.value = ''; }
  resBox.addEventListener('click', function () { setTimeout(closeSearch, 0); });
  document.addEventListener('click', function (e) { if (!e.target.closest('.search-wrap')) resBox.hidden = true; });
  document.addEventListener('keydown', function (e) {
    var t = e.target.tagName;
    if (e.key === '/' && t !== 'INPUT' && t !== 'TEXTAREA' && t !== 'SELECT') { e.preventDefault(); qBox.focus(); qBox.select(); }
  });

  /* ---------- progress ---------- */
  function learnedCount(c) { return c.subcategories.filter(function (s) { return mem.learned[s.id]; }).length; }

  /* ---------- views ---------- */
  function section(title, body) { return body ? '<h2>' + esc(title) + '</h2>' + body : ''; }
  function para(s) { return str(s) ? '<p>' + esc(s) + '</p>' : ''; }
  function crumbs(parts) { return '<div class="crumbs">' + parts.join(' / ') + '</div>'; }
  function notFound() { return '<h1>Not found</h1><p class="empty">That page does not exist (the catalogue may have changed). <a href="#/">Back to home</a>.</p>'; }

  /* ---------- shared look-and-feel helpers ---------- */
  function firstSentence(s, max) {
    s = str(s).trim(); var m = s.match(/^.*?[.!?](\s|$)/), f = m ? m[0].trim() : s; max = max || 120;
    return f.length > max ? f.slice(0, max - 1).replace(/\s+\S*$/, '') + '…' : f;
  }
  function clip(s, max) { s = str(s).trim(); return s.length > max ? s.slice(0, max - 1).replace(/\s+\S*$/, '') + '…' : s; }
  /* emoji always rendered; a remote image (if any) sits on top and removes itself on error */
  function media(img, emoji, cls) {
    return '<span class="media ' + (cls || '') + '" aria-hidden="true"><span class="emo">' + emoji + '</span>' + (url(img) ? '<img class="pimg" src="' + esc(img) + '" alt="" loading="lazy" referrerpolicy="no-referrer">' : '') + '</span>';
  }
  function exTile(head, body, cls, open) {
    return '<div class="card extile ' + (cls || '') + (open ? ' open' : '') + '"><button type="button" class="exhead" data-tog="ex" aria-expanded="' + (open ? 'true' : 'false') + '">' + head + '</button><div class="expanel"' + (open ? '' : ' hidden') + '>' + body + '</div></div>';
  }
  var TRADE_EMO = [['agri', '🚜'], ['construct', '🏗️'], ['build', '🏗️'], ['weld', '🔥'], ['fabric', '🔥'], ['engineer', '⚙️'], ['plumb', '🚰'], ['electric', '⚡'], ['carpent', '🪚'], ['joiner', '🪚'], ['roof', '🏠'], ['paint', '🎨'], ['decorat', '🎨'], ['motor', '🚗'], ['auto', '🚗'], ['garden', '🌳'], ['landscap', '🌳'], ['mining', '⛏️'], ['marine', '⚓'], ['food', '🍽️'], ['safety', '🦺'], ['rail', '🚆'], ['steel', '🏗️'], ['scaffold', '🪜'], ['glaz', '🪟'], ['fenc', '🧱'], ['maint', '🔧'], ['manufact', '🏭'], ['industr', '🏭'], ['sign', '🪧'], ['energy', '⚡'], ['transport', '🚚']];
  function tradeEmoji(name, i) { var n = str(name).toLowerCase(); for (var k = 0; k < TRADE_EMO.length; k++) if (n.indexOf(TRADE_EMO[k][0]) > -1) return TRADE_EMO[k][1]; return ['🛠️', '🔧', '🧰', '🔩'][i % 4]; }
  /* ---------- links between everything: brands, trades, journeys, related, where next ---------- */
  function slug(s) { return String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }
  function lc(s) { return str(s).trim().toLowerCase(); }
  function brandList() { return arr(RAW.brands).filter(function (x) { return x && x.name; }); }
  function findBrand(key) {
    var k = lc(key), sk = slug(key), b = brandList().filter(function (x) { return slug(x.name) === sk || lc(x.name) === k; })[0];
    if (b) return b;
    var nm = ''; M.all.forEach(function (s) { arr(s.brands).forEach(function (n) { if (!nm && slug(n) === sk) nm = str(n); }); });
    return nm ? {name: nm, _stub: true} : null;
  }
  // Products may name a brand more briefly than the brand list ("Fischer" vs
  // "Fischer Fixings"): map a name to the brand-list entry when one clearly matches.
  var canonCache = {};
  function canonBrand(n) {
    var k = lc(n); if (!k) return ''; if (canonCache[k] != null) return canonCache[k];
    var bl = brandList(), hit = bl.filter(function (b) { return lc(b.name) === k; })[0] ||
      bl.filter(function (b) { var x = lc(b.name); return x.indexOf(k + ' ') === 0 || k.indexOf(x + ' ') === 0; })[0];
    return (canonCache[k] = hit ? lc(hit.name) : k);
  }
  function brandHref(name) { return '#/brand/' + enc(slug(name)); }
  function brandChip(name) { return '<a class="chip" href="' + brandHref(name) + '">' + esc(name) + '</a>'; }
  function brandProducts(name) { var k = canonBrand(name); return M.all.filter(function (s) { return arr(s.brands).some(function (b) { return canonBrand(b) === k; }); }); }
  function tradeList() { return arr(RAW.trades).filter(function (x) { return x && x.name; }); }
  function tradeKey(t) { return slug(t.code || t.name); }
  function tradeHref(t) { return '#/trade/' + enc(tradeKey(t)); }
  function findTrade(key) { var sk = slug(key); return tradeList().filter(function (t) { return tradeKey(t) === sk || slug(t.name) === sk; })[0] || null; }
  function tradeChip(t) { return '<a class="chip" href="' + tradeHref(t) + '">' + esc(t.name) + '</a>'; }
  function journeyList() { return arr(RAW.journeys).filter(function (j) { return j && j.id && j.title; }); }
  function itemTile(s) {
    var c = M.byCat[s.category] || {};
    return '<a class="card tile" href="#/item/' + enc(s.id) + '">' + media(s.image_url, icon(s.icon_hint || c.icon_hint), 'md') + '<h3>' + esc(s.name) + (s._mine ? '<span class="badge">My addition</span>' : '') + '</h3><p>' + esc(str(s.tagline) || firstSentence(s.what_it_is, 80)) + '</p>' + (mem.learned[s.id] ? '<span class="lbadge" title="Learned">&#10003; Learned</span>' : '') + '</a>';
  }
  function catTile(c) {
    var n = c.subcategories.length;
    return '<a class="card tile" href="#/cat/' + enc(c.id) + '"><div class="ico">' + icon(c.icon_hint) + '</div><h3>' + esc(c.name) + '</h3><p>' + esc(str(c.tagline) || firstSentence(c.summary, 80)) + '</p><div class="meta">' + n + ' product type' + (n === 1 ? '' : 's') + '</div></a>';
  }
  function resolveItem(p) {
    if (M.subs[p]) return M.subs[p];
    var k = lc(p); return M.all.filter(function (s) { return lc(s.name) === k || arr(s.aliases).some(function (a) { return lc(a) === k; }); })[0] || null;
  }
  function relatedBlock(s) {
    var seen = {}, pw = [], sib = [];
    seen[s.id] = 1;
    arr(s.pairs_with).forEach(function (p) { var r = resolveItem(p); if (r && !seen[r.id]) { seen[r.id] = 1; pw.push(r); } });
    var c = M.byCat[s.category], i = c ? c.subcategories.indexOf(s) : -1;
    if (c) for (var d = 1; d < c.subcategories.length && sib.length < 4; d++) { var x = c.subcategories[(i + d) % c.subcategories.length]; if (x && !seen[x.id]) { seen[x.id] = 1; sib.push(x); } }
    var h = '';
    if (pw.length) h += '<h2>Often bought with</h2><div class="grid tiles">' + pw.slice(0, 6).map(itemTile).join('') + '</div>';
    if (sib.length) h += '<h2>More in ' + esc((c || {}).name) + '</h2><div class="grid tiles">' + sib.map(itemTile).join('') + '</div>';
    return h;
  }
  /* turn glossary terms inside plain text into tap-for-meaning buttons (escape-safe: split first, escape each piece) */
  function glossify(text, terms, used) {
    text = str(text); if (!text) return '';
    var map = {}, keys = [];
    terms.forEach(function (g) {
      var m = str(g.meaning); if (!m) return;
      [str(g.term).trim(), str(g.term).split(/\s*[(\/]/)[0].trim()].forEach(function (t) { if (t.length >= 2 && !map[t.toLowerCase()]) { map[t.toLowerCase()] = m; keys.push(t); } });
    });
    if (!keys.length) return esc(text);
    keys.sort(function (a, b) { return b.length - a.length; });
    var re = new RegExp(keys.map(function (t) {
      var e = t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); return (/^\w/.test(t) ? '\\b' : '') + e + (/\w$/.test(t) ? '\\b' : '');
    }).join('|'), 'gi');
    var out = '', last = 0, m;
    while ((m = re.exec(text))) {
      var k = m[0].toLowerCase();
      if (used[k] || !map[k]) continue;
      used[k] = 1;
      out += esc(text.slice(last, m.index)) + '<button type="button" class="jt" data-tog="jt" aria-expanded="false" data-m="' + esc(map[k]) + '">' + esc(m[0]) + '</button>';
      last = m.index + m[0].length;
    }
    return out + esc(text.slice(last));
  }

  /* brand + trade pages */
  function vBrand(key) {
    var b = findBrand(key); if (!b) return notFound();
    var prods = brandProducts(b.name), cids = arr(b.category_ids).filter(function (i) { return M.byCat[i]; });
    prods.forEach(function (s) { if (cids.indexOf(s.category) < 0) cids.push(s.category); });
    if (!prods.length) cids.forEach(function (i) { prods = prods.concat(M.byCat[i].subcategories); });
    var h = crumbs(['<a href="#/">Home</a>', '<a href="#/brands">Brands</a>', esc(b.name)]);
    h += '<div class="pagehead"><span class="av big" aria-hidden="true">' + esc(str(b.name).trim().charAt(0).toUpperCase()) + '</span><div><h1>' + esc(b.name) + '</h1>' + '</div></div>';
    if (str(b.known_for)) h += '<p class="lead">' + esc(b.known_for) + '</p>';
    if (url(b.url)) h += '<p class="meta"><a href="' + esc(b.url) + '" target="_blank" rel="noopener">See ' + esc(b.name) + ' on parkertools.co.uk ↗</a></p>';
    if (cids.length) h += '<h2>Ranges</h2><div class="chips">' + catLinks(cids) + '</div>';
    h += '<h2>Products' + (prods.length ? ' (' + prods.length + ')' : '') + '</h2>' + (prods.length ? '<div class="grid tiles">' + prods.map(itemTile).join('') + '</div>' : '<p class="empty">No product types list this brand yet.</p>');
    return h;
  }
  function vTrade(key) {
    var t = findTrade(key); if (!t) return notFound();
    var cids = arr(t.relevant_category_ids).filter(function (i) { return M.byCat[i]; }), sample = [];
    for (var r = 0; r < 2; r++) cids.forEach(function (i) { var s = M.byCat[i].subcategories[r]; if (s && sample.length < 8) sample.push(s); });
    var h = crumbs(['<a href="#/">Home</a>', '<a href="#/trades">Trades</a>', esc(t.name)]);
    h += '<div class="pagehead"><span class="av big emoji" aria-hidden="true">' + tradeEmoji(t.name, 0) + '</span><div><h1>' + esc(t.name) + '</h1></div></div>';
    h += para(t.plain_note).replace('<p>', '<p class="lead">');
    if (url(t.url)) h += '<p class="meta"><a href="' + esc(t.url) + '" target="_blank" rel="noopener">On parkertools.co.uk ↗</a></p>';
    if (cids.length) h += '<h2>What they buy</h2><div class="grid tiles">' + cids.map(function (i) { return catTile(M.byCat[i]); }).join('') + '</div>';
    if (sample.length) h += '<h2>Examples to learn</h2><div class="grid tiles">' + sample.map(itemTile).join('') + '</div>';
    return h;
  }

  /* journeys */
  function vJourneys() {
    var j = journeyList(), h = crumbs(['<a href="#/">Home</a>', 'What a job needs']) + '<h1>What a job needs</h1><p class="lead">What else a customer typically needs for a job. Pick one and tap Next.</p>';
    if (!j.length) return h + '<p class="empty">No journeys added yet.</p>';
    return h + '<div class="grid rowgrid">' + j.map(function (x) {
      var n = arr(x.steps).length;
      return '<a class="card jcard" href="#/journey/' + enc(x.id) + '"><span class="av emoji" aria-hidden="true">' + esc(str(x.emoji) || '🧭') + '</span><span class="extxt"><b>' + esc(x.title) + '</b><span class="gone">' + esc(firstSentence(x.summary, 90)) + '</span><span class="meta">' + n + ' step' + (n === 1 ? '' : 's') + '</span></span></a>';
    }).join('') + '</div>';
  }
  function vJourney(id, stepN) {
    var j = journeyList().filter(function (x) { return x.id === id; })[0]; if (!j) return notFound();
    var steps = arr(j.steps).filter(function (s) { return s && M.subs[s.item_id]; }), N = steps.length;
    var h = crumbs(['<a href="#/">Home</a>', '<a href="#/journeys">Journeys</a>', esc(j.title)]);
    h += '<div class="pagehead"><span class="bigico" aria-hidden="true">' + esc(str(j.emoji) || '🧭') + '</span><div><h1>' + esc(j.title) + '</h1>' + (str(j.summary) ? '<p class="tagline">' + esc(j.summary) + '</p>' : '') + '</div></div>';
    if (!N) return h + '<p class="empty">This journey has no steps yet.</p>';
    var n = Math.min(Math.max(parseInt(stepN, 10) || 1, 1), N), st = steps[n - 1], s = M.subs[st.item_id], c = M.byCat[s.category] || {};
    var base = '#/journey/' + enc(id) + '/';
    h += '<div class="stepper" role="progressbar" aria-valuemin="1" aria-valuemax="' + N + '" aria-valuenow="' + n + '" aria-label="Step ' + n + ' of ' + N + '">' + steps.map(function (x, i) { return '<a class="dot' + (i + 1 === n ? ' now' : i + 1 < n ? ' done' : '') + '" href="' + base + (i + 1) + '" aria-label="Go to step ' + (i + 1) + '"></a>'; }).join('') + '</div><p class="meta">Step ' + n + ' of ' + N + '</p>';
    if (str(st.why)) h += '<div class="think"><b>Why this matters:</b> ' + esc(st.why) + '</div>';
    var kp = arr(s.key_points).filter(function (k) { return k && str(k.text); });
    h += '<div class="card itemhero">' + media(s.image_url, icon(s.icon_hint || c.icon_hint), 'lg') + '<div class="herobody"><h2 style="margin-top:0">' + esc(s.name) + '</h2><p class="tagline">' + esc(str(s.tagline) || firstSentence(s.what_it_is, 160)) + '</p>' + (str(s.analogy) ? '<div class="think"><b>💡 Think of it as…</b> ' + esc(s.analogy) + '</div>' : '') + (kp.length ? '<ul class="kp">' + kp.slice(0, 3).map(function (k) { return '<li class="' + (k.warn ? 'w' : '') + '"><span class="kpi" aria-hidden="true">' + (k.warn ? '⚠' : '✓') + '</span><span>' + esc(k.text) + '</span></li>'; }).join('') + '</ul>' : '') + '<p><a class="btn" href="#/item/' + enc(s.id) + '">Open full page</a></p></div></div>';
    h += '<div class="bar-actions jnav">' + (n > 1 ? '<a class="btn" href="' + base + (n - 1) + '">← Previous</a>' : '<span></span>') + (n < N ? '<a class="btn primary" href="' + base + (n + 1) + '">Next →</a>' : '<a class="btn primary" href="#/journeys">Finish ✓</a>') + '</div>';
    return h;
  }

  /* "Where next?" row: three linked suggestion cards on every page */
  function nc(href, emoji, kicker, title) { return {h: href, e: emoji, k: kicker, t: title}; }
  function nextCands(r, id) {
    var out = [], j = journeyList();
    function add(x) { if (x) out.push(x); }
    function jFor(itemId) { var f = j.filter(function (x) { return arr(x.steps).some(function (s) { return s && s.item_id === itemId; }); })[0]; return f ? nc('#/journey/' + enc(f.id), esc(str(f.emoji) || '🧭'), 'What a job needs', f.title) : null; }
    function oneBrand(names) { var n = arr(names).filter(function (x) { return findBrand(x); })[0]; return n ? nc(brandHref(n), '🏷️', 'Meet a brand', n) : null; }
    function oneTrade(cid) { var t = tradeList().filter(function (x) { return arr(x.relevant_category_ids).indexOf(cid) > -1; })[0]; return t ? nc(tradeHref(t), tradeEmoji(t.name, 0), 'Who buys it', t.name) : null; }
    if (r === 'item' && M.subs[id]) {
      var s = M.subs[id], c = M.byCat[s.category], i = c ? c.subcategories.indexOf(s) : -1;
      if (c && c.subcategories.length > 1) { var nx = c.subcategories[(i + 1) % c.subcategories.length]; add(nc('#/item/' + enc(nx.id), '➡️', 'Next in ' + c.name, nx.name)); }
      add(oneBrand(s.brands)); add(jFor(s.id)); add(oneTrade(s.category));
    } else if (r === 'cat' && M.byCat[id]) {
      var cc = M.byCat[id], ci = M.cats.indexOf(cc), oc = M.cats[(ci + 1) % M.cats.length];
      if (oc && oc !== cc) add(nc('#/cat/' + enc(oc.id), icon(oc.icon_hint), 'Next range', oc.name));
      add(oneBrand(cc.brands)); add(oneTrade(cc.id)); if (cc.subcategories.length) add(jFor(cc.subcategories[0].id));
    } else if (r === 'brand') {
      var b = findBrand(id); if (b) {
        var cid = arr(b.category_ids)[0] || (brandProducts(b.name)[0] || {}).category;
        if (cid && M.byCat[cid]) { add(nc('#/cat/' + enc(cid), icon(M.byCat[cid].icon_hint), 'Browse the range', M.byCat[cid].name)); add(oneTrade(cid)); }
        var ob = brandList().filter(function (x) { return x.name !== b.name && cid && arr(x.category_ids).indexOf(cid) > -1; })[0]; if (ob) add(nc(brandHref(ob.name), '🏷️', 'Another brand', ob.name));
      }
    } else if (r === 'trade') {
      var t = findTrade(id); if (t) {
        var cid2 = arr(t.relevant_category_ids).filter(function (x) { return M.byCat[x]; })[0];
        if (cid2) { add(nc('#/cat/' + enc(cid2), icon(M.byCat[cid2].icon_hint), 'Start with', M.byCat[cid2].name)); add(oneBrand(M.byCat[cid2].brands)); }
        var ot = tradeList().filter(function (x) { return x !== t; }); if (ot.length) { var o = pick(ot); add(nc(tradeHref(o), tradeEmoji(o.name, 1), 'Another trade', o.name)); }
      }
    } else if (r === 'journey' || r === 'journeys') {
      j.filter(function (x) { return x.id !== id; }).slice(0, 2).forEach(function (x) { add(nc('#/journey/' + enc(x.id), esc(str(x.emoji) || '🧭'), 'Another journey', x.title)); });
    }
    var generic = [nc('#/decode', '🔎', 'Got an enquiry?', 'Decode a line'), nc('#/glossary', '📖', 'Decode the jargon', 'Glossary'), nc('#/brands', '🏷️', 'Explore', 'Brands')];
    if (SHOW.trades) generic.push(nc('#/trades', '👷', 'Explore', 'Trades'));
    if (SHOW.uk_essentials) generic.push(nc('#/uk', '🇬🇧', 'UK rules', 'UK Essentials'));
    if (j.length) generic.unshift(nc('#/journey/' + enc(j[0].id), esc(str(j[0].emoji) || '🧭'), 'What a job needs', j[0].title));
    var seen = {}, res = [];
    out.concat(generic).forEach(function (x) { if (res.length < 3 && !seen[x.h] && x.h !== '#/' + r + (id ? '/' + enc(id) : '')) { seen[x.h] = 1; res.push(x); } });
    return res;
  }
  function whereNext(r, id) {
    var c = nextCands(r, id); if (!c.length) return '';
    return '<h2>Where next?</h2><div class="nextrow">' + c.map(function (x) { return '<a class="card nextcard" href="' + esc(x.h) + '"><span class="nxe" aria-hidden="true">' + x.e + '</span><span class="extxt"><span class="meta">' + esc(x.k) + '</span><b>' + esc(x.t) + '</b></span><span aria-hidden="true">→</span></a>'; }).join('') + '</div>';
  }

  var DECODE_EX = ['M12 x 75 HT bolts 8.8 BZP x 200', 'A2 M8 hex nuts x 500', 'SDS plus 10 x 160 drill bit, 18V 5Ah battery'];
  function exampleLinks() { return '<div class="chips exlinks">' + DECODE_EX.map(function (x) { return '<a class="chip mono" href="#/decode?q=' + enc(x) + '">' + esc(x) + '</a>'; }).join('') + '</div>'; }
  function vHome() {
    var co = RAW.company || {}, nSubs = M.all.length, nBr = arr(RAW.brands).length, learned = Object.keys(mem.learned).filter(function (k) { return M.subs[k]; }).length;
    var tag = str(co.tagline) || firstSentence(co.summary, 140);
    // Category map is the primary purpose of the site: it comes first.
    var stats = [];
    if (M.cats.length) stats.push([M.cats.length, 'ranges']);
    if (nSubs) stats.push([nSubs, 'product types']);
    if (nBr) stats.push([nBr, 'brands']);
    if (nSubs && learned) stats.push([learned, 'learned']);
    var h = '<div class="homehead"><div><h1>Product ranges</h1><p>Pick a range to see its products and what their specs mean.</p></div>' +
      (stats.length ? '<div class="statrow">' + stats.map(function (s) { return '<span><b>' + esc(s[0]) + '</b>' + esc(s[1]) + '</span>'; }).join('') + '</div>' : '') + '</div>';
    if (!M.cats.length) return h + '<p class="empty">No categories found in the data.</p>';
    h += '<div class="grid catmap">' + M.cats.map(function (c) {
      var n = c.subcategories.length, t = str(c.tagline) || firstSentence(c.summary, 90);
      return '<a class="card" href="#/cat/' + enc(c.id) + '"><div class="ico">' + icon(c.icon_hint) + '</div><h3>' + esc(c.name) + '</h3><p>' + esc(t) + '</p><div class="meta">' + n + ' product type' + (n === 1 ? '' : 's') + (c.product_count ? ' &middot; ~' + esc(c.product_count) + ' products' : '') + '</div></a>';
    }).join('') + '</div>';
    h += '<form class="card decbox sect" id="hdec"><h3>Decode an enquiry or PO line</h3><p class="meta" style="margin:0 0 8px">Paste what the customer or supplier wrote. It explains each part.</p><textarea id="hdq" rows="2" aria-label="Enquiry or PO line" placeholder="M12 x 75 HT bolts 8.8 BZP x 200"></textarea><div class="bar-actions"><button type="submit" class="primary">Decode it</button><span class="meta">or try:</span></div>' + exampleLinks() + '</form>';
    var more = '';
    if (tag) more += '<p class="tagline">' + esc(tag) + '</p>';
    if (str(co.summary) && str(co.summary).trim() !== tag) more += para(co.summary);
    if (has(co.usps)) more += '<ul>' + co.usps.map(function (u) { return '<li>' + esc(u) + '</li>'; }).join('') + '</ul>';
    if (more) h += '<div class="hero sect"><button type="button" class="linkbtn" data-tog="more" data-l="About ParkerTools" aria-expanded="false">About ParkerTools</button><div class="moretxt" hidden>' + more + '</div></div>';
    var jl = journeyList();
    if (jl.length) h += '<div class="sect"><div class="sechead"><h2>What a job needs</h2><a href="#/journeys">See all &rarr;</a></div><p class="meta" style="margin:0 0 8px">What else a customer needs for a typical job.</p><div class="grid rowgrid">' + jl.slice(0, 3).map(function (x) { return '<a class="card jcard" href="#/journey/' + enc(x.id) + '"><span class="av emoji" aria-hidden="true">' + esc(str(x.emoji) || '🧭') + '</span><span class="extxt"><b>' + esc(x.title) + '</b><span class="gone">' + esc(firstSentence(x.summary, 90)) + '</span></span></a>'; }).join('') + '</div></div>';
    if (arr(RAW.uk_essentials).length) h += '<p class="sect"><a class="btn" href="#/uk">UK Essentials: rules to know &rarr;</a></p>';
    return h;
  }
  function afterHome() {
    var f = document.getElementById('hdec'); if (!f) return;
    f.onsubmit = function (e) { e.preventDefault(); var v = document.getElementById('hdq').value.trim(); location.hash = '#/decode' + (v ? '?q=' + enc(v) : ''); };
  }

  // Notable brands for a range: ranked by how many of the range's product types
  // list the brand, plus a boost when the range or the brand names each other.
  function notableBrands(c) {
    var score = {}, uses = {}, names = {}, total = c.subcategories.length;
    function bump(n, pts, used) {
      var k = canonBrand(n); if (!k) return;
      if (!names[k]) { var b = findBrand(k); names[k] = b ? b : {name: str(n).trim()}; }
      score[k] = (score[k] || 0) + pts; if (used) uses[k] = (uses[k] || 0) + 1;
    }
    c.subcategories.forEach(function (s) {
      var seen = {}; arr(s.brands).forEach(function (n) { var k = canonBrand(n); if (k && !seen[k]) { seen[k] = 1; bump(n, 1, true); } });
    });
    arr(c.brands).forEach(function (n) { bump(n, 2, false); });
    brandList().forEach(function (b) { if (arr(b.category_ids).indexOf(c.id) > -1) bump(b.name, 2, false); });
    var top = Object.keys(score).sort(function (a, b) { return score[b] - score[a] || (uses[b] || 0) - (uses[a] || 0) || (a < b ? -1 : 1); }).slice(0, 6);
    if (!top.length) return '';
    return '<h2>Notable brands</h2><div class="grid brandrow">' + top.map(function (k) {
      var b = names[k], u = uses[k] || 0;
      return '<a class="card bcard" href="' + brandHref(b.name) + '"><span class="av" aria-hidden="true">' + esc(str(b.name).charAt(0).toUpperCase()) + '</span><span class="extxt"><b>' + esc(b.name) + '</b>' +
        (str(b.known_for) ? '<span class="gone">' + esc(clip(b.known_for, 70)) + '</span>' : '') +
        '<span class="meta">' + (u ? 'In ' + u + ' of ' + total + ' product type' + (total === 1 ? '' : 's') : 'Key brand for this range') + '</span></span></a>';
    }).join('') + '</div>';
  }
  function vCat(id) {
    var c = M.byCat[id]; if (!c) return notFound();
    var tag = str(c.tagline) || firstSentence(c.summary, 140), n = c.subcategories.length;
    var h = crumbs(['<a href="#/">Home</a>', esc(c.name)]) + '<div class="pagehead"><span class="bigico" aria-hidden="true">' + icon(c.icon_hint) + '</span><div><h1>' + esc(c.name) + '</h1>' + (tag ? '<p class="tagline">' + esc(tag) + '</p>' : '') + '</div></div>';
    var done = learnedCount(c);
    h += '<div class="meta metaline">' + (c.product_count ? 'About ' + esc(c.product_count) + ' products &middot; ' : '') + done + ' of ' + n + ' learned' + (url(c.url) ? ' &middot; <a href="' + esc(c.url) + '" target="_blank" rel="noopener">View on parkertools.co.uk</a>' : '') + '</div>';
    if (str(c.summary) && str(c.summary).trim() !== tag) h += '<button type="button" class="linkbtn" data-tog="more" data-l="About this range" aria-expanded="false">About this range</button><div class="moretxt" hidden>' + para(c.summary) + '</div>';
    h += notableBrands(c);
    h += '<h2>Product types</h2>';
    if (!n) return h + '<p class="empty">No product types yet.</p>';
    if (n > 10) h += '<div class="bar-actions"><input class="filter" id="cf" style="flex:1;min-width:200px;width:auto" placeholder="Filter ' + n + ' types..." aria-label="Filter product types"><label style="margin:0;font-weight:400"><input type="checkbox" id="cu"> Unlearned only</label></div>';
    h += '<div class="grid tiles" id="cg">' + c.subcategories.map(itemTile).join('') + '</div><p class="empty" id="cn" hidden>No types match.</p>';
    return h;
  }
  function afterCat(id) {
    var c = M.byCat[id], f = document.getElementById('cf'); if (!c || !f) return;
    var u = document.getElementById('cu'), cards = document.querySelectorAll('#cg .card');
    function draw() {
      var q = f.value.toLowerCase(), n = 0;
      c.subcategories.forEach(function (s, i) {
        var ok = (!q || (s.name + ' ' + arr(s.aliases).join(' ') + ' ' + str(s.what_it_is)).toLowerCase().indexOf(q) > -1) && !(u.checked && mem.learned[s.id]);
        cards[i].style.display = ok ? '' : 'none'; if (ok) n++;
      });
      document.getElementById('cn').hidden = n > 0;
    }
    f.oninput = draw; u.onchange = draw;
  }
  function linkOrText(p) {
    if (M.subs[p]) return '<a class="chip" href="#/item/' + enc(p) + '">' + esc(M.subs[p].name) + '</a>';
    return '<span class="chip">' + esc(p) + '</span>';
  }

  function whoBuys(s) {
    var list = tradeList(), who = lc(s.who_uses_it), STOP = {and: 1, the: 1, for: 1, trade: 1, trades: 1, general: 1, services: 1, work: 1};
    function score(t) {
      var n = lc(t.name), sc = 0; if (!who) return 0;
      if (who.indexOf(n) > -1) sc += 5;
      n.split(/[^a-z0-9]+/).forEach(function (w) { if (w.length >= 4 && !STOP[w] && who.indexOf(w.replace(/s$/, '')) > -1) sc += 2; });
      arr(t.keywords).forEach(function (k) { if (lc(k).length >= 4 && who.indexOf(lc(k)) > -1) sc += 2; });
      return sc;
    }
    var inCat = list.filter(function (t) { return arr(t.relevant_category_ids).indexOf(s.category) > -1; });
    var pool = list.filter(function (t) { return score(t) >= 2 || inCat.indexOf(t) > -1; });
    pool.sort(function (a, b) { return score(b) - score(a); });
    return pool;
  }
  function vItem(id) {
    var s = M.subs[id]; if (!s) return notFound();
    var c = M.byCat[s.category] || {}, L = !!mem.learned[id];
    var tag = str(s.tagline) || firstSentence(s.what_it_is, 140);
    var h = crumbs(['<a href="#/">Home</a>', '<a href="#/cat/' + enc(c.id) + '">' + esc(c.name) + '</a>', esc(s.name)]);
    h += '<div class="card itemhero">' + media(s.image_url, icon(s.icon_hint || c.icon_hint), 'lg') + '<div class="herobody"><h1>' + esc(s.name) + (s._mine ? '<span class="badge">My addition</span>' : '') + '</h1>';
    if (tag) h += '<p class="tagline">' + esc(tag) + '</p>';
    if (str(s.sold_as)) h += '<p class="soldas"><span class="pillbox">Sold as: ' + esc(s.sold_as) + '</span></p>';
    if (str(s.analogy)) h += '<div class="think"><b>💡 Think of it as…</b> ' + esc(s.analogy) + '</div>';
    h += '<div class="bar-actions">';
    if (url(s.url)) h += '<a class="btn" href="' + esc(s.url) + '" target="_blank" rel="noopener">View on site ↗</a>';
    h += '<button id="learn" class="quiet' + (L ? ' on' : '') + '" aria-pressed="' + L + '">' + (L ? '&#10003; Learned' : 'Mark as learned') + '</button>';
    if (s._mine) h += '<button id="delmine">Delete my addition</button>';
    h += '</div>';
    if (has(s.aliases)) h += '<div class="chips alsorow"><span class="meta">Also called:</span>' + s.aliases.map(function (a) { return '<span class="chip">' + esc(a) + '</span>'; }).join('') + '</div>';
    var tr = whoBuys(s);
    if (tr.length) h += '<div class="chips alsorow"><span class="meta">Who buys it:</span>' + tr.slice(0, 5).map(tradeChip).join('') + (tr.length > 5 ? '<a class="chip" href="#/trades">+' + (tr.length - 5) + ' more</a>' : '') + '</div>';
    h += '</div></div>';

    var kp = arr(s.key_points).filter(function (k) { return k && str(k.text); });
    if (!kp.length) kp = arr(s.buyer_tips).filter(str).slice(0, 2).map(function (t) { return {text: clip(t, 110), warn: false}; });
    if (kp.length) h += '<h2>' + (kp.length === 1 ? 'Key thing to know' : kp.length + ' things to know') + '</h2><ul class="kp">' + kp.map(function (k) {
      return '<li class="' + (k.warn ? 'w' : '') + '"><span class="kpi" aria-hidden="true">' + (k.warn ? '⚠' : '✓') + '</span><span>' + (k.warn ? '<span class="sr">Warning: </span>' : '') + esc(k.text) + '</span></li>';
    }).join('') + '</ul>';

    var tabs = [];
    var specs = arr(s.key_specs).filter(function (k) { return k && k.spec; });
    if (specs.length) tabs.push(['specs', 'Specs explained', '<div class="specs">' + specs.map(function (k) {
      return '<div class="specrow"><div class="spechead"><b>' + esc(k.spec) + '</b>' + (str(k.example) ? '<code class="ex">' + esc(k.example) + '</code>' : '') + '</div>' + (str(k.explain) ? '<p>' + esc(k.explain) + '</p>' : '') + '</div>';
    }).join('') + '</div>']);
    var buy = '', chk = arr(s.enquiry_checklist).filter(function (q) { return q && str(q.ask); });
    if (str(s.sold_as)) buy += '<p><span class="pillbox">Sold as: ' + esc(s.sold_as) + '</span></p>';
    if (chk.length) buy += '<h3 class="sub">Ask the customer</h3><ul class="chk">' + chk.map(function (q) { return '<li><span class="box" aria-hidden="true">✓</span><span><b>' + esc(q.ask) + '</b>' + (str(q.why) ? '<span class="why">' + esc(q.why) + '</span>' : '') + '</span></li>'; }).join('') + '</ul>';
    if (has(s.buyer_tips)) buy += '<h3 class="sub">Purchasing tips</h3><ul class="checklist">' + s.buyer_tips.filter(str).map(function (t) { return '<li><span class="tick" aria-hidden="true">✓</span><span>' + esc(t) + '</span></li>'; }).join('') + '</ul>';
    if (has(s.brands)) buy += '<h3 class="sub">Brands we stock</h3><div class="chips">' + s.brands.map(brandChip).join('') + '</div>';
    if (has(s.pairs_with)) buy += '<h3 class="sub">Often bought with</h3><div class="chips">' + s.pairs_with.map(linkOrText).join('') + '</div>';
    if (buy) tabs.push(['buying', 'Before you order', buy]);
    var types = arr(s.types).filter(function (t) { return t && t.name; });
    if (types.length) tabs.push(['types', 'Types', '<div class="grid">' + types.map(function (t) { return '<div class="card"><h3>' + esc(t.name) + '</h3><p>' + esc(t.note) + '</p></div>'; }).join('') + '</div>', types.length]);
    var terms = arr(s.glossary_terms).filter(function (g) { return g && g.term; });
    if (terms.length) tabs.push(['jargon', 'Jargon', '<p class="meta">Tap a card to flip it.</p><div class="flips">' + terms.map(function (g) {
      return '<button type="button" class="flip" data-tog="flip" aria-pressed="false"><span class="flipin"><span class="face front"><b>' + esc(g.term) + '</b><small>tap to flip</small></span><span class="face back"><small class="bt">' + esc(g.term) + '</small>' + esc(g.meaning) + '</span></span></button>';
    }).join('') + '</div>', terms.length]);
    var ov = '', gt = terms.filter(function (g) { return g.meaning; }), used = {};
    [['What it is', s.what_it_is], ["What it's used for", s.used_for], ['Who uses it', s.who_uses_it]].forEach(function (r) { if (str(r[1])) ov += '<div class="ovrow"><div class="ovlabel">' + esc(r[0]) + '</div><p>' + glossify(r[1], gt, used) + '</p></div>'; });
    if (Object.keys(used).length) ov += '<p class="meta">Underlined words are jargon: tap one for its meaning.</p>';
    if (s.product_count) ov += '<p class="meta">About ' + esc(s.product_count) + ' products on the site</p>';
    if (ov) tabs.push(['overview', 'Overview', ov]);
    if (tabs.length) {
      h += '<div class="tabs" role="tablist" aria-label="Product details">' + tabs.map(function (t, i) {
        return '<button type="button" role="tab" class="tab" id="tab-' + t[0] + '" data-tab="' + t[0] + '" aria-selected="' + (i === 0) + '" aria-controls="pan-' + t[0] + '" tabindex="' + (i === 0 ? 0 : -1) + '">' + t[1] + (t[3] ? ' (' + t[3] + ')' : '') + '</button>';
      }).join('') + '</div>';
      h += tabs.map(function (t, i) { return '<div class="tabpanel" role="tabpanel" id="pan-' + t[0] + '" aria-labelledby="tab-' + t[0] + '"' + (i === 0 ? '' : ' hidden') + '>' + t[2] + '</div>'; }).join('');
    }
    h += relatedBlock(s);
    h += '<details class="notes"><summary>My notes' + (mem.notes[id] ? ' (has notes)' : '') + '</summary><textarea id="notes" aria-label="My notes" placeholder="Your own notes on this product...">' + esc(mem.notes[id] || '') + '</textarea><p class="meta" id="saved">' + (storageOk ? 'Saved in this browser only.' : 'Could not save in this browser.') + '</p></details>';
    return h;
  }

  /* ---------- decode: explain an enquiry / PO line ---------- */
  var FALLBACK_DEC = [
    {pattern: '\\bM\\d+(\\.\\d+)?\\b', label: 'Metric thread size', meaning: 'M followed by the thread diameter in mm (M10 = 10 mm). Pitch is the thread spacing; coarse is assumed unless stated.'},
    {pattern: '\\b(?:4\\.6|5\\.6|8\\.8|10\\.9|12\\.9)\\b', label: 'Strength grade', meaning: 'Property class of a steel bolt or screw. Higher numbers are stronger: 8.8 is standard high tensile, 10.9 and 12.9 are stronger still.'},
    {pattern: '\\bA[24]\\b', label: 'Stainless steel grade', meaning: 'A2 is general stainless (like 304); A4 is marine grade (like 316) with better corrosion resistance and a higher price.'},
    {pattern: '\\bBZP\\b', label: 'Finish: bright zinc plated', meaning: 'A thin zinc coating for indoor or dry use. Not suited to long outdoor exposure.'},
    {pattern: '\\bHDG\\b', label: 'Finish: hot dip galvanised', meaning: 'A thick zinc coating for outdoor and structural use. Threads can be slightly oversized, so check nut fit.'},
    {pattern: '\\bP\\d{2,4}\\b', label: 'Abrasive grit', meaning: 'P followed by grit number. Lower is coarser (P40 removes material fast); higher is finer (P240 for finishing).'},
    {pattern: '\\b\\d+(\\.\\d+)?\\s?V\\b', label: 'Voltage', meaning: 'Power supply or battery voltage. Batteries and chargers must match the tool platform.'},
    {pattern: '\\b\\d+(\\.\\d+)?\\s?Ah\\b', label: 'Battery capacity (Ah)', meaning: 'Amp hours: how much charge the battery holds, so roughly how long it runs. Bigger is longer and heavier.'},
    {pattern: '\\bSDS[ -]?(?:plus|\\+|max)\\b', label: 'SDS chuck type', meaning: 'Fitting system for hammer drills and bits. SDS-plus is for smaller drills; SDS-max for large breakers. Not interchangeable.'}
  ];
  var DEC_STOP = {x: 1, and: 1, of: 1, the: 1, for: 1, a: 1, an: 1, to: 1, with: 1, pcs: 1, no: 1, qty: 1, '-': 1, '&': 1};
  var decCache = null;
  function decTerms() {
    if (decCache) return decCache;
    var map = {}, out = [];
    M.all.forEach(function (s) { arr(s.glossary_terms).forEach(function (g) {
      if (!g || !str(g.term) || !str(g.meaning)) return;
      [str(g.term).trim(), str(g.term).split(/\s*[(\/]/)[0].trim()].forEach(function (t) {
        var k = t.toLowerCase().replace(/-/g, " "); if (t.length < 2 || DEC_STOP[k]) return;
        var e = map[k]; if (!e) { e = map[k] = {k: k, label: t, meaning: str(g.meaning), items: []}; out.push(e); }
        if (e.items.indexOf(s.id) < 0 && e.items.length < 4) e.items.push(s.id);
      });
    }); });
    // Product names and "also called" aliases decode too, linking to that product.
    // Split compound names ("Holesaws & Accessories"); store singular so plurals match.
    M.all.forEach(function (s) {
      [str(s.name)].concat(arr(s.aliases).map(str)).forEach(function (n) {
        n.split(/\s*(?:&|,|\/|\band\b)\s*/i).forEach(function (t) {
          t = t.replace(/\(.*?\)/g, '').trim(); if (/[^sui]s$/i.test(t)) t = t.slice(0, -1);
          var k = t.toLowerCase().replace(/-/g, " "); if (t.length < 3 || DEC_STOP[k] || /^accessor/i.test(t)) return;
          var e = map[k]; if (!e) { e = map[k] = {k: k, label: str(s.name), meaning: str(s.tagline) || str(s.what_it_is).split('. ')[0], items: []}; out.push(e); }
          if (e.items.indexOf(s.id) < 0 && e.items.length < 4) e.items.push(s.id);
        });
      });
    });
    decCache = out; return out;
  }
  function wordCh(c) { return !!c && /[a-z0-9]/i.test(c); }
  function decodeLine(text) {
    var cands = [], rules = has(RAW.decoder) ? RAW.decoder.concat([]) : [], i;
    if (!rules.length) rules = FALLBACK_DEC;
    rules.forEach(function (d) {
      if (!d || !str(d.pattern)) return;
      var re; try { re = new RegExp(d.pattern, 'gi'); } catch (e) { return; }
      var m, guard = 0;
      while ((m = re.exec(text)) && guard++ < 200) {
        if (!m[0]) { re.lastIndex++; continue; }
        cands.push({s: m.index, e: m.index + m[0].length, label: str(d.label), meaning: str(d.meaning), items: arr(d.item_ids), src: 'rule'});
      }
    });
    var low = text.toLowerCase().replace(/-/g, " ");
    decTerms().forEach(function (g) {
      var from = 0, p, guard = 0;
      while ((p = low.indexOf(g.k, from)) > -1 && guard++ < 50) {
        from = p + 1;
        var end = p + g.k.length;
        if (low.slice(end, end + 2) === 'es' && !wordCh(low.charAt(end + 2))) end += 2;
        else if (low.charAt(end) === 's' && !wordCh(low.charAt(end + 1))) end += 1;
        if (wordCh(low.charAt(p - 1)) || wordCh(low.charAt(end))) continue;
        cands.push({s: p, e: end, label: g.label, meaning: g.meaning, items: g.items, src: 'gloss'});
      }
    });
    cands.sort(function (a, b) { return (b.e - b.s) - (a.e - a.s) || (a.src === b.src ? 0 : a.src === 'rule' ? -1 : 1) || a.s - b.s; });
    var taken = [];
    cands.forEach(function (c) { if (!taken.some(function (t) { return c.s < t.e && c.e > t.s; })) taken.push(c); });
    taken.sort(function (a, b) { return a.s - b.s; });
    var html = '', last = 0, left = [];
    function leftover(seg) { (seg.match(/[^\s,;:()\/]+/g) || []).forEach(function (w) { var t = w.replace(/^[^a-z0-9]+|[^a-z0-9%."']+$/gi, ''); if (t && !DEC_STOP[t.toLowerCase()] && left.indexOf(t) < 0) left.push(t); }); }
    taken.forEach(function (c, n) {
      html += esc(text.slice(last, c.s)); leftover(text.slice(last, c.s));
      html += '<mark class="dm" title="' + esc(c.label) + '">' + esc(text.slice(c.s, c.e)) + '<sup>' + (n + 1) + '</sup></mark>';
      c.text = text.slice(c.s, c.e); last = c.e;
    });
    html += esc(text.slice(last)); leftover(text.slice(last));
    return {html: html, parts: taken, left: left};
  }
  function decResult(text) {
    if (!text.trim()) return '<p class="empty">Paste a line above, or tap an example.</p>';
    var r = decodeLine(text), h = '<h2>Your line</h2><div class="decline">' + r.html.replace(/\n/g, '<br>') + '</div>';
    if (r.parts.length) {
      h += '<h2>What each part means</h2><div class="decparts">' + r.parts.map(function (c, n) {
        var its = arr(c.items).filter(function (x) { return M.subs[x]; });
        return '<div class="card decpart"><div><span class="num">' + (n + 1) + '</span><code class="ex">' + esc(c.text) + '</code> <b>' + esc(c.label) + '</b></div>' + (c.meaning ? '<p>' + esc(c.meaning) + '</p>' : '') + (its.length ? '<div class="chips">' + its.map(function (x) { return '<a class="chip" href="#/item/' + enc(x) + '">' + esc(M.subs[x].name) + '</a>'; }).join('') + '</div>' : '') + '</div>';
      }).join('') + '</div>';
    } else h += '<p class="empty">Nothing recognised yet.</p>';
    if (r.left.length) h += '<h2>Not recognised: ask about these</h2><div class="chips">' + r.left.map(function (w) { return '<span class="chip mono">' + esc(w) + '</span>'; }).join('') + '</div><p class="meta">Sizes, quantities and part numbers are often not decoded. Check them with the customer or supplier.</p>';
    return h;
  }
  function getQ() { var hs = location.hash || '', i = hs.indexOf('?q='); if (i < 0) return ''; try { return decodeURIComponent(hs.slice(i + 3)); } catch (e) { return ''; } }
  function vDecode() {
    return '<h1>Decode a line</h1><p class="lead">Paste an enquiry or PO line. Recognised parts are highlighted and explained; anything left over is something to ask about.</p>' +
      '<label for="dq">Paste an enquiry or PO line</label><textarea id="dq" rows="3" placeholder="M12 x 75 HT bolts 8.8 BZP x 200">' + esc(getQ()) + '</textarea><p class="meta" style="margin:8px 0 4px">Examples:</p>' + exampleLinks() + '<div id="dout"></div>';
  }
  function afterDecode() {
    var t = document.getElementById('dq'), out = document.getElementById('dout'), timer = 0;
    function draw() { out.innerHTML = decResult(t.value); }
    t.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(function () { draw(); try { history.replaceState(null, '', '#/decode' + (t.value.trim() ? '?q=' + enc(t.value) : '')); } catch (e) {} }, 200); });
    draw();
  }

  function afterItem(id) {
    var b = document.getElementById('learn');
    if (b) b.onclick = function () { if (mem.learned[id]) delete mem.learned[id]; else mem.learned[id] = true; save(); route(); };
    var n = document.getElementById('notes');
    if (n) n.oninput = function () { if (n.value) mem.notes[id] = n.value; else delete mem.notes[id]; save(); document.getElementById('saved').textContent = storageOk ? 'Saved in this browser only.' : 'Could not save in this browser.'; };
    var d = document.getElementById('delmine');
    if (d) d.onclick = function () { if (!confirm('Delete this addition?')) return; mem.added = mem.added.filter(function (a) { return a.id !== id; }); delete mem.learned[id]; delete mem.notes[id]; save(); build(); location.hash = '#/'; };
  }
  // Glossary covers every name you may meet: ranges, products,
  // variations, brands, jargon and "also called" names — one A–Z, filterable by kind.
  var GL_KINDS = [['range', 'Range'], ['product', 'Product'], ['variation', 'Variation'], ['brand', 'Brand'], ['jargon', 'Jargon'], ['alias', 'Also called']];
  function glossEntries() {
    var map = {}, list = [];
    function add(kind, term, meaning, href, linkName) {
      term = str(term).trim(); if (!term) return;
      var k = kind + '|' + term.toLowerCase(), e = map[k];
      if (!e) { e = map[k] = {term: term, kind: kind, meanings: [], from: []}; list.push(e); }
      var m = str(meaning).trim();
      if (m && e.meanings.map(lc).indexOf(m.toLowerCase()) < 0) e.meanings.push(m);
      if (href && !e.from.some(function (f) { return f.href === href; })) e.from.push({href: href, name: linkName});
    }
    M.cats.forEach(function (c) { add('range', c.name, str(c.tagline) || firstSentence(c.summary, 160), '#/cat/' + enc(c.id), c.name + ' range'); });
    M.all.forEach(function (s) {
      var href = '#/item/' + enc(s.id), cat = M.byCat[s.category] || M.cats.filter(function (c) { return c.subcategories.indexOf(s) > -1; })[0];
      add('product', s.name, (str(s.tagline) || firstSentence(s.what_it_is, 160)) + (cat ? ' (in ' + cat.name + ')' : ''), href, s.name);
      arr(s.types).forEach(function (t) { if (t && t.name) add('variation', t.name, str(t.note) || ('A type of ' + s.name + '.'), href, s.name); });
      arr(s.aliases).forEach(function (a) { if (str(a) && lc(a) !== lc(s.name)) add('alias', a, 'Another name for ' + s.name + '.', href, s.name); });
      arr(s.glossary_terms).forEach(function (g) { if (g && g.term) add('jargon', g.term, g.meaning, href, s.name); });
    });
    arr(RAW.brands).forEach(function (b) { if (b && b.name) add('brand', b.name, b.known_for, brandHref(b.name), b.name); });
    list.sort(function (a, b) { var x = a.term.toLowerCase(), y = b.term.toLowerCase(); return x < y ? -1 : x > y ? 1 : 0; });
    return list;
  }
  function vGlossary() {
    var list = glossEntries(), counts = {};
    list.forEach(function (g) { counts[g.kind] = (counts[g.kind] || 0) + 1; });
    window.__gl = list;
    var pills = '<button type="button" class="pill on" data-gk="" aria-pressed="true">All (' + list.length + ')</button>' + GL_KINDS.filter(function (k) { return counts[k[0]]; }).map(function (k) { return '<button type="button" class="pill" data-gk="' + k[0] + '">' + esc(k[1]) + ' (' + counts[k[0]] + ')</button>'; }).join('');
    return '<h1>Glossary</h1><p class="lead">Every range, product, variation, brand and trade term, A–Z. Tap one for its meaning and page.</p><input class="filter" id="gf" placeholder="Filter, e.g. Makita, BZP, sleeve anchor..." aria-label="Filter glossary"><div class="pills" id="gk" role="group" aria-label="Show kind">' + pills + '</div><div id="gj" class="jump" aria-label="Jump to letter"></div><div id="gl"></div>';
  }
  function afterGlossary() {
    var list = window.__gl, box = document.getElementById('gl'), f = document.getElementById('gf'), jb = document.getElementById('gj'), kb = document.getElementById('gk'), kind = '';
    var label = {}; GL_KINDS.forEach(function (k) { label[k[0]] = k[1]; });
    function draw() {
      var q = f.value.toLowerCase(), cur = '', h = '', n = 0, letters = [];
      list.forEach(function (g) {
        if (kind && g.kind !== kind) return;
        if (q && (g.term + ' ' + g.meanings.join(' ')).toLowerCase().indexOf(q) < 0) return;
        n++;
        var L = g.term.charAt(0).toUpperCase(); if (!/[A-Z]/.test(L)) L = '#';
        if (L !== cur) { if (cur) h += '</div>'; cur = L; letters.push(L); h += '<div class="letter" id="gl-' + esc(L) + '">' + esc(L) + '</div><div class="grows">'; }
        var one = clip(g.meanings[0] || '', 90);
        h += '<div class="grow"><button type="button" class="gterm" data-tog="ex" aria-expanded="false"><b>' + esc(g.term) + '</b> <span class="gkind gk-' + esc(g.kind) + '">' + esc(label[g.kind]) + '</span><span class="gone">' + esc(one) + '</span></button><div class="expanel" hidden>' + g.meanings.map(function (m) { return '<p>' + esc(m) + '</p>'; }).join('') + (g.from.length ? '<div class="meta">See: ' + g.from.slice(0, 8).map(function (x) { return '<a href="' + esc(x.href) + '">' + esc(x.name) + '</a>'; }).join(', ') + '</div>' : '') + '</div></div>';
      });
      if (cur) h += '</div>';
      box.innerHTML = n ? h : '<p class="empty">' + (list.length ? 'Nothing matches.' : 'No glossary entries yet.') + '</p>';
      jb.innerHTML = letters.map(function (l) { return '<button type="button" data-jump="gl-' + esc(l) + '" aria-label="Jump to ' + esc(l) + '">' + esc(l) + '</button>'; }).join('');
    }
    kb.onclick = function (e) {
      var b = e.target.closest('[data-gk]'); if (!b) return;
      kind = b.getAttribute('data-gk');
      kb.querySelectorAll('.pill').forEach(function (p) { p.classList.toggle('on', p === b); p.setAttribute('aria-pressed', p === b ? 'true' : 'false'); });
      draw();
    };
    f.oninput = draw; draw();
  }

  function catLinks(ids) {
    return arr(ids).filter(function (i) { return M.byCat[i]; }).map(function (i) { return '<a class="chip" href="#/cat/' + enc(i) + '">' + esc(M.byCat[i].name) + '</a>'; }).join('');
  }
  function vTrades() {
    var t = arr(RAW.trades).filter(function (x) { return x && x.name; });
    var h = crumbs(['<a href="#/">Home</a>', 'Trades']) + '<h1>Who buys what</h1><p class="lead">The trades ParkerTools sells to. Tap a trade to see what they care about.</p>';
    if (!t.length) return h + '<p class="empty">No trades listed yet.</p>';
    return h + '<div class="grid rowgrid">' + t.map(function (x, i) {
      var head = '<span class="av emoji" aria-hidden="true">' + tradeEmoji(x.name, i) + '</span><span class="extxt"><b>' + esc(x.name) + '</b><span class="gone">' + esc(firstSentence(x.plain_note, 70)) + '</span></span><span class="chev" aria-hidden="true">▾</span>';
      var body = '<p>' + esc(x.plain_note) + '</p><p><a class="btn" href="' + tradeHref(x) + '">Open trade page →</a></p>' + (has(x.relevant_category_ids) ? '<div class="meta">Cares about</div><div class="chips">' + catLinks(x.relevant_category_ids) + '</div>' : '') + (url(x.url) ? '<p class="meta"><a href="' + esc(x.url) + '" target="_blank" rel="noopener">On parkertools.co.uk</a></p>' : '');
      return exTile(head, body, 'rowtile');
    }).join('') + '</div>';
  }
  function vBrands() {
    var b = arr(RAW.brands).filter(function (x) { return x && x.name; });
    var h = crumbs(['<a href="#/">Home</a>', 'Brands']) + '<h1>Brands</h1><p class="lead">Who makes what. Tap a brand to see what it is known for.</p>';
    if (!b.length) return h + '<p class="empty">No brands listed yet.</p>';
    window.__br = b;
    return h + '<input class="filter" id="bf" placeholder="Filter brands..." aria-label="Filter brands"><div id="bp" class="pills" aria-label="Filter by category"></div><div id="bl" class="grid rowgrid" style="margin-top:14px"></div>';
  }
  function afterBrands() {
    var f = document.getElementById('bf'), box = document.getElementById('bl'); if (!f) return;
    var bp = document.getElementById('bp'), catSel = '';
    var cids = M.cats.filter(function (c) { return window.__br.some(function (x) { return arr(x.category_ids).indexOf(c.id) > -1; }); });
    function pills() { bp.innerHTML = cids.length ? ['<button type="button" class="pill" data-cat="" aria-pressed="' + (!catSel) + '">All</button>'].concat(cids.map(function (c) { return '<button type="button" class="pill" data-cat="' + esc(c.id) + '" aria-pressed="' + (catSel === c.id) + '">' + esc(c.name) + '</button>'; })).join('') : ''; }
    bp.onclick = function (e) { var b = e.target.closest('[data-cat]'); if (!b) return; catSel = b.getAttribute('data-cat'); pills(); draw(); };
    function draw() {
      var q = f.value.toLowerCase(), n = 0;
      var h = window.__br.filter(function (x) { return (!q || (x.name + ' ' + str(x.known_for)).toLowerCase().indexOf(q) > -1) && (!catSel || arr(x.category_ids).indexOf(catSel) > -1); }).map(function (x) {
        n++;
        var head = '<span class="av" aria-hidden="true">' + esc(str(x.name).trim().charAt(0).toUpperCase()) + '</span><span class="extxt"><b>' + esc(x.name) + '</b><span class="gone">' + esc(firstSentence(x.known_for, 70)) + '</span></span><span class="chev" aria-hidden="true">▾</span>';
        var body = '<p>' + esc(x.known_for) + '</p><p><a class="btn" href="' + brandHref(x.name) + '">Open brand page →</a></p>' + (has(x.category_ids) ? '<div class="chips">' + catLinks(x.category_ids) + '</div>' : '') + (url(x.url) ? '<p class="meta"><a href="' + esc(x.url) + '" target="_blank" rel="noopener">On parkertools.co.uk</a></p>' : '');
        return exTile(head, body, 'rowtile');
      }).join('');
      box.innerHTML = n ? h : '<p class="empty">No brands match.</p>';
    }
    f.oninput = draw; pills(); draw();
  }
  function ukRule(x) {
    var g = str(x.golden_rule).trim();
    if (g) return g;
    var s = str(x.summary).trim(), m = s.match(/^.*?[.!?](\s|$)/), f = m ? m[0].trim() : s;
    return f.length > 100 ? f.slice(0, 97).replace(/\s+\S*$/, '') + '…' : f;
  }
  function vUk(id) {
    var u = arr(RAW.uk_essentials).filter(function (x) { return x && x.title; });
    var h = '<h1>UK Essentials</h1><p class="lead">Nine UK rules to know. Tap one to see what matters.</p>';
    if (!u.length) return h + '<p class="empty">No UK essentials added yet.</p>';
    return h + '<div class="ukgrid">' + u.map(function (x, n) {
      var items = arr(x.items).filter(function (i) { return i && i.label; }), open = id && x.id === id, k = 'uk' + n;
      var quick = items.slice(0, 4).map(function (i) {
        return '<li><span class="tick" aria-hidden="true">✓</span> ' + esc(str(i.short) || i.label) + (str(i.trap_short) ? '<div class="warn uktrap"><span aria-hidden="true">⚠</span> ' + esc(i.trap_short) + '</div>' : '') + '</li>';
      }).join('');
      var full = '<p>' + esc(x.summary) + '</p>' + items.map(function (i) {
        return '<div class="ukitem"><b>' + esc(i.label) + '</b><div>' + esc(i.detail) + '</div>' + (str(i.trap) ? '<div class="warn"><b>Watch out:</b> ' + esc(i.trap) + '</div>' : '') + '</div>';
      }).join('');
      return '<div class="card uktile' + (open ? ' open' : '') + '" id="' + esc(x.id) + '">' +
        '<button type="button" class="ukhead" aria-expanded="' + (open ? 'true' : 'false') + '" aria-controls="' + k + '">' +
        '<span class="ukemoji" aria-hidden="true">' + esc(str(x.emoji) || '🇬🇧') + '</span><span class="uktitle">' + esc(str(x.short_title) || x.title) + '</span><span class="ukrule">' + esc(ukRule(x)) + '</span></button>' +
        '<div class="ukpanel" id="' + k + '"' + (open ? '' : ' hidden') + '>' +
        (quick ? '<ul class="ukcheck">' + quick + '</ul>' : '') +
        '<button type="button" class="ukmore" aria-expanded="false" aria-controls="' + k + 'f">Show full detail</button>' +
        '<div class="ukfull" id="' + k + 'f" hidden>' + full + '</div></div></div>';
    }).join('') + '</div>';
  }
  function afterUk(id) {
    function setOpen(t, on) {
      t.classList.toggle('open', on);
      t.querySelector('.ukhead').setAttribute('aria-expanded', on ? 'true' : 'false');
      t.querySelector('.ukpanel').hidden = !on;
    }
    document.querySelectorAll('.uktile').forEach(function (t) {
      t.querySelector('.ukhead').onclick = function () {
        var on = !t.classList.contains('open');
        document.querySelectorAll('.uktile.open').forEach(function (o) { if (o !== t) setOpen(o, false); });
        setOpen(t, on);
        if (on) t.scrollIntoView({block: 'nearest', behavior: 'smooth'});
      };
      var mb = t.querySelector('.ukmore'), fl = t.querySelector('.ukfull');
      mb.onclick = function () {
        fl.hidden = !fl.hidden;
        mb.setAttribute('aria-expanded', fl.hidden ? 'false' : 'true');
        mb.textContent = fl.hidden ? 'Show full detail' : 'Hide full detail';
      };
    });
    if (id) { var t = document.getElementById(id); if (t && t.classList.contains('uktile')) t.scrollIntoView({block: 'start'}); }
  }

  /* ---------- one delegated handler for all the tap-to-reveal bits ---------- */
  function setX(btn, on) {
    btn.setAttribute('aria-expanded', on ? 'true' : 'false');
    var box = btn.closest('.extile,.grow,.accitem'); if (box) box.classList.toggle('open', on);
    var p = btn.nextElementSibling; if (p) p.hidden = !on;
  }
  app.addEventListener('error', function (e) { var t = e.target; if (t && t.classList && t.classList.contains('pimg')) t.remove(); }, true);
  app.addEventListener('click', function (e) {
    var j = e.target.closest('[data-jump]');
    if (j) { var el = document.getElementById(j.getAttribute('data-jump')); if (el) el.scrollIntoView({block: 'start', behavior: 'smooth'}); return; }
    var t = e.target.closest('[data-tog]'); if (!t || !app.contains(t)) {
      var tb = e.target.closest('[data-tab]'); if (tb) selTab(tb); return;
    }
    var k = t.getAttribute('data-tog');
    if (k === 'ex' || k === 'acc') setX(t, t.getAttribute('aria-expanded') !== 'true');
    else if (k === 'more') { var on = t.getAttribute('aria-expanded') !== 'true'; t.setAttribute('aria-expanded', on); t.nextElementSibling.hidden = !on; t.textContent = on ? 'Show less' : t.getAttribute('data-l'); }
    else if (k === 'jt') {
      var nx = t.nextElementSibling, open = nx && nx.classList.contains('jpop');
      document.querySelectorAll('.jpop').forEach(function (x) { x.previousElementSibling && x.previousElementSibling.setAttribute('aria-expanded', 'false'); x.remove(); });
      if (!open) { var pop = document.createElement('span'); pop.className = 'jpop'; pop.setAttribute('role', 'note'); pop.textContent = t.getAttribute('data-m'); t.after(pop); t.setAttribute('aria-expanded', 'true'); }
    }
    else if (k === 'flip') { var p = t.getAttribute('aria-pressed') !== 'true'; t.setAttribute('aria-pressed', p); t.classList.toggle('flipped', p); }
  });
  function selTab(tb) {
    var id = tb.getAttribute('data-tab');
    document.querySelectorAll('.tab').forEach(function (b) { var on = b === tb; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    document.querySelectorAll('.tabpanel').forEach(function (p) { p.hidden = p.id !== 'pan-' + id; });
  }
  app.addEventListener('keydown', function (e) {
    var tb = e.target.closest && e.target.closest('.tab'); if (!tb || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End')) return;
    var all = Array.prototype.slice.call(document.querySelectorAll('.tab')), i = all.indexOf(tb);
    i = e.key === 'Home' ? 0 : e.key === 'End' ? all.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length;
    e.preventDefault(); all[i].focus(); selTab(all[i]);
  });
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  /* ---------- add item + data export/import ---------- */
  function vAdd() {
    var h = '<h1>Add item</h1><p class="lead">Add a product group the catalogue is missing. It is saved in this browser only and shows up in browsing and search with a "My addition" badge.</p>';
    if (!M.cats.length) return h + '<p class="empty">No categories to add to yet.</p>';
    h += '<form id="addf"><label for="a-cat">Category</label><select id="a-cat">' + M.cats.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.name) + '</option>'; }).join('') + '</select>' +
      '<label for="a-name">Name</label><input type="text" id="a-name" required>' +
      '<label for="a-what">What it is</label><textarea id="a-what"></textarea>' +
      '<label for="a-used">What it is used for</label><textarea id="a-used"></textarea>' +
      '<label for="a-types">Types (one per line, as "Name: note")</label><textarea id="a-types"></textarea>' +
      '<label for="a-notes">Notes</label><textarea id="a-notes"></textarea><p><button class="primary" type="submit">Save item</button></p></form>';
    h += '<h2>Back up or move your data</h2><p class="lead">Notes, learned flags and added items live only in this browser. Export them to keep a copy, or import a copy on another computer.</p><div class="bar-actions"><button id="exp">Export my data</button><button id="imp">Import...</button><input type="file" id="impf" accept="application/json,.json" hidden><span class="meta" id="impmsg"></span></div>';
    return h;
  }
  function afterAdd() {
    var f = document.getElementById('addf');
    if (f) f.onsubmit = function (e) {
      e.preventDefault();
      var name = document.getElementById('a-name').value.trim(); if (!name) return;
      var types = document.getElementById('a-types').value.split('\n').map(function (l) { l = l.trim(); if (!l) return null; var i = l.indexOf(':'); return i > 0 ? {name: l.slice(0, i).trim(), note: l.slice(i + 1).trim()} : {name: l, note: ''}; }).filter(Boolean);
      var id = 'my-' + Date.now().toString(36);
      mem.added.push({id: id, category: document.getElementById('a-cat').value, name: name, what_it_is: document.getElementById('a-what').value.trim(), used_for: document.getElementById('a-used').value.trim(), types: types, notes: document.getElementById('a-notes').value.trim()});
      save(); build(); location.hash = '#/item/' + id;
    };
    document.getElementById('exp').onclick = function () {
      var blob = new Blob([JSON.stringify({app: 'ptatlas', exported: new Date().toISOString(), learned: mem.learned, notes: mem.notes, added: mem.added}, null, 2)], {type: 'application/json'});
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'product-atlas-my-data.json'; document.body.appendChild(a); a.click(); a.remove();
    };
    var inp = document.getElementById('impf'), msg = document.getElementById('impmsg');
    document.getElementById('imp').onclick = function () { inp.click(); };
    inp.onchange = function () {
      var file = inp.files[0]; if (!file) return;
      var r = new FileReader();
      r.onload = function () {
        try {
          var d = JSON.parse(r.result); if (!d || typeof d !== 'object') throw 0;
          Object.assign(mem.learned, d.learned || {}); Object.assign(mem.notes, d.notes || {});
          arr(d.added).forEach(function (a) { if (a && a.id && a.name && !mem.added.some(function (x) { return x.id === a.id; })) mem.added.push(a); });
          save(); build(); msg.textContent = 'Imported.';
        } catch (e) { msg.textContent = 'That file could not be read.'; }
      };
      r.readAsText(file);
    };
  }

  /* ---------- router ---------- */
  function route() {
    var hs = location.hash || '#/', qi = hs.indexOf('?'); if (qi > -1) hs = hs.slice(0, qi);
    var p = hs.replace(/^#\/?/, '').split('/'), r = p[0] || 'home', id = decodeURIComponent(p[1] || ''), html, after;
    if (HIDDEN_ROUTES[r]) { r = 'home'; id = ''; }
    try {
      if (r === 'home') { html = vHome(); after = afterHome; }
      else if (r === 'cat') { html = vCat(id); after = function () { afterCat(id); }; }
      else if (r === 'item') { html = vItem(id); after = function () { afterItem(id); }; }
      else if (r === 'glossary') { html = vGlossary(); after = afterGlossary; }
      else if (r === 'trades') html = vTrades();
      else if (r === 'brands') { html = vBrands(); after = afterBrands; }
      else if (r === 'brand') html = vBrand(id);
      else if (r === 'trade') html = vTrade(id);
      else if (r === 'journeys') html = vJourneys();
      else if (r === 'journey') html = vJourney(id, p[2]);
      else if (r === 'uk') { html = vUk(id); after = function () { afterUk(id); }; }
      else if (r === 'decode') { html = vDecode(); after = afterDecode; }
      else if (r === 'add') { html = vAdd(); after = afterAdd; }
      else html = notFound();
    } catch (e) { html = '<h1>Something went wrong</h1><p class="empty">' + esc(e.message) + '</p>'; }
    if (!/^<h1>Not found/.test(html) && !/^<h1>Something went wrong/.test(html)) { try { html += whereNext(r, id); } catch (e) {} }
    app.innerHTML = html;
    document.querySelectorAll('#nav a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-r') === (r === 'cat' || r === 'item' ? 'home' : r === 'brand' ? 'brands' : r === 'trade' ? 'trades' : r === 'journey' ? 'journeys' : r)); });
    if (after) after();
    if (route.last !== location.hash) window.scrollTo(0, 0);
    route.last = location.hash;
  }
  window.addEventListener('hashchange', route);
  build(); route();
})();

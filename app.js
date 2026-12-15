'use strict';
/* Casa Zaragoza · lógica de la aplicación */
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[<>"'&]/g, c => ({ '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '&': '&amp;' }[c]));
const P = {
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM21 21l-4.3-4.3',
  sliders: 'M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1M15 4v4M9 10v4M17 16v4',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2ZM9 4v14M15 6v14',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM12 1v3M12 20v3M1 12h3M20 12h3',
  expand: 'M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7',
  shrink: 'M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7',
  layers: 'm12 2 10 5-10 5L2 7l10-5ZM2 12l10 5 10-5M2 17l10 5 10-5',
  heart: 'M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z',
  compare: 'M3 4h7v16H3zM14 4h7v16h-7z',
  eyeoff: 'M10.7 5.1A10.7 10.7 0 0 1 12 5c7 0 10 7 10 7a13 13 0 0 1-1.7 2.7M6.6 6.6A13.5 13.5 0 0 0 2 12s3 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 1 0 4.2 4.2M2 2l20 20',
  x: 'M18 6 6 18M6 6l12 12', chevl: 'm15 18-6-6 6-6', chevr: 'm9 18 6-6-6-6',
  ext: 'M7 17 17 7M8 7h9v9', pin: 'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0ZM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  bed: 'M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9',
  area: 'M3 3h18v18H3zM3 9h6v12',
  floor: 'M3 21h18M5 21V7l7-4 7 4v14M9 21v-4h6v4M9 9h.01M15 9h.01M9 13h.01M15 13h.01',
  lift: 'M4 2h16v20H4zM9 10l3-3 3 3M9 14l3 3 3-3',
  camera: 'M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3ZM12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  home: 'M3 10 12 3l9 7v11h-6v-7H9v7H3Z', check: 'M20 6 9 17l-5-5',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM12 16v-4M12 8h.01',
  share: 'M4 12v8h16v-8M16 6l-4-4-4 4M12 2v13', download: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
  building: 'M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18ZM6 12H4a2 2 0 0 0-2 2v8h4M18 9h2a2 2 0 0 1 2 2v11h-4M10 6h4M10 10h4M10 14h4M10 18h4',
  zoom: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM21 21l-4.3-4.3M11 8v6M8 11h6'
};
const ic = (k, n = 18, sw = 1.8) => `<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"><path d="${P[k]}"/></svg>`;
document.querySelectorAll('[data-icon]').forEach(i => { i.outerHTML = ic(i.dataset.icon); });

const META = CASA_META;
const euro = v => Math.round(v).toLocaleString('es-ES', { useGrouping: 'always' }) + ' €';
const km = v => (v < 1 ? Math.round(v * 100) * 10 + ' m' : v.toFixed(1).replace('.', ',') + ' km');
const floorTxt = v => v === 0 ? 'Bajo' : v === .5 ? 'Entresuelo' : v + 'ª';
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
const host = u => { try { return new URL(u).hostname.replace(/^www\./, '').replace(/^es\./, ''); } catch { return 'anuncio'; } };
const siteName = u => ({ 'idealista.com': 'Idealista', 'fotocasa.es': 'Fotocasa', 'yaencontre.com': 'Yaencontre', 'habitaclia.com': 'Habitaclia', 'pisos.com': 'Pisos.com', 'kelify.com': 'Kelify', 'redpiso.es': 'Redpiso', 'tecnocasa.es': 'Tecnocasa', 'asdepisos.com': 'As de Pisos', 'indomio.es': 'Indomio', 'm2bomber.com': 'M2Bomber', 'bilkio.com': 'Bilkio', 'aragonsigloxxi.com': 'Aragón Siglo XXI', 'lujama.com': 'Lujama', 'bighousepisos.com': 'BigHousePisos' })[host(u)] || host(u);
const ext = (url, label, cls = 'ext') => `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label}${ic('ext', 15)}</a>`;
const mobile = matchMedia('(max-width:820px)');

/* ---------- Persistencia ---------- */
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const favs = new Set(store.get('casaZgzFavs', []).map(String));
const comps = new Set(store.get('czCompare', []).map(String));
const hidden = new Set(store.get('czHidden', []).map(String));
const persistSets = () => { store.set('casaZgzFavs', [...favs]); store.set('czCompare', [...comps]); store.set('czHidden', [...hidden]); };
const S = Object.assign({ view: 'grid', wide: false, nomap: false, coll: 'all', chips: [], f: {}, sort: 'score', q: '' }, store.get('czState2', {}));
S.area = null; S.mobileMap = false;
const save = () => store.set('czState2', { view: S.view, wide: S.wide, nomap: S.nomap, sort: S.sort });
try { localStorage.removeItem('czState'); } catch {}

/* ---------- Datos ---------- */
const COND = { 'Obra nueva': 25, 'Reforma integral': 24, 'Seminuevo': 23, 'Reformado': 21, 'Reforma parcial': 17, 'Buen estado': 14, 'Para actualizar': 7 };
const goodOrient = o => /sur|este/i.test(o || '') && !/norte/i.test(o || '');
function images(x) {
  const raw = (x.images || x.previews || []).filter(p => p && p.src && !/\/blur\//.test(p.src));
  const seen = new Set();
  return raw.filter(p => !seen.has(p.src) && seen.add(p.src)).map(p => ({ src: p.src, page: p.url || x.url, kind: p.kind || (x.promo ? 'Render' : 'Foto') }));
}
function evaluate(x) {
  x.km = geo.distance(x.coords);
  x.ppm = x.price / x.size;
  x.imgs = images(x);
  x.drop = x.previous > x.price ? x.previous - x.price : 0;
  x.reno = /^Reform/.test(x.state);
  const loc = (x.nearby ? 12 : 20) + (x.precision === 'Zona' ? 0 : Math.max(0, 10 - Math.round(3 * x.km)));
  x.points = {
    'Ubicación': Math.min(30, loc),
    'Estado': COND[x.state] || 0,
    'Precio': Math.max(0, Math.min(10, Math.round((260000 - x.price) / 11000))) + Math.max(0, Math.min(10, Math.round((4400 - x.ppm) / 240))),
    'Luz y orientación': x.inside ? 0 : (x.outside ? 5 : 0) + (x.light ? 3 : 0) + (goodOrient(x.orientation) ? 2 : 0),
    'Superficie': (x.size >= 75 ? 6 : x.size >= 60 ? 5 : x.size >= 50 ? 3 : 1) + (x.beds >= 3 ? 4 : x.beds >= 2 ? 3 : 1),
    'Extras': Math.min(5, (x.terrace ? 2 : x.balcony ? 1 : 0) + (x.garage ? 2 : 0) + (x.storage ? 1 : 0) + (x.pool ? 2 : x.community ? 1 : 0))
  };
  x.score = Math.max(0, Object.values(x.points).reduce((a, b) => a + b, 0) - (x.inside ? 5 : 0));
  x.text = norm([x.name, x.zone, x.tags, x.promo && META.promos[x.promo]?.name, x.state].join(' '));
  x.saved = favs.has(x.id);
}
const ALL = CASA_LISTINGS.filter(x => x.lift === true && x.price > 0 && x.price <= 250000);
ALL.forEach(evaluate);
const byId = id => ALL.find(x => x.id === id);
const total = x => x.price * (x.promo ? 1.115 : 1.08) + 2000;
const MAX = { 'Ubicación': 30, 'Estado': 25, 'Precio': 20, 'Luz y orientación': 10, 'Superficie': 10, 'Extras': 5 };

/* ---------- Filtros ---------- */
const CHIPS = {
  reno: ['Reformados', x => x.reno || x.state === 'Seminuevo'],
  new: ['Obra nueva', x => !!x.promo],
  garage: ['Con garaje', x => !!x.garage],
  near: ['Cerca de casa', x => x.km <= 1.2],
  urb: ['Urbanizaciones', x => !!(x.pool || x.community)],
  terrace: ['Terraza', x => !!x.terrace],
  drop: ['Bajadas', x => x.drop > 0],
  recent: ['Novedades', x => !!x.added],
  photos: ['Con fotos', x => x.imgs.length > 0]
};
const FEATS = {
  outside: ['Exterior', x => x.outside], terrace: ['Terraza', x => x.terrace], balcony: ['Balcón', x => x.balcony],
  garage: ['Garaje incluido', x => x.garage], garageOpt: ['Garaje opcional', x => x.garageCost > 0], storage: ['Trastero', x => x.storage],
  pool: ['Piscina', x => x.pool], urb: ['Urbanización', x => x.pool || x.community], orient: ['Orientación sur o este', x => goodOrient(x.orientation)],
  light: ['Luminoso (anunciado)', x => x.light], photos: ['Con fotos', x => x.imgs.length > 0], direct: ['Ficha comprobada', x => x.verification === 'Ficha directa'],
  drop: ['Bajada de precio', x => x.drop > 0], recent: ['Novedad', x => x.added], priority: ['Zona prioritaria', x => !x.nearby]
};
const SORTS = {
  score: ['Mejor encaje', (a, b) => b.score - a.score], price: ['Precio más bajo', (a, b) => a.price - b.price], priceD: ['Precio más alto', (a, b) => b.price - a.price],
  size: ['Más superficie', (a, b) => b.size - a.size], ppm: ['Menor €/m²', (a, b) => a.ppm - b.ppm], km: ['Más cerca de Aconcagua', (a, b) => a.km - b.km],
  recent: ['Más recientes', (a, b) => (b.added ? 1 : 0) - (a.added ? 1 : 0)], cond: ['Mejor estado', (a, b) => b.points['Estado'] - a.points['Estado']],
  drop: ['Mayor rebaja', (a, b) => b.drop - a.drop], pics: ['Más fotografías', (a, b) => b.imgs.length - a.imgs.length]
};
function pass(x, f = S.f, chips = S.chips) {
  if (S.coll === 'saved') { if (!favs.has(x.id)) return false; }
  else if (S.coll === 'compare') { if (!comps.has(x.id)) return false; }
  else if (S.coll === 'hidden') { if (!hidden.has(x.id)) return false; }
  else { if (hidden.has(x.id)) return false; if (S.coll === 'pending' && !x.pending) return false; }
  if (S.q && !norm(S.q).split(/\s+/).every(w => x.text.includes(w))) return false;
  if (!chips.every(c => CHIPS[c]?.[1](x))) return false;
  if (f.pmin && x.price < +f.pmin || f.pmax && x.price > +f.pmax) return false;
  if (f.tmax && total(x) > +f.tmax) return false;
  if (f.smin && x.size < +f.smin || f.smax && x.size > +f.smax) return false;
  if (f.umin && !(x.usable >= +f.umin)) return false;
  if (f.beds && x.beds < +f.beds) return false;
  if (f.floor && x.floor < +f.floor) return false;
  if (f.km && x.km > +f.km) return false;
  if (f.state?.length && !f.state.includes(x.state)) return false;
  if (f.zone?.length && !f.zone.includes(x.zone)) return false;
  if (f.feat?.length && !f.feat.every(k => FEATS[k]?.[1](x))) return false;
  if (S.area && !S.area.contains(x.coords)) return false;
  return true;
}
function fcount() { const f = S.f; return ['pmin', 'pmax', 'tmax', 'smin', 'smax', 'umin', 'beds', 'floor', 'km'].filter(k => f[k]).length + (f.state?.length || 0) + (f.zone?.length || 0) + (f.feat?.length || 0); }

/* ---------- Tarjetas ---------- */
function tags(x) {
  const t = [];
  if (x.pending) t.push(['Por confirmar', 'gold']);
  if (x.drop) t.push(['Bajada ' + euro(x.drop), 'clay']);
  if (x.promo) t.push(['Obra nueva', 'olive']);
  else if (x.state === 'Reforma integral') t.push(['Reforma integral', 'olive']);
  else if (x.state === 'Reformado') t.push(['Reformada', '']);
  if (x.added && t.length < 2) t.push(['Nueva', '']);
  if (x.garage && t.length < 2) t.push(['Garaje incluido', '']);
  if ((x.pool || x.community) && t.length < 2) t.push(['Urbanización', '']);
  return t.slice(0, 2).map(([s, c]) => `<span class="tag ${c}">${s}</span>`).join('');
}
function noPhoto(x, small) {
  return `<div class="noph">${ic('camera', small ? 22 : 28, 1.5)}<p>${x.photos ? x.photos + ' fotos en el anuncio' : 'Sin fotos integradas'}</p>${ext(x.url, 'Ver en ' + siteName(x.url), '')}</div>`;
}
function media(x) {
  const n = x.imgs.length;
  const heart = `<button class="heart${favs.has(x.id) ? ' on' : ''}" data-act="fav" data-id="${x.id}" aria-label="${favs.has(x.id) ? 'Quitar de favoritos' : 'Guardar en favoritos'}" aria-pressed="${favs.has(x.id)}">${ic('heart', 24, 2)}</button>`;
  if (!n) return `<div class="ph" data-ph="${x.id}">${noPhoto(x, true)}<div class="tags">${tags(x)}</div>${heart}</div>`;
  const total = x.photos && x.photos > n ? x.photos : n;
  return `<div class="ph" data-ph="${x.id}"><div class="track" data-track="${x.id}">${x.imgs.map((p, i) => `<img src="${esc(p.src)}" alt="${esc(p.kind)} ${i + 1} de ${esc(x.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-i="${i}">`).join('')}</div>
  <div class="tags">${tags(x)}</div>${heart}
  ${n > 1 ? `<button class="nav p" data-act="slide" data-d="-1" data-id="${x.id}" aria-label="Foto anterior">${ic('chevl')}</button><button class="nav n" data-act="slide" data-d="1" data-id="${x.id}" aria-label="Foto siguiente">${ic('chevr')}</button><span class="dots">${x.imgs.slice(0, 8).map((_, i) => `<b class="${i ? '' : 'on'}"></b>`).join('')}</span>` : ''}
  <span class="count">${ic('camera', 13, 2)}<span><span data-c="${x.id}">1</span>/${total}</span></span></div>`;
}
function specs(x) {
  return `<div class="specs"><span>${ic('area', 15)}${x.size} m²</span><span>${ic('bed', 15)}${x.beds} hab.</span><span>${ic('floor', 15)}${floorTxt(x.floor)} planta</span><span>${ic('lift', 15)}Ascensor</span></div>`;
}
function card(x) {
  return `<article class="card" data-act="open" data-id="${x.id}" data-card="${x.id}">${media(x)}
  <div class="cb"><div class="prow"><span class="price">${euro(x.price)}</span>${x.drop ? `<span class="was">${euro(x.previous)}</span>` : ''}<span class="score${x.score >= 70 ? ' hi' : ''}" title="Encaje personal sobre 100">${x.score}</span></div>
  <button class="ttl" data-act="open" data-id="${x.id}">${esc(x.name)}</button>
  <div class="zone">${esc(x.zone)} · ${km(x.km)} de Aconcagua</div>${specs(x)}
  <div class="cfoot"><span class="st">${esc(x.state)}</span>${ext(x.url, siteName(x.url))}
  <button class="ico" data-act="locate" data-id="${x.id}" aria-label="Ver en el mapa" title="Ver en el mapa">${ic('pin', 17)}</button>
  <button class="ico${comps.has(x.id) ? ' on' : ''}" data-act="cmp" data-id="${x.id}" aria-label="${comps.has(x.id) ? 'Quitar del comparador' : 'Añadir al comparador'}" aria-pressed="${comps.has(x.id)}" title="Comparar">${ic('compare', 16)}</button></div></div></article>`;
}
function promoCard(key, units) {
  const p = META.promos[key], x = units[0], min = Math.min(...units.map(u => u.price)), max = Math.max(...units.map(u => u.price));
  const fake = Object.assign({}, x, { id: x.id });
  return `<article class="card" data-act="promo" data-id="${key}" data-card="${units.map(u => u.id).join(' ')}">${media(fake).replace('data-act="fav"', 'data-act="fav"')}
  <div class="cb"><div class="prow"><span class="price">${min === max ? euro(min) : 'desde ' + euro(min)}</span><span class="score${x.score >= 70 ? ' hi' : ''}">${Math.max(...units.map(u => u.score))}</span></div>
  <button class="ttl" data-act="promo" data-id="${key}">${esc(p.name)}</button>
  <div class="zone">${esc(x.zone)} · ${km(x.km)} de Aconcagua</div>
  <div class="specs"><span>${ic('building', 15)}${units.length} ${units.length === 1 ? 'vivienda' : 'viviendas'} en presupuesto</span><span>${ic('area', 15)}${Math.min(...units.map(u => u.size))}–${Math.max(...units.map(u => u.size))} m²</span></div>
  <div class="cfoot"><span class="st">Entrega: ${esc(p.delivery)}</span>${ext(p.url, 'Promoción')}<button class="ico" data-act="locate" data-id="${x.id}" aria-label="Ver en el mapa">${ic('pin', 17)}</button></div></div></article>`;
}

/* ---------- Render principal ---------- */
let visible = [];
const TITLES = { all: 'Pisos cerca de Aconcagua', pending: 'Pendientes de confirmar', saved: 'Tus favoritos', compare: 'Comparar viviendas', hidden: 'Descartadas' };
function render() {
  const sortFn = SORTS[S.sort]?.[1] || SORTS.score[1];
  visible = ALL.filter(x => pass(x)).sort((a, b) => sortFn(a, b) || b.score - a.score || a.price - b.price);
  $('title').textContent = S.coll === 'all' && S.chips.length === 1 ? CHIPS[S.chips[0]][0] : TITLES[S.coll];
  $('count').textContent = visible.length + (visible.length === 1 ? ' vivienda' : ' viviendas') + ' · hasta 250.000 € con ascensor';
  $('fcount').textContent = fcount() || '';
  const nf = S.chips.length + fcount() + (S.q ? 1 : 0);
  $('areaNote').innerHTML = (S.area ? `<div class="areanote"><span>Mostrando solo la zona visible del mapa</span><button data-act="areaoff">Quitar límite</button></div>` : '') + (nf && ['all', 'pending'].includes(S.coll) ? `<div class="areanote"><span>${nf} ${nf === 1 ? 'filtro activo' : 'filtros activos'}: se ocultan ${ALL.filter(x => !hidden.has(x.id)).length - visible.length} viviendas</span><button data-act="clear">Ver todas</button></div>` : '');
  renderChips(); renderNav();
  const cards = $('cards');
  cards.className = 'cards' + (S.view === 'list' && !mobile.matches ? ' list' : '');
  if (S.coll === 'compare') { cards.innerHTML = compareTable(); $('after').innerHTML = ''; geo.set(visible); return; }
  const out = [], grouped = new Map();
  const groupPromos = false;
  for (const x of visible) {
    if (groupPromos && x.promo) { if (!grouped.has(x.promo)) { grouped.set(x.promo, [x]); out.push(['promo', x.promo]); } else grouped.get(x.promo).push(x); continue; }
    out.push(['x', x]);
  }
  cards.innerHTML = out.map(([t, v]) => t === 'promo' ? (grouped.get(v).length > 1 ? promoCard(v, grouped.get(v)) : card(grouped.get(v)[0])) : card(v)).join('') || empty();
  $('after').innerHTML = after();
  watchTracks();
  geo.set(visible);
  layout();
}
function empty() {
  const m = { saved: ['Aún no tienes favoritos', 'Pulsa el corazón de una vivienda para guardarla aquí.'], hidden: ['No has descartado ninguna', 'Las viviendas que ocultes aparecerán aquí para recuperarlas.'], pending: ['Nada pendiente', 'No hay fichas a la espera de confirmar.'] }[S.coll] || ['Sin resultados', 'Prueba a quitar algún filtro o a buscar otra zona.'];
  return `<div class="empty"><h3>${m[0]}</h3><p>${m[1]}</p>${S.coll === 'all' ? `<button class="btn" data-act="clear">Quitar filtros</button>` : `<button class="btn" data-act="coll" data-id="all">Volver a explorar</button>`}</div>`;
}
function after() {
  if (S.coll !== 'all') return '';
  const pend = ALL.filter(x => x.pending && !hidden.has(x.id)).length;
  const showWatch = S.chips.includes('new') || !S.chips.length;
  return `${showWatch && META.watch?.length ? `<div class="group">Promociones sin precio confirmado o fuera de presupuesto</div>${META.watch.map(w => `<div class="promo" style="margin-top:12px"><h3>${esc(w.name)}</h3><p class="fine">${esc(w.zone)}</p><p>${esc(w.info)}</p>${ext(w.url, 'Web de la promotora')}</div>`).join('')}` : ''}
  <div class="group" style="font-size:15px">${pend ? `<button class="ext" data-act="coll" data-id="pending">Ver solo las ${pend} pendientes de confirmar ${ic('chevr', 15)}</button>` : ''}<small><button class="ext" data-act="about">Fuentes y criterios</button> · <button class="ext" data-act="csv">Exportar CSV</button></small></div>
  <p class="fine">Revisión del ${new Date(META.date).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}. La disponibilidad se confirma siempre con el anunciante.</p>`;
}
function renderChips() {
  const explore = ['all', 'pending'].includes(S.coll);
  const pc = k => explore ? ALL.filter(x => pass(x, S.f, [...new Set([...S.chips, k])])).length : '';
  $('chips').innerHTML = Object.entries(CHIPS).map(([k, [t]]) => `<button class="chip${S.chips.includes(k) ? ' on' : ''}" data-act="chip" data-id="${k}" aria-pressed="${S.chips.includes(k)}">${t}${S.chips.includes(k) || !explore ? '' : ` <small>${pc(k)}</small>`}</button>`).join('');
  document.querySelectorAll('.views button').forEach(b => b.classList.toggle('on', b.dataset.v === S.view));
  $('sort').innerHTML = Object.entries(SORTS).map(([k, [t]]) => `<option value="${k}" ${S.sort === k ? 'selected' : ''}>${t}</option>`).join('');
}
function renderNav() {
  const b = (act, id, icon, label, n, on) => `<button class="${on ? 'on' : ''}" data-act="${act}" data-id="${id}">${ic(icon, 20)}<span>${label}</span>${n ? `<span class="badge">${n}</span>` : ''}</button>`;
  $('topnav').innerHTML = b('coll', 'saved', 'heart', 'Favoritos', favs.size, S.coll === 'saved') + b('coll', 'compare', 'compare', 'Comparar', comps.size, S.coll === 'compare') + b('coll', 'hidden', 'eyeoff', 'Descartadas', hidden.size, S.coll === 'hidden');
  $('tabbar').innerHTML = b('coll', 'all', 'search', 'Explorar', 0, ['all', 'pending'].includes(S.coll) && !S.mobileMap) + b('mmap', '', 'map', 'Mapa', 0, S.mobileMap) + b('coll', 'saved', 'heart', 'Favoritos', favs.size, S.coll === 'saved' && !S.mobileMap) + b('coll', 'compare', 'compare', 'Comparar', comps.size, S.coll === 'compare' && !S.mobileMap);
}
function layout() {
  const sp = $('split');
  const mapOnly = mobile.matches ? S.mobileMap : S.view === 'map';
  sp.className = 'split' + (mapOnly ? ' maponly' : '') + (!mobile.matches && !mapOnly && S.nomap ? ' nomap' : '') + (!mobile.matches && S.wide && !mapOnly && !S.nomap ? ' wide' : '');
  $('showmap').hidden = mobile.matches || !S.nomap || mapOnly;
  const w = document.querySelector('[data-act=mapwide]');
  if (w) w.innerHTML = ic(S.wide ? 'shrink' : 'expand');
  geo.invalidate();
}

/* Carrusel dentro de la tarjeta */
const trackObs = new Map();
function watchTracks(root = document) {
  root.querySelectorAll('.track').forEach(t => {
    if (t._w) return; t._w = 1;
    t.addEventListener('scroll', () => {
      const i = Math.round(t.scrollLeft / t.clientWidth), id = t.dataset.track;
      const c = t.parentNode.querySelector(`[data-c="${id}"]`); if (c) c.textContent = i + 1;
      t.parentNode.querySelectorAll('.dots b').forEach((d, j) => d.classList.toggle('on', j === Math.min(i, 7)));
      const nx = t.children[i + 1]; if (nx && nx.loading === 'lazy') nx.loading = 'eager';
    }, { passive: true });
  });
}
document.addEventListener('error', e => {
  const img = e.target; if (img.tagName !== 'IMG') return;
  const ph = img.closest('[data-ph]'); const x = ph && byId(ph.dataset.ph);
  if (x) {
    x.imgs = x.imgs.filter(p => p.src !== img.getAttribute('src'));
    document.querySelectorAll(`[data-ph="${x.id}"]`).forEach(el => { const n = document.createElement('div'); n.innerHTML = media(x); el.replaceWith(n.firstElementChild); });
    watchTracks();
  } else if (img.closest('.gal,.similar,.mapcard,.ctable')) img.style.visibility = 'hidden';
}, true);

/* ---------- Diálogos ---------- */
const sheet = $('sheet');
let back = null;
function open(title, body, foot = '', cls = '') {
  sheet.className = cls;
  sheet.innerHTML = `<div class="sh"><h2 id="sheetTitle">${title}</h2><button class="ico" data-act="close" aria-label="Cerrar">${ic('x')}</button></div><div class="sb">${body}</div>${foot ? `<div class="sf">${foot}</div>` : ''}`;
  if (!sheet.open) { back = document.activeElement; sheet.showModal(); }
  sheet.querySelector('.sb').scrollTop = 0;
}
function closeSheet() { if (sheet.open) sheet.close(); if (location.hash.startsWith('#p')) history.replaceState(null, '', location.pathname + location.search); back?.focus?.({ preventScroll: true }); }
sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });
sheet.addEventListener('close', () => { if (location.hash.startsWith('#p')) history.replaceState(null, '', location.pathname + location.search); });

const yes = v => v === true ? 'Sí' : v === false ? 'No' : null;
function fact(label, v) { return `<div class="${v == null ? 'unk' : ''}">${label}<b>${v == null ? 'Sin confirmar' : esc(v)}</b></div>`; }
function questions(x) {
  const q = [];
  if (!x.orientation) q.push('¿Qué orientación tienen el salón y los dormitorios?');
  if (x.outside == null && !x.inside) q.push('¿Es exterior? ¿A qué calle dan las ventanas?');
  if (x.garage == null && !x.garageCost) q.push('¿Hay plaza de garaje incluida o en venta aparte?');
  if (x.storage == null) q.push('¿Tiene trastero?');
  if (!x.community) q.push('¿Cuánto son los gastos de comunidad y el IBI?');
  q.push('¿El ascensor llega a cota cero, sin escalones desde la calle?');
  if (x.reno) q.push('¿Qué incluyó la reforma y en qué año se hizo? ¿Se cambiaron instalaciones eléctricas y fontanería?');
  if (x.promo) q.push('¿Precio final con IVA, garaje y trastero? ¿Calendario de pagos y aval de las cantidades entregadas?');
  else q.push('¿Hay derramas aprobadas o previstas en la comunidad? ¿Está libre de cargas?');
  q.push('¿Certificado energético y tipo de calefacción?');
  return q;
}
function visit(x) {
  const v = ['Luz natural a distintas horas, sobre todo por la tarde', 'Ruido de tráfico con las ventanas cerradas', 'Humedades en techos, esquinas y baños', 'Estado de ventanas, persianas y aislamiento', 'Presión del agua y estado del cuadro eléctrico', 'Portal, ascensor y zonas comunes'];
  if (x.floor >= 7) v.push('Calor en verano en planta alta y protección solar');
  if (x.floor <= 1) v.push('Privacidad y seguridad en planta baja');
  if (x.promo) v.push('Visita la parcela y compara la memoria de calidades con otras promociones');
  return v;
}
function doubts(x) {
  const d = [];
  if (x.pending) d.push(x.pending);
  if (x.precision !== 'Dirección') d.push(`La ubicación es aproximada (${x.precision === 'Zona' ? 'barrio' : 'calle'}); el portal no publica el número.`);
  if (x.verification !== 'Ficha directa') d.push('Ficha localizada a través de un buscador; la disponibilidad no se ha comprobado en la página del anuncio.');
  if (x.imageNotice) d.push('El portal indica que alguna imagen puede estar editada con IA.');
  if (x.promo) d.push('Las imágenes de la promoción son renders: no muestran el acabado final.');
  if (x.state === 'Buen estado') d.push('«Buen estado» es la valoración del anunciante; no garantiza que no haga falta reforma.');
  return d;
}
function gallery(x) {
  const n = x.imgs.length;
  if (!n) return `<div class="gal one">${noPhoto(x)}</div>`;
  const shown = x.imgs.slice(0, 3);
  return `<div class="gal${n === 1 ? ' one' : n === 2 ? ' two' : ''}">${shown.map((p, i) => `<button data-act="lb" data-id="${x.id}" data-i="${i}" aria-label="Ampliar imagen ${i + 1}"><img src="${esc(p.src)}" alt="${esc(p.kind)} de ${esc(x.name)}" referrerpolicy="no-referrer">${i === 0 ? `<span class="kind">${p.kind}</span>` : ''}${i === shown.length - 1 ? `<span class="all">${ic('zoom', 14)}${n > 1 ? 'Ver las ' + n : 'Ampliar'}${x.photos > n ? ' · ' + x.photos + ' en el anuncio' : ''}</span>` : ''}</button>`).join('')}</div>`;
}
function similar(x) {
  const pool = ALL.filter(o => o !== x && !hidden.has(o.id) && !o.pending && (!x.promo || o.promo !== x.promo));
  const near = pool.map(o => [o, Math.abs(o.price - x.price) / 50000 + Math.hypot(o.coords[0] - x.coords[0], o.coords[1] - x.coords[1]) * 60 - o.score / 60]).sort((a, b) => a[1] - b[1]).slice(0, 4).map(a => a[0]);
  return `<div class="similar">${near.map(o => `<button data-act="open" data-id="${o.id}">${o.imgs[0] ? `<img src="${esc(o.imgs[0].src)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : `<div class="sx noph" style="height:auto">${ic('camera', 20, 1.5)}</div>`}<span><b>${euro(o.price)}</b><br>${esc(o.name)} · ${o.size} m²</span></button>`).join('')}</div>`;
}
function mortgage(x) {
  return `<div class="fields" id="mf">
  <label>Precio<input type="number" id="m_p" value="${x.price}" min="0" step="1000"></label>
  <label>Ahorro aportado<input type="number" id="m_c" value="${Math.round(x.price * .3 / 1000) * 1000}" min="0" step="1000"></label>
  <label>Interés anual %<input type="number" id="m_r" value="3" min="0" step=".05"></label>
  <label>Plazo (años)<input type="number" id="m_y" value="30" min="5" max="40"></label></div>
  <div class="sim" id="m_out" aria-live="polite"></div>
  <p class="fine">${x.promo ? 'Obra nueva: IVA 10 % y AJD 1,5 %.' : 'Segunda mano: ITP 8 % en Aragón (puede haber tipos reducidos).'} Se suman 2.000 € de notaría, registro y gestoría. El ahorro cubre primero los impuestos y gastos. Es una estimación, no una oferta de financiación.</p>`;
}
function calcMortgage(x) {
  const v = k => +($(k)?.value || 0);
  const price = v('m_p'), tax = price * (x.promo ? .115 : .08), other = 2000, need = price + tax + other;
  const loan = Math.max(0, need - v('m_c')), n = v('m_y') * 12, i = v('m_r') / 1200;
  const pay = n ? (i ? loan * i / (1 - (1 + i) ** -n) : loan / n) : 0;
  $('m_out').innerHTML = `<div class="row"><span>Cuota mensual estimada</span><span class="big">${euro(pay)}</span></div>
  <div class="row"><span>Impuestos</span><b>${euro(tax)}</b></div><div class="row"><span>Total con gastos</span><b>${euro(need)}</b></div>
  <div class="row"><span>Préstamo</span><b>${euro(loan)} · ${price ? Math.round(loan / price * 100) : 0} % del precio</b></div>${loan > price * .8 ? '<p class="fine" style="color:var(--clay)">Los bancos suelen financiar hasta el 80 % del valor de tasación.</p>' : ''}`;
}
function detail(x) {
  const p = META.promos[x.promo];
  history.replaceState(null, '', '#p' + x.id);
  const srcs = [[x.url, siteName(x.url)], ...(x.previews || []).filter(v => v.url && v.url !== x.url).map(v => [v.url, siteName(v.url)]), ...(p ? [[p.url, 'Web de la promoción']] : []), ...(x.video ? [[x.video, 'Vídeo']] : [])];
  const uniq = [...new Map(srcs.map(s => [s[0], s])).values()];
  open(esc(x.name), `${gallery(x)}
  <div class="dgrid"><div>
    ${x.pending ? `<p class="warn">${esc(x.pending)}</p>` : ''}
    <div class="dprice">${euro(x.price)}</div>
    <p class="dsub">${x.drop ? `<s>${euro(x.previous)}</s> · bajada de ${euro(x.drop)} · ` : ''}${euro(x.ppm)}/m² · ${esc(x.zone)} · ${km(x.km)} de Aconcagua en línea recta</p>
    ${specs(x)}
    <div class="facts">${fact('Estado', x.state)}${fact('Superficie', x.size + ' m² construidos')}${fact('Superficie útil', x.usable ? String(x.usable).replace('.', ',') + ' m²' : null)}${fact('Dormitorios', x.beds)}${fact('Planta', floorTxt(x.floor) + (x.floor ? ' planta' : ''))}${fact('Ascensor', 'Sí')}${fact('Exterior', x.inside ? 'Interior' : yes(x.outside))}${fact('Orientación', x.orientation || null)}${fact('Luminosidad', x.light ? 'Anunciada' : null)}${fact('Terraza', yes(x.terrace))}${fact('Balcón', yes(x.balcony))}${fact('Garaje', x.garageCost ? 'Opcional · ' + euro(x.garageCost) : x.garage ? 'Incluido' : yes(x.garage))}${fact('Trastero', yes(x.storage))}${fact('Piscina', yes(x.pool))}${fact('Comunidad', typeof x.community === 'number' ? euro(x.community) + '/mes' : x.community ? 'Zonas comunes' : null)}${fact('Ubicación', x.precision === 'Dirección' ? 'Dirección publicada' : x.precision === 'Calle' ? 'Calle aproximada' : 'Barrio aproximado')}</div>
    <div class="pros"><div><h4>Por qué puede interesarte</h4><p>${esc(x.pro)}</p></div><div><h4>Inconvenientes</h4><p>${esc(x.con)}</p></div></div>
    ${p ? `<div class="sec"><h3>${esc(p.name)}</h3><p>${esc(p.agency)} · entrega prevista: <b>${esc(p.delivery)}</b></p><p>${esc(p.info)}</p><button class="btn" data-act="promo" data-id="${x.promo}">Ver todas las tipologías</button></div>` : ''}
    <div class="sec"><h3>Qué preguntar al anunciante</h3><ul>${questions(x).map(q => `<li>${q}</li>`).join('')}</ul></div>
    <div class="sec"><h3>Qué revisar en la visita</h3><ul>${visit(x).map(q => `<li>${q}</li>`).join('')}</ul></div>
    ${doubts(x).length ? `<div class="sec"><h3>Incertidumbres del anuncio</h3><ul>${doubts(x).map(q => `<li>${esc(q)}</li>`).join('')}</ul></div>` : ''}
    <div class="sec"><h3>Encaje personal · ${x.score}/100</h3><div class="bars">${Object.entries(x.points).map(([k, v]) => `<p><span>${k}</span><i><b style="width:${v / MAX[k] * 100}%"></b></i><span>${v}/${MAX[k]}</span></p>`).join('')}</div>
    <p class="fine">Estimación propia a partir de los datos publicados. Los datos sin confirmar no suman puntos${x.inside ? ' y las viviendas interiores restan 5' : ''}.</p></div>
    <div class="sec"><h3>Gastos e hipoteca</h3>${mortgage(x)}</div>
    <div class="sec"><h3>Parecidas</h3>${similar(x)}</div>
  </div>
  <aside class="aside">
    ${ext(x.url, 'Ver anuncio en ' + siteName(x.url), 'btn pri')}
    <button class="btn" data-act="locate" data-id="${x.id}">${ic('pin')}Ver en el mapa</button>
    <button class="btn" data-act="fav" data-id="${x.id}">${ic('heart')}${favs.has(x.id) ? 'Quitar de favoritos' : 'Guardar'}</button>
    <button class="btn" data-act="cmp" data-id="${x.id}">${ic('compare')}${comps.has(x.id) ? 'Quitar del comparador' : 'Comparar'}</button>
    <button class="btn" data-act="share" data-id="${x.id}">${ic('share')}Compartir</button>
    <button class="btn" data-act="hide" data-id="${x.id}">${ic('eyeoff')}${hidden.has(x.id) ? 'Recuperar' : 'Descartar'}</button>
    <div class="row" style="margin-top:6px"><span>Total estimado</span><b>${euro(total(x))}</b></div>
    <div class="row"><span>${x.promo ? 'Con IVA' : 'ITP'}</span><b>${euro(x.price * (x.promo ? 1.1 : .08))}</b></div>
    <p class="fine" style="margin:8px 0 0"><b>Fuentes</b></p><div class="links">${uniq.map(([u, n]) => ext(u, n)).join('')}</div>
    <p class="fine">${esc(x.verification)} · comprobado el ${new Date(x.review || META.date).toLocaleDateString('es-ES')}${x.photos ? ` · ${x.photos} fotos en el anuncio` : ''}</p>
  </aside></div>`);
  sheet.querySelectorAll('#mf input').forEach(i => i.oninput = () => calcMortgage(x));
  calcMortgage(x);
}
function promoSheet(key) {
  const p = META.promos[key], units = ALL.filter(u => u.promo === key).sort((a, b) => a.price - b.price), x = units[0];
  open(esc(p.name), `${gallery(x)}<p><b>${esc(p.agency)}</b> · entrega prevista: ${esc(p.delivery)}</p><p>${esc(p.info)}</p>
  <div class="sec"><h3>Tipologías dentro del presupuesto</h3><div class="ctable"><table><thead><tr><th>Precio</th><th>Con IVA</th><th>m²</th><th>Útiles</th><th>Dorm.</th><th>Planta</th><th>Extras</th><th></th></tr></thead><tbody>
  ${units.map(u => `<tr><td><b>${euro(u.price)}</b></td><td>${euro(u.price * 1.1)}</td><td>${u.size}</td><td>${u.usable ? String(u.usable).replace('.', ',') : '–'}</td><td>${u.beds}</td><td>${floorTxt(u.floor)}</td><td>${[u.terrace && 'Terraza', u.storage && 'Trastero', u.garage && 'Garaje', u.pool && 'Piscina'].filter(Boolean).join(', ') || '–'}</td><td><button class="ext" data-act="open" data-id="${u.id}">Ficha ${ic('chevr', 14)}</button></td></tr>`).join('')}</tbody></table></div>
  <p class="fine">Precios anunciados antes de impuestos. Las imágenes son renders de la promotora.</p></div>`, ext(p.url, 'Web oficial de la promoción', 'btn pri'));
}
function compareTable() {
  const list = visible;
  if (!list.length) return empty().replace('Sin resultados', 'Nada que comparar').replace('Prueba a quitar algún filtro o a buscar otra zona.', 'Pulsa el icono de dos columnas en las viviendas que quieras comparar.');
  const best = (fn, dir) => { const vals = list.map(fn); const b = dir > 0 ? Math.max(...vals) : Math.min(...vals); return v => v === b && list.length > 1 ? ' class="best"' : ''; };
  const rows = [
    ['Precio', x => x.price, -1, x => euro(x.price)], ['Total con gastos', x => total(x), -1, x => euro(total(x))], ['€/m²', x => x.ppm, -1, x => euro(x.ppm)],
    ['Superficie', x => x.size, 1, x => x.size + ' m²'], ['Dormitorios', x => x.beds, 1, x => x.beds], ['Planta', x => x.floor, 1, x => floorTxt(x.floor)],
    ['Distancia a Aconcagua', x => x.km, -1, x => km(x.km)], ['Encaje', x => x.score, 1, x => x.score + '/100'],
    ['Estado', null, 0, x => esc(x.state)], ['Exterior', null, 0, x => x.inside ? 'Interior' : yes(x.outside) || '–'], ['Terraza / balcón', null, 0, x => x.terrace ? 'Terraza' : x.balcony ? 'Balcón' : '–'],
    ['Garaje', null, 0, x => x.garage ? 'Incluido' : x.garageCost ? 'Opcional ' + euro(x.garageCost) : '–'], ['A favor', null, 0, x => esc(x.pro)], ['A revisar', null, 0, x => esc(x.con)]
  ];
  return `<div class="ctable" style="grid-column:1/-1"><table><thead><tr><th></th>${list.map(x => `<td>${x.imgs[0] ? `<img src="${esc(x.imgs[0].src)}" alt="" referrerpolicy="no-referrer">` : `<div class="noph" style="aspect-ratio:4/3;border-radius:8px;margin-bottom:6px">${ic('camera', 20, 1.5)}</div>`}<button class="ttl" data-act="open" data-id="${x.id}">${esc(x.name)}</button><br><button class="ext" data-act="cmp" data-id="${x.id}">Quitar</button></td>`).join('')}</tr></thead><tbody>
  ${rows.map(([l, fn, dir, show]) => { const b = fn ? best(fn, dir) : () => ''; return `<tr><th>${l}</th>${list.map(x => `<td${fn ? b(fn(x)) : ''}>${show(x)}</td>`).join('')}</tr>`; }).join('')}</tbody></table></div>`;
}
function filterSheet() {
  const f = S.f, chk = (name, val, label, arr) => `<label><input type="checkbox" name="${name}" value="${esc(val)}" ${(arr || []).includes(val) ? 'checked' : ''}><span>${label}</span></label>`;
  const radio = (name, val, label) => `<label><input type="radio" name="${name}" value="${val}" ${String(f[name] || '') === String(val) ? 'checked' : ''}><span>${label}</span></label>`;
  const zones = [...new Set(ALL.map(x => x.zone))].sort();
  open('Filtros', `<form id="ff">
  <div class="fsec"><h3>Precio</h3><div class="range"><label class="fields"><span class="fine">Mínimo €</span><input type="number" name="pmin" min="0" step="5000" value="${f.pmin || ''}" placeholder="Sin mínimo"></label><label class="fields"><span class="fine">Máximo €</span><input type="number" name="pmax" min="0" max="250000" step="5000" value="${f.pmax || ''}" placeholder="250.000"></label></div>
  <div class="range" style="margin-top:10px"><label class="fields"><span class="fine">Total con impuestos y gastos, máx. €</span><input type="number" name="tmax" min="0" step="5000" value="${f.tmax || ''}" placeholder="Sin límite"></label></div></div>
  <div class="fsec"><h3>Superficie</h3><div class="range"><label class="fields"><span class="fine">Mínima m²</span><input type="number" name="smin" min="0" value="${f.smin || ''}" placeholder="Sin mínimo"></label><label class="fields"><span class="fine">Máxima m²</span><input type="number" name="smax" min="0" value="${f.smax || ''}" placeholder="Sin máximo"></label></div>
  <div class="range" style="margin-top:10px"><label class="fields"><span class="fine">Útil mínima m²</span><input type="number" name="umin" min="0" value="${f.umin || ''}" placeholder="Sin mínimo"></label></div></div>
  <div class="fsec"><h3>Dormitorios</h3><div class="opts">${radio('beds', '', 'Todos')}${[1, 2, 3, 4].map(n => radio('beds', n, n + '+')).join('')}</div></div>
  <div class="fsec"><h3>Planta</h3><div class="opts">${radio('floor', '', 'Cualquiera')}${[1, 2, 4, 6].map(n => radio('floor', n, 'Desde ' + n + 'ª')).join('')}</div></div>
  <div class="fsec"><h3>Distancia a Aconcagua</h3><div class="opts">${radio('km', '', 'Sin límite')}${[.5, 1, 2, 3].map(n => radio('km', n, 'Hasta ' + km(n))).join('')}</div></div>
  <div class="fsec"><h3>Estado</h3><div class="opts">${Object.keys(COND).concat('Estado por confirmar').map(s => chk('state', s, s, f.state)).join('')}</div></div>
  <div class="fsec"><h3>Características</h3><div class="opts">${Object.entries(FEATS).map(([k, [t]]) => chk('feat', k, t, f.feat)).join('')}</div></div>
  <div class="fsec"><h3>Zona</h3><div class="opts">${zones.map(z => chk('zone', z, z, f.zone)).join('')}</div></div>
  </form>`, `<button class="btn" data-act="fclear">Limpiar</button><button class="btn pri" data-act="fapply" id="fapply">Ver viviendas</button>`, 'bottom');
  const form = $('ff');
  const read = () => { const d = new FormData(form), o = {}; for (const [k, v] of d) { if (!v) continue; if (['state', 'zone', 'feat'].includes(k)) (o[k] = o[k] || []).push(v); else o[k] = v; } return o; };
  const upd = () => { const n = ALL.filter(x => pass(x, read())).length; $('fapply').textContent = n ? `Ver ${n} ${n === 1 ? 'vivienda' : 'viviendas'}` : 'Sin resultados'; };
  form.oninput = upd; form.onsubmit = e => e.preventDefault(); upd();
  sheet._read = read;
}
function about() {
  open('Fuentes y criterios', `<p>Revisión del ${new Date(META.date).toLocaleDateString('es-ES')}. La selección exige ascensor anunciado y precio de hasta 250.000 € antes de impuestos, en Zaragoza capital.</p>
  <div class="sec"><h3>Verificación</h3><ul><li><b>Ficha directa</b>: se abrió la página del anuncio y coincidían precio, superficie y ascensor.</li><li><b>Índice reciente</b>: el anuncio aparece en un buscador en las últimas semanas, pero su página no se pudo abrir.</li><li><b>Pendiente</b>: falta confirmar algún dato clave; están en una lista aparte.</li></ul><p>Un error 403 de un portal no significa que la vivienda esté vendida.</p></div>
  <div class="sec"><h3>Fotos</h3><p>Solo se integran imágenes de previsualización públicas del propio anuncio o material comercial de la promotora. Los portales no permiten reutilizar sus galerías completas, así que cada ficha enlaza a la galería original. Nunca se muestran fotos de otra vivienda ni mapas en su lugar.</p></div>
  <div class="sec"><h3>Mapa</h3><p>Cartografía © OpenStreetMap. Las capas de parques, tranvía, salud, supermercados y campus se cargan desde OpenStreetMap (Overpass) solo al activarlas. Las distancias son en línea recta a una referencia central de la calle Aconcagua. Los marcadores con borde discontinuo tienen ubicación aproximada por barrio; las ubicaciones no se desplazan, las viviendas del mismo edificio se despliegan al pulsar.</p></div>
  <div class="sec"><h3>Puntuación sobre 100</h3><p>Ubicación 30 · Estado 25 · Precio 20 · Luz y orientación 10 · Superficie 10 · Extras 5. Los datos desconocidos no suman.</p></div>
  <div class="sec"><h3>Fichas archivadas (${META.archive.length})</h3><ul>${META.archive.map(a => `<li><b>${esc(a.name)}</b>: ${esc(a.reason)} ${a.url ? ext(a.url, 'Referencia') : ''}</li>`).join('')}</ul></div>
  <p class="fine">Favoritos, comparador y descartes se guardan solo en este navegador.</p>`);
}
function csv() {
  const cols = { name: 'Vivienda', zone: 'Zona', price: 'Precio', size: 'm²', usable: 'm² útiles', beds: 'Dormitorios', floor: 'Planta', state: 'Estado', outside: 'Exterior', terrace: 'Terraza', garage: 'Garaje', storage: 'Trastero', pool: 'Piscina', km: 'Km a Aconcagua', score: 'Encaje', verification: 'Verificación', review: 'Revisión', url: 'Anuncio' };
  const rows = [Object.values(cols), ...visible.map(x => Object.keys(cols).map(k => k === 'km' ? x.km.toFixed(2).replace('.', ',') : typeof x[k] === 'boolean' ? (x[k] ? 'Sí' : 'No') : x[k] ?? ''))];
  const a = document.createElement('a'); a.download = 'casa-zaragoza.csv';
  a.href = URL.createObjectURL(new Blob(['﻿' + rows.map(r => r.map(s => '"' + String(s).replaceAll('"', '""') + '"').join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}

/* ---------- Visor de fotos ---------- */
const lb = $('lightbox'); let lbx = null, lbi = 0;
function lightbox(x, i) {
  lbx = x; lbi = i;
  lb.innerHTML = `<div class="lbh"><span id="lbc"></span>${ext(x.imgs[i]?.page || x.url, 'Galería original', 'ext" style="color:#fff')}<button data-act="lbclose" aria-label="Cerrar">${ic('x', 22)}</button></div>
  <div class="lbs" id="lbs"><img id="lbimg" alt="" referrerpolicy="no-referrer">${x.imgs.length > 1 ? `<button class="lbn p" data-act="lbgo" data-d="-1" aria-label="Anterior">${ic('chevl', 24)}</button><button class="lbn n" data-act="lbgo" data-d="1" aria-label="Siguiente">${ic('chevr', 24)}</button>` : ''}</div>
  ${x.imgs.length > 1 ? `<div class="lbt">${x.imgs.map((p, j) => `<button data-act="lbgo" data-i="${j}" aria-label="Imagen ${j + 1}"><img src="${esc(p.src)}" alt="" loading="lazy" referrerpolicy="no-referrer"></button>`).join('')}</div>` : ''}`;
  if (!lb.open) lb.showModal();
  lbShow();
}
function lbShow() {
  const n = lbx.imgs.length; lbi = (lbi + n) % n;
  const img = $('lbimg'); img.classList.remove('z'); img.src = lbx.imgs[lbi].src; img.alt = lbx.imgs[lbi].kind + ' ' + (lbi + 1) + ' de ' + lbx.name;
  $('lbc').textContent = `${lbi + 1} / ${n} · ${lbx.imgs[lbi].kind}`;
  lb.querySelectorAll('.lbt button').forEach((b, j) => b.classList.toggle('on', j === lbi));
  if (n > 1) { const pre = new Image(); pre.referrerPolicy = 'no-referrer'; pre.src = lbx.imgs[(lbi + 1) % n].src; }
}
lb.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { lbi++; lbShow(); } if (e.key === 'ArrowLeft') { lbi--; lbShow(); } });
lb.addEventListener('click', e => {
  const img = e.target.closest('#lbimg'); if (!img) return;
  const r = img.getBoundingClientRect(); img.style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`; img.classList.toggle('z');
});
let tx = null;
lb.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
lb.addEventListener('touchend', e => { if (tx == null || !lbx) return; const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50 && !$('lbimg').classList.contains('z')) { lbi += d < 0 ? 1 : -1; lbShow(); } tx = null; }, { passive: true });

/* ---------- Mapa ---------- */
function mapCard(x) {
  const mc = $('mapcard');
  if (!x) { mc.hidden = true; return; }
  mc.hidden = false;
  mc.dataset.act = 'open'; mc.dataset.id = x.id;
  mc.innerHTML = `<div class="mi">${x.imgs[0] ? `<img src="${esc(x.imgs[0].src)}" alt="" referrerpolicy="no-referrer">` : `<div class="noph" style="height:100%">${ic('camera', 22, 1.5)}</div>`}</div>
  <div class="cb"><span class="price">${euro(x.price)}</span><b class="ttl" style="font-size:14px">${esc(x.name)}</b><span class="zone" style="font-size:13px">${x.size} m² · ${x.beds} hab. · ${floorTxt(x.floor)} planta · ${km(x.km)}</span><span class="more">Ver ficha</span></div>
  <button class="x" data-act="mcclose" aria-label="Cerrar">${ic('x', 18)}</button>`;
}
function highlightCard(id, scroll) {
  document.querySelectorAll('.card.hl').forEach(c => c.classList.remove('hl'));
  if (!id) return;
  const c = [...document.querySelectorAll('[data-card]')].find(el => el.dataset.card.split(' ').includes(id));
  if (c) { c.classList.add('hl'); if (scroll && !mobile.matches && S.view !== 'map') c.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
}
geo.on('select', (id, from) => {
  const x = byId(id);
  if (!x) { mapCard(null); geo.select(''); highlightCard(''); return; }
  highlightCard(id, from === 'marker');
  mapCard(x);
});
geo.on('move', () => { if (S.coll !== 'compare') $('areaBtn').hidden = false; });
function layerPanel() {
  const lp = $('layerpanel');
  if (!lp.hidden) { lp.hidden = true; return; }
  const L1 = [['zones', 'Barrios de referencia'], ['rings', 'Radios 500 m, 1, 2 y 3 km'], ['parks', 'Parques y jardines'], ['tram', 'Tranvía'], ['health', 'Centros sanitarios'], ['shops', 'Supermercados'], ['campus', 'Campus universitarios']];
  lp.innerHTML = `<h4>Mapa base</h4><select id="basesel" style="width:100%;height:36px;border:1px solid var(--line2);border-radius:8px;margin-bottom:10px"><option value="voyager">Suave</option><option value="positron">Claro</option><option value="osm">Color original</option></select>
  <h4>Capas</h4>${L1.map(([k, t]) => `<label><input type="checkbox" data-layer="${k}" ${geo.active(k) ? 'checked' : ''}>${t}</label>`).join('')}<p class="fine">Las capas de servicios se cargan desde OpenStreetMap al activarlas.</p>`;
  lp.hidden = false;
  $('basesel').onchange = e => geo.baseLayer(e.target.value);
  lp.querySelectorAll('[data-layer]').forEach(c => c.onchange = async () => {
    try { await geo.toggle(c.dataset.layer, c.checked); } catch { c.checked = false; toast('No se pudo cargar la capa. Inténtalo de nuevo en un momento.'); }
  });
}

/* ---------- Acciones ---------- */
let tt;
function toast(t) { const el = $('toast'); el.textContent = t; el.hidden = false; clearTimeout(tt); tt = setTimeout(() => el.hidden = true, 2800); }
function setColl(c) { S.coll = c; S.area = null; S.mobileMap = false; if (sheet.open) closeSheet(); save(); render(); $('results').scrollTop = 0; if (mobile.matches) scrollTo(0, 0); }
function refreshOpen(x) { if (sheet.open && location.hash === '#p' + x.id) { const st = sheet.querySelector('.sb').scrollTop; detail(x); sheet.querySelector('.sb').scrollTop = st; } }

document.addEventListener('click', async e => {
  if (e.target.closest('a')) return;
  const el = e.target.closest('[data-act]'); if (!el) return;
  const { act, id } = el.dataset, x = byId(id);
  switch (act) {
    case 'open': if (x) detail(x); break;
    case 'promo': if (sheet.open) closeSheet(); promoSheet(id); break;
    case 'fav': favs.has(id) ? favs.delete(id) : favs.add(id); x.saved = favs.has(id); persistSets(); geo.refresh(x); render(); refreshOpen(x); toast(favs.has(id) ? 'Guardada en favoritos' : 'Quitada de favoritos'); break;
    case 'cmp': comps.has(id) ? comps.delete(id) : comps.add(id); persistSets(); render(); refreshOpen(x); toast(comps.has(id) ? `En el comparador (${comps.size})` : 'Quitada del comparador'); break;
    case 'hide': hidden.has(id) ? hidden.delete(id) : hidden.add(id); persistSets(); closeSheet(); render(); toast(hidden.has(id) ? 'Descartada. Puedes recuperarla en «Descartadas».' : 'Recuperada'); break;
    case 'slide': { const t = document.querySelector(`[data-track="${id}"]`); t?.scrollBy({ left: el.dataset.d * t.clientWidth, behavior: 'smooth' }); break; }
    case 'lb': lightbox(x, +el.dataset.i || 0); break;
    case 'lbgo': lbi = el.dataset.i != null ? +el.dataset.i : lbi + +el.dataset.d; lbShow(); break;
    case 'lbclose': lb.close(); break;
    case 'close': closeSheet(); break;
    case 'chip': S.chips = S.chips.includes(id) ? S.chips.filter(c => c !== id) : [...S.chips, id]; if (!['all', 'pending'].includes(S.coll)) S.coll = 'all'; save(); render(); break;
    case 'coll': setColl(id === S.coll && id !== 'all' ? 'all' : id); break;
    case 'clear': S.chips = []; S.f = {}; S.q = ''; $('q').value = ''; S.area = null; save(); render(); break;
    case 'filters': filterSheet(); break;
    case 'fapply': S.f = sheet._read(); save(); closeSheet(); render(); break;
    case 'fclear': S.f = {}; save(); closeSheet(); render(); break;
    case 'view': S.view = el.dataset.v; if (S.view === 'map') S.nomap = false; save(); render(); break;
    case 'mapwide': S.wide = !S.wide; if (S.view === 'map') S.view = 'grid'; save(); layout(); break;
    case 'mapfit': geo.fit(); break;
    case 'maphide': S.nomap = true; S.wide = false; save(); layout(); break;
    case 'mapshow': S.nomap = false; if (S.view === 'map') S.view = 'grid'; save(); layout(); break;
    case 'layers': layerPanel(); break;
    case 'mmap': S.mobileMap = !S.mobileMap; renderNav(); layout(); if (S.mobileMap) geo.invalidate(true); break;
    case 'area': S.area = geo.bounds(); $('areaBtn').hidden = true; render(); break;
    case 'areaoff': S.area = null; render(); break;
    case 'mcclose': e.stopPropagation(); mapCard(null); geo.select(''); highlightCard(''); break;
    case 'locate':
      if (sheet.open) closeSheet();
      if (mobile.matches) { S.mobileMap = true; renderNav(); layout(); } else if (S.nomap) { S.nomap = false; save(); layout(); }
      setTimeout(() => { geo.focus(x); mapCard(x); highlightCard(x.id); }, 80);
      break;
    case 'share': {
      const url = location.href.split('#')[0] + '#p' + id;
      try { if (navigator.share) await navigator.share({ title: x.name, url }); else { await navigator.clipboard.writeText(url); toast('Enlace copiado'); } } catch (err) { if (err.name !== 'AbortError') toast('No se pudo compartir'); }
      break;
    }
    case 'about': about(); break;
    case 'csv': csv(); break;
  }
});
$('cards').addEventListener('mouseover', e => { const c = e.target.closest('[data-card]'); geo.highlight(c ? c.dataset.card.split(' ')[0] : ''); });
$('cards').addEventListener('mouseleave', () => geo.highlight(''));
$('cards').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('.card')) e.target.click(); });
let qt; $('q').value = S.q;
$('q').addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(() => { S.q = $('q').value.trim(); save(); render(); }, 120); });
$('sort').onchange = e => { S.sort = e.target.value; save(); render(); };
mobile.addEventListener('change', () => { S.mobileMap = false; render(); });
document.addEventListener('keydown', e => { if (e.key === '/' && !e.target.matches('input,select,textarea')) { e.preventDefault(); $('q').focus(); } });
function fromHash() { const m = location.hash.match(/^#p(.+)$/); const x = m && byId(m[1]); if (x) detail(x); if (location.hash === '#mapa') { if (mobile.matches) S.mobileMap = true; else S.view = 'map'; render(); } }
window.addEventListener('hashchange', fromHash);

/* ---------- Arranque ---------- */
function start() {
  const ok = geo.init();
  if (!ok) $('map').innerHTML = '<p style="padding:24px;color:#5C6254">No se ha podido cargar el mapa. Revisa la conexión y recarga la página.</p>';
  render();
  if (ok && !store.get('czMap', null) && !mobile.matches) geo.fit();
  fromHash();
}
start();

'use strict';
// Mapa con Leaflet + Leaflet.markercluster. Teselas CARTO (datos © OpenStreetMap).
const geo = (() => {
  const ORIGIN = CASA_META.origin;            // Referencia central de la calle Aconcagua
  const R = 6371;
  const rad = d => d * Math.PI / 180;
  function distance([lat, lon]) {
    const dLat = rad(lat - ORIGIN[0]), dLon = rad(lon - ORIGIN[1]);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(ORIGIN[0])) * Math.cos(rad(lat)) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(a));
  }
  const short = p => Math.round(p / 1000) + ' mil';
  let map, cluster, markers = new Map(), items = [], selected = '', hovered = '', programmatic = 0;
  const auto = () => { programmatic = Date.now(); };
  let onSelect = () => {}, onMove = () => {}, ready = false;
  const overlays = {}, base = {};
  const BBOX = '41.615,-0.965,41.675,-0.865';

  const zones = [
    ['Parque Hispanidad', 41.6472, -0.9233, 1], ['Los Enlaces', 41.6489, -0.9159, 1], ['La Bozada', 41.6438, -0.9107, 1],
    ['La Bombarda', 41.6561, -0.9186, 1], ['Monsalud', 41.6531, -0.9214, 1], ['Castillo Palomar', 41.6553, -0.9129, 1],
    ['Sedetania', 41.6540, -0.9183, 1], ['Romareda', 41.6378, -0.9010, 2], ['Universidad', 41.6393, -0.8962, 2],
    ['Parque Roma', 41.6511, -0.8974, 2], ['Ciudad Jardín', 41.6488, -0.9021, 2], ['Valdefierro', 41.6373, -0.9332, 3],
    ['Oliver', 41.6602, -0.9298, 3], ['Delicias', 41.6514, -0.9105, 3]
  ];

  function init(cb) {
    if (!window.L || !L.markerClusterGroup) return false;
    const saved = (() => { try { return JSON.parse(localStorage.getItem('czMap') || 'null'); } catch { return null; } })();
    map = L.map('map', { zoomControl: false, attributionControl: true, minZoom: 11, maxZoom: 19, preferCanvas: false })
      .setView(saved?.c || ORIGIN, saved?.z || 14);
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    const attr = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>';
    base.voyager = L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', { attribution: attr, subdomains: 'abcd', maxZoom: 20 });
    base.positron = L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', { attribution: attr, subdomains: 'abcd', maxZoom: 20 });
    base.osm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>', maxZoom: 19 });
    base.voyager.addTo(map);
    let ok = 0, bad = 0;
    base.voyager.on('tileload', () => ok++);
    base.voyager.on('tileerror', () => { if (++bad >= 4 && !ok && map.hasLayer(base.voyager)) { base.voyager.remove(); base.osm.addTo(map); } });

    cluster = L.markerClusterGroup({
      showCoverageOnHover: false, maxClusterRadius: 44, spiderfyOnMaxZoom: true, disableClusteringAtZoom: 18,
      spiderfyDistanceMultiplier: 1.6,
      iconCreateFunction: c => L.divIcon({ className: 'pmw', html: `<div class="cl${c.getChildCount() > 9 ? ' big' : ''}">${c.getChildCount()}</div>`, iconSize: [0, 0] })
    }).addTo(map);
    cluster.on('animationend spiderfied unspiderfied', paintHover);

    L.marker(ORIGIN, { icon: L.divIcon({ className: 'pmw', iconSize: [0, 0], html: '<div class="home"><i><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#1D2118" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11 12 3l9 8v10h-6v-6H9v6H3Z"/></svg></i><span>Aconcagua</span></div>' }), keyboard: false, zIndexOffset: 2000, interactive: false }).addTo(map);

    overlays.rings = L.layerGroup([500, 1000, 2000, 3000].map(m => L.circle(ORIGIN, { radius: m, color: '#3C4A2A', weight: 1.2, opacity: .55, fill: false, dashArray: m > 1000 ? '4 6' : null, interactive: false })
      .bindTooltip(m < 1000 ? m + ' m' : m / 1000 + ' km', { permanent: true, direction: 'top', className: 'ring', offset: [0, 0] })));
    overlays.zones = L.layerGroup(zones.map(([n, la, lo, p]) => L.marker([la, lo], { interactive: false, keyboard: false, icon: L.divIcon({ className: 'pmw', iconSize: [0, 0], html: `<div class="zl" style="color:${p === 1 ? '#3C4A2A' : p === 2 ? '#56663B' : '#7A7F70'}">${n}</div>` }) })));

    map.on('movestart', () => { if (Date.now() - programmatic > 1500) map._userMove = true; });
    map.on('moveend', () => {
      try { localStorage.setItem('czMap', JSON.stringify({ c: [map.getCenter().lat, map.getCenter().lng], z: map.getZoom() })); } catch {}
      if (map._userMove) onMove(map.getBounds());
      map._userMove = false;
      paintHover();
    });
    map.on('click', () => onSelect('', 'map'));
    ready = true;
    cb && cb();
    return true;
  }

  function icon(x) {
    const cls = ['pm', x.promo && 'new', x.precision === 'Zona' && 'approx', x.saved && 'fav', x.id === selected && 'sel'].filter(Boolean).join(' ');
    return L.divIcon({ className: 'pmw', iconSize: [0, 0], html: `<div class="${cls}" data-pm="${x.id}">${short(x.price)}</div>` });
  }

  function set(list) {
    items = list;
    if (!ready) return;
    cluster.clearLayers(); markers.clear();
    const layers = list.map(x => {
      const m = L.marker(x.coords, { icon: icon(x), title: x.name + ' · ' + x.price.toLocaleString('es-ES') + ' €', riseOnHover: true });
      m.on('click', e => { L.DomEvent.stopPropagation(e); select(x.id); onSelect(x.id, 'marker'); });
      markers.set(x.id, m);
      return m;
    });
    cluster.addLayers(layers);
  }

  function refresh(x) { const m = markers.get(x.id); if (m) m.setIcon(icon(x)); }

  function paintHover() {
    if (!ready) return;
    document.querySelectorAll('#map .hov').forEach(e => e.classList.remove('hov'));
    [hovered, selected].filter(Boolean).forEach(id => {
      const m = markers.get(id); if (!m) return;
      const p = cluster.getVisibleParent(m);
      const el = p && p.getElement && p.getElement();
      if (el && el.firstElementChild) el.firstElementChild.classList.add('hov');
    });
  }

  function highlight(id) { hovered = id || ''; paintHover(); }

  function select(id) {
    const prev = selected; selected = id || '';
    [prev, selected].forEach(k => { const x = items.find(i => i.id === k); if (x) refresh(x); });
    paintHover();
  }

  function focus(x) {
    if (!ready) return;
    const m = markers.get(x.id);
    select(x.id);
    auto();
    if (m) cluster.zoomToShowLayer(m, () => { map.panTo(x.coords, { animate: true }); paintHover(); });
    else map.setView(x.coords, 17);
  }

  function fit() {
    if (!ready) return;
    auto();
    const pts = items.map(x => x.coords).concat([ORIGIN]);
    if (pts.length > 1) map.fitBounds(L.latLngBounds(pts), { padding: [40, 40], maxZoom: 16 });
    else map.setView(ORIGIN, 15);
  }

  let fitted = false;
  function invalidate(fitFirst) { if (ready) setTimeout(() => { auto(); map.invalidateSize(); if (fitFirst && !fitted && !localStorage.getItem('czMap')) fit(); fitted = true; }, 80); }
  function bounds() { return ready ? map.getBounds() : null; }

  // Capas opcionales con datos de OpenStreetMap vía Overpass, solo al activarlas.
  const queries = {
    parks: '(way["leisure"="park"]({{b}});relation["leisure"="park"]({{b}}););out geom;',
    tram: 'relation["route"="tram"]({{b}});out geom;',
    health: 'nwr["amenity"~"^(hospital|clinic)$"]({{b}});nwr["healthcare"="centre"]({{b}});out center;',
    shops: 'nwr["shop"="supermarket"]({{b}});out center;',
    campus: 'nwr["amenity"="university"]({{b}});out center;'
  };
  const dotStyle = { parks: null, tram: null, health: '#B3462F', shops: '#2F6E8E', campus: '#6B4E9B' };
  async function overpass(key) {
    const q = '[out:json][timeout:25];' + queries[key].replaceAll('{{b}}', BBOX);
    const r = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
    if (!r.ok) throw new Error(r.status);
    return (await r.json()).elements || [];
  }
  async function toggle(key, on) {
    if (!ready) return;
    if (key === 'rings' || key === 'zones') { on ? overlays[key].addTo(map) : overlays[key].remove(); return; }
    if (!on) { overlays[key]?.remove(); return; }
    if (!overlays[key]) {
      const els = await overpass(key);
      const g = L.layerGroup();
      els.forEach(e => {
        const name = e.tags?.name || '';
        if (key === 'parks' && e.geometry) {
          L.polygon(e.geometry.map(p => [p.lat, p.lon]), { color: '#4E8A3A', weight: 1, fillColor: '#8CC274', fillOpacity: .35, interactive: !!name }).bindTooltip(name || 'Parque').addTo(g);
        } else if (key === 'parks' && e.members) {
          e.members.filter(m => m.geometry && m.role !== 'inner').forEach(m => L.polygon(m.geometry.map(p => [p.lat, p.lon]), { color: '#4E8A3A', weight: 1, fillColor: '#8CC274', fillOpacity: .35 }).bindTooltip(name || 'Parque').addTo(g));
        } else if (key === 'tram' && e.members) {
          e.members.filter(m => m.type === 'way' && m.geometry).forEach(m => L.polyline(m.geometry.map(p => [p.lat, p.lon]), { color: '#C8102E', weight: 4, opacity: .75, interactive: false }).addTo(g));
          e.members.filter(m => m.type === 'node' && /stop/.test(m.role) && m.lat).forEach(m => L.circleMarker([m.lat, m.lon], { radius: 4, color: '#fff', weight: 2, fillColor: '#C8102E', fillOpacity: 1 }).addTo(g));
        } else {
          const c = e.center || (e.lat ? { lat: e.lat, lon: e.lon } : null);
          if (c) L.circleMarker([c.lat, c.lon], { radius: 6, color: '#fff', weight: 2, fillColor: dotStyle[key], fillOpacity: 1 }).bindTooltip(name || ({ health: 'Centro sanitario', shops: 'Supermercado', campus: 'Campus' })[key]).addTo(g);
        }
      });
      overlays[key] = g;
    }
    overlays[key].addTo(map);
    if (key === 'tram' || key === 'parks') overlays[key].eachLayer(l => l.bringToBack && l.bringToBack());
  }
  function baseLayer(k) { if (!ready) return; Object.values(base).forEach(l => l.remove()); base[k].addTo(map); }
  function active(key) { return !!(ready && overlays[key] && map.hasLayer(overlays[key])); }

  return { init, distance, set, refresh, highlight, select, focus, fit, invalidate, bounds, toggle, baseLayer, active,
    on: (ev, fn) => { if (ev === 'select') onSelect = fn; if (ev === 'move') onMove = fn; },
    get ready() { return ready; } };
})();

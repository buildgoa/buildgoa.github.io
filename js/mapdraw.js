/* Vidyavana map maker: draws a clean, printable map of a real place from OpenStreetMap data
   (roads, rivers, water, green areas and named landmarks), with a legend, north arrow and scale bar.
   No AI is used, so nothing is guessed: only what is recorded on OpenStreetMap is drawn. */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const W = 1000, TOP = 104, MH = 1000, LEG = 210, H = TOP + MH + LEG;
  const CACHE = 'vv2-mapd:';

  const ICON = [
    [t => t.amenity === 'place_of_worship' && /hindu/.test(t.religion || ''), '🛕', 'Temple'],
    [t => t.amenity === 'place_of_worship' && /christian/.test(t.religion || ''), '⛪', 'Church or chapel'],
    [t => t.amenity === 'place_of_worship' && /muslim/.test(t.religion || ''), '🕌', 'Mosque'],
    [t => t.amenity === 'place_of_worship', '🛐', 'Place of worship'],
    [t => t.amenity === 'school' || t.amenity === 'kindergarten', '🏫', 'School'],
    [t => t.amenity === 'college' || t.amenity === 'university', '🎓', 'College'],
    [t => /^(hospital|clinic|doctors)$/.test(t.amenity || '') || t.healthcare, '🏥', 'Hospital or clinic'],
    [t => t.amenity === 'pharmacy', '💊', 'Pharmacy'],
    [t => t.amenity === 'post_office', '📮', 'Post office'],
    [t => t.amenity === 'bank' || t.amenity === 'atm', '🏦', 'Bank or ATM'],
    [t => t.amenity === 'police', '🚓', 'Police'],
    [t => t.amenity === 'townhall' || t.office === 'government', '🏛️', 'Panchayat or office'],
    [t => t.amenity === 'community_centre' || t.amenity === 'library', '📚', 'Community hall or library'],
    [t => t.amenity === 'marketplace', '🛒', 'Market'],
    [t => t.amenity === 'fuel', '⛽', 'Petrol pump'],
    [t => t.highway === 'bus_stop' || t.amenity === 'bus_station', '🚌', 'Bus stop'],
    [t => t.railway === 'station' || t.railway === 'halt', '🚉', 'Railway station'],
    [t => t.historic, '🏯', 'Heritage site'],
    [t => t.tourism === 'viewpoint', '👁️', 'Viewpoint'],
    [t => t.tourism === 'hotel' || t.tourism === 'guest_house', '🏨', 'Hotel or guest house'],
    [t => t.tourism, '⭐', 'Place to visit'],
    [t => t.leisure === 'playground' || t.leisure === 'pitch' || t.leisure === 'stadium', '⚽', 'Ground or playground'],
    [t => t.shop || t.amenity === 'restaurant' || t.amenity === 'cafe', '🏪', 'Shop or eatery'],
    [t => t.man_made === 'water_tower' || t.man_made === 'water_works', '💧', 'Water tank'],
  ];
  const iconOf = t => { for (const [f, i, l] of ICON) if (f(t)) return [i, l]; return null; };

  const ROAD = { // fill, width, casing
    motorway: ['#f2a65a', 10, 1], trunk: ['#f2a65a', 10, 1], primary: ['#f6c86b', 9, 1], secondary: ['#f8dc8a', 8, 1],
    tertiary: ['#fffdf7', 7, 1], unclassified: ['#fffdf7', 5.5, 1], residential: ['#fffdf7', 5.5, 1], living_street: ['#fffdf7', 5, 1],
    service: ['#fffdf7', 3.2, 1], track: ['#a8916a', 2, 0], path: ['#a8916a', 1.4, 0], footway: ['#a8916a', 1.4, 0]
  };
  const RANK = { motorway: 9, trunk: 9, primary: 8, secondary: 7, tertiary: 6, unclassified: 5, residential: 4, living_street: 4, service: 2, track: 1, path: 0, footway: 0 };

  async function getJSON(url, opt) { const r = await fetch(url, opt); if (!r.ok) throw new Error('map ' + r.status); return r.json(); }

  async function find(place) {
    const u = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&addressdetails=1&accept-language=en&viewbox=68,37,98,6&bounded=0&q=' + encodeURIComponent(place);
    const j = await getJSON(u, { headers: { Accept: 'application/json' } });
    if (!j.length) return null;
    const p = j[0], bb = p.boundingbox.map(Number); // s, n, w, e
    const a = p.address || {};
    const name = p.name || a.village || a.hamlet || a.suburb || a.town || a.city || place.split(',')[0];
    const india = a.country_code === 'in', st = a.state || '';
    const word = /Goa|Maharashtra|Gujarat|Karnataka/.test(st) ? 'taluka' : /Andhra|Telangana/.test(st) ? 'mandal' : /Tamil|Kerala/.test(st) ? 'taluk' : 'tehsil';
    let tal = a.county || a.subdistrict || '';
    if (india && tal && !/\b(taluka|taluk|tehsil|tahsil|mandal|block|subdivision)\b/i.test(tal)) tal += ' ' + word; // Indian districts are left out: OpenStreetMap sometimes has them wrong
    if (!india) tal = a.city && a.city !== name ? a.city : (a.county || a.state_district || '');
    return { lat: +p.lat, lon: +p.lon, bb, name, cc: a.country_code || '', word: india ? word : '',
      sub: [tal && tal.replace(/ (taluka|taluk|tehsil|mandal)$/, '') !== name ? tal : '', st, india ? '' : a.country].filter((v, i, z) => v && z.indexOf(v) === i).join(', '),
      kind: p.addresstype || p.type || '' };
  }

  async function data(b) {
    const bbox = `${b.s},${b.w},${b.n},${b.e}`;
    const q = `[out:json][timeout:40];(
way["highway"~"^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|service|track|path|footway)$"](${bbox});
way["railway"="rail"](${bbox});
way["waterway"~"^(river|stream|canal|drain)$"](${bbox});
way["natural"~"^(water|wood|wetland|scrub|beach)$"](${bbox});relation["natural"="water"](${bbox});
way["landuse"~"^(forest|farmland|orchard|meadow|grass|residential|industrial|village_green|plantation|aquaculture)$"](${bbox});
way["leisure"~"^(park|playground|pitch|stadium)$"](${bbox});
nwr["amenity"~"^(place_of_worship|school|kindergarten|college|university|hospital|clinic|doctors|pharmacy|post_office|bank|atm|police|townhall|community_centre|library|marketplace|fuel|bus_station|restaurant|cafe)$"](${bbox});
nwr["shop"]["name"](${bbox});nwr["office"="government"](${bbox});nwr["healthcare"](${bbox});
nwr["tourism"](${bbox});nwr["historic"](${bbox});nwr["man_made"~"^(water_tower|water_works)$"](${bbox});
node["highway"="bus_stop"](${bbox});nwr["railway"~"^(station|halt)$"](${bbox});
node["place"~"^(village|hamlet|town|suburb|neighbourhood|locality|isolated_dwelling)$"](${bbox});
);out geom qt;`;
    const hosts = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
    let err;
    for (const h of hosts) { try { return await getJSON(h, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }); } catch (e) { err = e; } }
    throw err;
  }

  function niceScale(mPerPx) { // a scale bar about 160–260 px long
    for (const m of [50, 100, 200, 250, 500, 1000, 2000, 2500, 5000]) if (m / mPerPx >= 140) return m;
    return 5000;
  }

  function draw(P, J, half) {
    const k = Math.cos(P.lat * Math.PI / 180), M = 111320;
    const mPerPx = (2 * half) / MH;
    const X = lon => (lon - P.lon) * k * M / mPerPx + W / 2, Y = lat => TOP + MH / 2 - (lat - P.lat) * 110540 / mPerPx;
    const pts = g => g.map(p => X(p.lon).toFixed(1) + ',' + Y(p.lat).toFixed(1)).join(' ');
    const els = J.elements || [];
    const L = { waterNames: [], land: [], water: [], ways: [], rails: [], casings: [], roads: [], tracks: [], pois: [], places: [], roadNames: [] };
    const used = new Map(); const boxes = [];
    const free = (x, y, w, h) => { if (x < 6 || x + w > W - 6 || y < TOP + 6 || y + h > TOP + MH - 6) return false; for (const b of boxes) if (x < b[0] + b[2] && x + w > b[0] && y < b[1] + b[3] && y + h > b[1]) return false; boxes.push([x, y, w, h]); return true; };
    const centre = e => { if (e.lat != null) return [e.lat, e.lon]; if (e.center) return [e.center.lat, e.center.lon]; if (e.bounds) return [(e.bounds.minlat + e.bounds.maxlat) / 2, (e.bounds.minlon + e.bounds.maxlon) / 2];
      const g = e.geometry || (e.members || []).flatMap(m => m.geometry || []); if (!g.length) return null; let a = 0, b = 0; g.forEach(p => { a += p.lat; b += p.lon }); return [a / g.length, b / g.length]; };
    const fills = { forest: '#cfe2bf', wood: '#cfe2bf', plantation: '#d7e6c4', orchard: '#dbeac8', farmland: '#eef0d2', meadow: '#e6efcf', grass: '#e2eecc', village_green: '#d9ebc6', scrub: '#dfe8cb',
      residential: '#efe7da', industrial: '#e7dfe6', wetland: '#d2e8e2', beach: '#f5ebc8', park: '#cde8b8', playground: '#d6edc4', pitch: '#bfe2a8', stadium: '#cde8b8', aquaculture: '#b9dcef' };
    const legendSeen = new Set();
    for (const e of els) {
      const t = e.tags || {};
      if (e.type === 'way' && e.geometry) {
        const g = e.geometry, closed = g.length > 3 && g[0].lat === g[g.length - 1].lat && g[0].lon === g[g.length - 1].lon;
        if (t.natural === 'water' || t.landuse === 'aquaculture') { if (closed) { L.water.push(`<polygon points="${pts(g)}" fill="#a9d3ee"/>`); legendSeen.add('water'); if (t.name && g.length > 20) L.waterNames.push({ g, name: t.name }) } continue }
        const f = fills[t.landuse] || fills[t.natural] || fills[t.leisure];
        if (f && closed) { L.land.push(`<polygon points="${pts(g)}" fill="${f}"/>`); if (/forest|wood|plantation/.test(t.landuse || t.natural)) legendSeen.add('green'); if (t.landuse === 'farmland' || t.landuse === 'orchard') legendSeen.add('farm') }
        if (t.waterway) { const w = t.waterway === 'river' ? 7 : t.waterway === 'canal' ? 4 : 2.4; L.ways.push(`<polyline points="${pts(g)}" fill="none" stroke="#6fb2df" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`); legendSeen.add(t.waterway === 'river' ? 'river' : 'stream');
          if (t.name && t.waterway === 'river') L.roadNames.push({ g, name: t.name, rank: 10, water: 1 }) }
        if (t.railway === 'rail') { L.rails.push(`<polyline points="${pts(g)}" fill="none" stroke="#6b6b6b" stroke-width="4"/><polyline points="${pts(g)}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="9 9"/>`); legendSeen.add('rail') }
        const r = ROAD[t.highway];
        if (r) {
          const [c, w, cas] = r;
          if (cas) { L.casings.push(`<polyline points="${pts(g)}" fill="none" stroke="#b5a487" stroke-width="${w + 2.4}" stroke-linecap="round" stroke-linejoin="round"/>`); L.roads.push({ rk: RANK[t.highway], s: `<polyline points="${pts(g)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>` }) }
          else L.tracks.push(`<polyline points="${pts(g)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="6 5" stroke-linecap="round"/>`);
          legendSeen.add(RANK[t.highway] >= 6 ? 'main' : RANK[t.highway] >= 2 ? 'road' : 'track');
          if (t.name && RANK[t.highway] >= 4) L.roadNames.push({ g, name: t.name, rank: RANK[t.highway] });
        }
      }
      if (e.type === 'relation' && t.natural === 'water') { legendSeen.add('water'); (e.members || []).filter(m => m.role === 'outer' && m.geometry).forEach(m => { L.water.push(`<polygon points="${pts(m.geometry)}" fill="#a9d3ee"/>`); if (t.name) L.waterNames.push({ g: m.geometry, name: t.name }) }) }
      if (t.place && e.type === 'node') { L.places.push({ lat: e.lat, lon: e.lon, name: t['name:en'] || t.name, big: /village|town|suburb/.test(t.place) }); continue }
      const ic = iconOf(t);
      if (ic) { const c = centre(e); if (!c) continue; const nm = t['name:en'] || t.name || ''; const key = ic[0] + nm + Math.round(c[0] * 2000) + Math.round(c[1] * 2000); if (used.has(key)) continue; used.set(key, 1);
        L.pois.push({ x: X(c[1]), y: Y(c[0]), icon: ic[0], label: ic[1], name: nm, pri: nm ? (/Temple|Church|School|Panchayat|Hospital|Post|Bank|Market/.test(ic[1]) ? 3 : 2) : 1 }) }
    }
    L.roads.sort((a, b) => a.rk - b.rk);
    // labels: places first, then landmarks, then roads
    const txt = (x, y, s, size, o = {}) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${size}" ${o.anchor ? `text-anchor="${o.anchor}"` : ''} ${o.rot ? `transform="rotate(${o.rot.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})"` : ''} font-family="${o.serif ? 'Georgia, serif' : 'Mukta, Arial, sans-serif'}" font-weight="${o.w || 600}" fill="${o.fill || '#2b2b2b'}" ${o.ls ? `letter-spacing="${o.ls}"` : ''} stroke="#fff" stroke-width="${o.halo || 3.5}" paint-order="stroke" stroke-linejoin="round">${esc(s)}</text>`;
    const labels = [];
    const cx = W / 2, cy = TOP + MH / 2;
    boxes.push([cx - 14, cy - 40, 28, 42]); // keep the pin clear
    // main place title on map
    L.places.sort((a, b) => (b.big - a.big));
    for (const p of L.places) { if (!p.name) continue; const x = X(p.lon); let y = Y(p.lat); if (Math.abs(x - cx) < 60 && Math.abs(y - cy) < 40) y = cy + 34; const size = p.big ? 30 : 17, wd = p.name.length * size * (p.big ? .78 : .6);
      const nm = p.big ? p.name.toUpperCase() : p.name;
      if (free(x - wd / 2, y - size, wd, size + 6)) labels.push(txt(x, y, nm, size, { anchor: 'middle', serif: 1, w: p.big ? 700 : 600, fill: p.big ? '#3a2a12' : '#4b4030', ls: p.big ? 4 : 1, halo: 5 })) }
    // landmarks
    L.pois.sort((a, b) => b.pri - a.pri);
    const poiSvg = [], legendIcons = new Map();
    for (const p of L.pois) {
      if (!free(p.x - 13, p.y - 13, 26, 26)) continue;
      poiSvg.push(`<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="13" fill="#fff" stroke="#8a6d2b" stroke-width="1.6"/><text x="${p.x.toFixed(1)}" y="${(p.y + 6).toFixed(1)}" font-size="16" text-anchor="middle">${p.icon}</text>`);
      legendIcons.set(p.icon, p.label);
      if (p.name) { const s = 14.5, wd = Math.min(p.name.length, 30) * s * .56, nm = p.name.length > 30 ? p.name.slice(0, 29) + '…' : p.name;
        for (const [dx, dy, an] of [[17, 5, 'start'], [-17, 5, 'end'], [0, 31, 'middle'], [0, -19, 'middle']]) {
          const bx = an === 'start' ? p.x + dx : an === 'end' ? p.x + dx - wd : p.x - wd / 2;
          if (free(bx, p.y + dy - s, wd, s + 4)) { labels.push(txt(p.x + dx, p.y + dy, nm, s, { anchor: an, fill: '#3b3326' })); break }
        } }
    }
    // road and river names along their longest straight-ish piece
    const done = new Set();
    L.roadNames.sort((a, b) => b.rank - a.rank);
    for (const r of L.roadNames) { if (done.has(r.name)) continue; let best = null;
      const s = r.water ? 16 : 12.5, wd = r.name.length * s * .55, P2 = r.g.map(p => [X(p.lon), Y(p.lat)]), inV = ([x, y]) => x > 30 && x < W - 30 && y > TOP + 30 && y < TOP + MH - 30;
      for (let i = 0; i < P2.length - 1; i++) { if (!inV(P2[i])) continue; let d = 0, j = i;
        while (j < P2.length - 1 && d < wd * 1.15) { d += Math.hypot(P2[j + 1][0] - P2[j][0], P2[j + 1][1] - P2[j][1]); j++ }
        if (d < wd * 1.15 || !inV(P2[j])) continue; const str = Math.hypot(P2[j][0] - P2[i][0], P2[j][1] - P2[i][1]) / d; if (str < .85) continue;
        const cand = { x1: P2[i][0], y1: P2[i][1], x2: P2[j][0], y2: P2[j][1], d: str }; const mid = Math.abs((cand.x1 + cand.x2) / 2 - W / 2) + Math.abs((cand.y1 + cand.y2) / 2 - cy);
        if (!best || cand.d - mid / 3000 > best.d - best.mid / 3000) best = Object.assign(cand, { mid }) }
      if (!best) continue;
      let ang = Math.atan2(best.y2 - best.y1, best.x2 - best.x1) * 180 / Math.PI; if (ang > 90) ang -= 180; if (ang < -90) ang += 180;
      const mx = (best.x1 + best.x2) / 2, my = (best.y1 + best.y2) / 2;
      if (!free(mx - 20, my - 10, 40, 20)) continue; done.add(r.name);
      labels.push(txt(mx, my + 4, r.name, s, { anchor: 'middle', rot: ang, w: r.water ? 600 : 500, fill: r.water ? '#2f6f9e' : '#5a4a2c', serif: r.water, halo: 3 })) }
    const wdone = new Set();
    for (const r of L.waterNames) { if (wdone.has(r.name)) continue; const vis = r.g.map(p => [X(p.lon), Y(p.lat)]).filter(([x, y]) => x > 40 && x < W - 40 && y > TOP + 40 && y < TOP + MH - 40); if (vis.length < 4) continue;
      let ax = 0, ay = 0; vis.forEach(([x, y]) => { ax += x; ay += y }); ax /= vis.length; ay /= vis.length; const s2 = 17, wd = r.name.length * s2 * .6;
      if (free(ax - wd / 2, ay - s2, wd, s2 + 6)) { wdone.add(r.name); labels.push(txt(ax, ay, r.name, s2, { anchor: 'middle', serif: 1, w: 600, fill: '#2f6f9e', ls: 1.5, halo: 3 })) } }
    // pin at the centre if nothing named is near it
    const pin = `<g transform="translate(${cx},${cy})"><path d="M0 0c-7-10-13-16-13-24a13 13 0 0 1 26 0c0 8-6 14-13 24z" fill="#c0392b" stroke="#fff" stroke-width="2"/><circle cy="-24" r="4.6" fill="#fff"/></g>`;
    // north arrow and scale bar
    const north = `<g transform="translate(${W - 56},${TOP + 62})"><circle r="30" fill="#fffdf7" stroke="#8a6d2b" stroke-width="1.5" opacity=".95"/><path d="M0-10L7 14 0 9-7 14z" fill="#7a2e1b"/><text y="-12" font-size="15" text-anchor="middle" font-family="Georgia,serif" font-weight="700" fill="#3a2a12">N</text></g>`;
    const sm = niceScale(mPerPx), spx = sm / mPerPx, sx = 28, sy = TOP + MH - 34;
    const scale = `<g><rect x="${sx - 10}" y="${sy - 26}" width="${spx + 20 + 60}" height="44" rx="8" fill="#fffdf7" opacity=".92"/><rect x="${sx}" y="${sy}" width="${spx / 2}" height="7" fill="#3a2a12"/><rect x="${sx + spx / 2}" y="${sy}" width="${spx / 2}" height="7" fill="#fff" stroke="#3a2a12"/><rect x="${sx}" y="${sy}" width="${spx}" height="7" fill="none" stroke="#3a2a12"/>`
      + `<text x="${sx}" y="${sy - 7}" font-size="12" font-family="Mukta,Arial,sans-serif" fill="#3a2a12">0</text><text x="${sx + spx}" y="${sy - 7}" font-size="12" text-anchor="middle" font-family="Mukta,Arial,sans-serif" fill="#3a2a12">${sm >= 1000 ? sm / 1000 + ' km' : sm + ' m'}</text></g>`;
    // legend
    const leg = []; let lx = 30, ly = TOP + MH + 44; const colW = 236;
    const add = (sym, label) => { leg.push(`<g transform="translate(${lx},${ly})">${sym}<text x="34" y="5" font-size="15" font-family="Mukta,Arial,sans-serif" fill="#2b2b2b">${esc(label)}</text></g>`); lx += colW; if (lx > W - colW + 10) { lx = 30; ly += 32 } };
    if (legendSeen.has('main')) add(`<line x1="0" y1="0" x2="26" y2="0" stroke="#b5a487" stroke-width="10"/><line x1="0" y1="0" x2="26" y2="0" stroke="#f6c86b" stroke-width="7.5"/>`, 'Main road');
    if (legendSeen.has('road')) add(`<line x1="0" y1="0" x2="26" y2="0" stroke="#b5a487" stroke-width="7"/><line x1="0" y1="0" x2="26" y2="0" stroke="#fffdf7" stroke-width="4.6"/>`, 'Village road');
    if (legendSeen.has('track')) add(`<line x1="0" y1="0" x2="26" y2="0" stroke="#a8916a" stroke-width="2" stroke-dasharray="6 5"/>`, 'Path or track');
    if (legendSeen.has('rail')) add(`<line x1="0" y1="0" x2="26" y2="0" stroke="#6b6b6b" stroke-width="4"/><line x1="0" y1="0" x2="26" y2="0" stroke="#fff" stroke-width="2" stroke-dasharray="6 6"/>`, 'Railway');
    if (legendSeen.has('river')) add(`<line x1="0" y1="0" x2="26" y2="0" stroke="#6fb2df" stroke-width="7" stroke-linecap="round"/>`, 'River');
    if (legendSeen.has('stream')) add(`<line x1="0" y1="0" x2="26" y2="0" stroke="#6fb2df" stroke-width="2.6"/>`, 'Stream or canal');
    if (legendSeen.has('water')) add(`<rect x="0" y="-8" width="26" height="16" rx="3" fill="#a9d3ee"/>`, 'Lake, pond or water');
    if (legendSeen.has('green')) add(`<rect x="0" y="-8" width="26" height="16" rx="3" fill="#cfe2bf"/>`, 'Forest or plantation');
    if (legendSeen.has('farm')) add(`<rect x="0" y="-8" width="26" height="16" rx="3" fill="#eef0d2" stroke="#d9dcb6"/>`, 'Fields and orchards');
    for (const [i, l] of legendIcons) add(`<circle cx="13" cy="0" r="12" fill="#fff" stroke="#8a6d2b" stroke-width="1.4"/><text x="13" y="6" font-size="14" text-anchor="middle">${i}</text>`, l);
    const nLeg = leg.length, legH = Math.max(LEG, 70 + Math.ceil(nLeg / 4) * 32 + 40), HH = TOP + MH + legH;
    const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${HH}" width="${W}" height="${HH}" role="img" aria-label="Map of ${esc(P.name)}">
<defs><clipPath id="mclip"><rect x="0" y="${TOP}" width="${W}" height="${MH}"/></clipPath><pattern id="paper" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#f6f1e4"/><circle cx="1" cy="1" r=".5" fill="#ece4cf"/></pattern></defs>
<rect width="${W}" height="${HH}" fill="#fffdf7"/>
<rect x="0" y="0" width="${W}" height="${TOP}" fill="#0f2a22"/>
<text x="30" y="52" font-size="36" font-family="Georgia,serif" font-weight="700" fill="#f6e7c1">${esc(P.name)}</text>
<text x="30" y="84" font-size="16" font-family="Mukta,Arial,sans-serif" fill="#cfe0d4">${esc(P.sub || '')}${P.sub ? ' · ' : ''}Drawn from OpenStreetMap data · ${esc(today)}</text>
<text x="${W - 30}" y="52" font-size="15" text-anchor="end" font-family="Georgia,serif" fill="#d6ae5c">Vidyavana Online Gurukul</text>
<text x="${W - 30}" y="76" font-size="13" text-anchor="end" font-family="Mukta,Arial,sans-serif" fill="#cfe0d4">vidyavanagurukul.in</text>
<g clip-path="url(#mclip)"><rect x="0" y="${TOP}" width="${W}" height="${MH}" fill="url(#paper)"/>${L.land.join('')}${L.water.join('')}${L.ways.join('')}${L.tracks.join('')}${L.rails.join('')}${L.casings.join('')}${L.roads.map(r => r.s).join('')}${pin}${poiSvg.join('')}${labels.join('')}</g>
<rect x="0.75" y="${TOP}" width="${W - 1.5}" height="${MH}" fill="none" stroke="#8a6d2b" stroke-width="1.5"/>
${north}${scale}
<text x="30" y="${TOP + MH + 26}" font-size="15" font-family="Georgia,serif" font-weight="700" fill="#3a2a12">Legend</text>
${leg.join('')}
<text x="30" y="${HH - 16}" font-size="12" font-family="Mukta,Arial,sans-serif" fill="#6b6150">Map data © OpenStreetMap contributors (openstreetmap.org/copyright). Only places recorded on OpenStreetMap are shown; small lanes or new buildings may be missing.</text>
</svg>`;
  }

  function sheet(title) {
    const v = document.createElement('div'); v.className = 'mdsh'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', title);
    v.innerHTML = `<div class="mdbar"><b>🗺️ ${esc(title)}</b><button type="button" class="mdx" aria-label="Close map">✕</button></div><div class="mdbody"><p class="mdst">Finding the place on the map…</p></div>`;
    document.body.appendChild(v);
    const close = () => { v.remove(); document.removeEventListener('keydown', kd, true) }, kd = e => { if (e.key === 'Escape') { e.stopPropagation(); close() } };
    document.addEventListener('keydown', kd, true); v.querySelector('.mdx').onclick = close;
    return v;
  }

  async function toPng(svg, name) {
    const img = new Image(); const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = url });
    const s = 2, c = document.createElement('canvas'); c.width = img.width * s; c.height = img.height * s;
    const g = c.getContext('2d'); g.scale(s, s); g.drawImage(img, 0, 0); URL.revokeObjectURL(url);
    const b = await new Promise(r => c.toBlob(r, 'image/png'));
    const f = new File([b], name + '.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [f] }) && /Android|iPhone|iPad/i.test(navigator.userAgent)) { try { await navigator.share({ files: [f], title: name }); return } catch (e) { if (e && e.name === 'AbortError') return } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
  }

  function printMap(svg, name) {
    const w = window.open('', '_blank'); if (!w) return;
    w.document.write(`<!doctype html><title>${esc(name)}</title><style>@page{size:A4;margin:10mm}body{margin:0}svg{width:100%;height:auto}</style>${svg}<script>onload=()=>{print()}<\/script>`); w.document.close();
  }


  /* ---------- locator map: the whole taluka / district / city, with one place marked ---------- */
  async function overpass(q) {
    const hosts = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']; let err;
    for (const h of hosts) { try { return await getJSON(h, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }) } catch (e) { err = e } }
    throw err;
  }
  function rings(members) { // stitch the outer ways of a boundary into closed rings
    const segs = members.filter(m => m.type === 'way' && m.geometry && (m.role === 'outer' || m.role === '')).map(m => m.geometry.map(p => [p.lon, p.lat]));
    const out = [], same = (a, b) => Math.abs(a[0] - b[0]) < 1e-7 && Math.abs(a[1] - b[1]) < 1e-7;
    while (segs.length) { let r = segs.shift(), grew = true;
      while (grew && !same(r[0], r[r.length - 1])) { grew = false;
        for (let i = 0; i < segs.length; i++) { const s = segs[i], e = r[r.length - 1];
          if (same(e, s[0])) r = r.concat(s.slice(1)); else if (same(e, s[s.length - 1])) r = r.concat(s.slice(0, -1).reverse());
          else if (same(r[0], s[s.length - 1])) r = s.concat(r.slice(1)); else if (same(r[0], s[0])) r = s.slice().reverse().concat(r.slice(1)); else continue;
          segs.splice(i, 1); grew = true; break } }
      if (r.length > 3) out.push(r) }
    return out;
  }
  async function area(P, within) {
    const q = `[out:json][timeout:30];is_in(${P.lat},${P.lon})->.a;rel(pivot.a)["boundary"="administrative"];out tags bb;`;
    const j = await overpass(q), list = (j.elements || []).filter(e => e.bounds && e.tags && e.tags.name).map(e => {
      const b = e.bounds, k = Math.cos(P.lat * Math.PI / 180), span = Math.max((b.maxlat - b.minlat) * 110540, (b.maxlon - b.minlon) * k * 111320);
      return { id: e.id, name: e.tags['name:en'] || e.tags.name, lvl: +e.tags.admin_level || 0, span, b } }).filter(a => a.span > 3000).sort((a, b) => a.span - b.span);
    if (!list.length) return null;
    let pick = null; const w = String(within || '').split(',')[0].trim().toLowerCase();
    if (w) pick = list.find(a => a.name.toLowerCase().includes(w) || w.includes(a.name.toLowerCase().replace(/ (taluka|taluk|tehsil|district)$/, '')));
    if (!pick) pick = list.find(a => a.span > 6000 && a.span < 90000) || list[0];
    const g = await overpass(`[out:json][timeout:40];rel(${pick.id});out geom;`);
    const rel = (g.elements || [])[0]; if (!rel) return null;
    return Object.assign(pick, { rings: rings(rel.members || []) });
  }
  async function areaData(A) {
    const b = A.b, bbox = `${b.minlat},${b.minlon},${b.maxlat},${b.maxlon}`;
    return overpass(`[out:json][timeout:50];(
way["highway"~"^(motorway|trunk|primary|secondary)$"](${bbox});way["railway"="rail"](${bbox});
way["waterway"="river"](${bbox});way["natural"="water"]["water"~"^(river|lake|reservoir)$"](${bbox});relation["natural"="water"]["water"="river"](${bbox});
node["place"~"^(city|town|village|suburb)$"](${bbox});node["railway"="station"]["name"](${bbox});
);out geom qt;`);
  }
  function inRing(x, y, r) { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c } return c }

  function drawLoc(P, A, J) {
    const b = A.b, lat0 = (b.minlat + b.maxlat) / 2, lon0 = (b.minlon + b.maxlon) / 2, k = Math.cos(lat0 * Math.PI / 180);
    const wm = (b.maxlon - b.minlon) * k * 111320, hm = (b.maxlat - b.minlat) * 110540;
    const MH2 = Math.round(Math.min(1300, Math.max(700, W * hm / wm))), pad = 40;
    const sc = Math.min((W - 2 * pad) / wm, (MH2 - 2 * pad) / hm), mPerPx = 1 / sc;
    const X = lon => W / 2 + (lon - lon0) * k * 111320 * sc, Y = lat => TOP + MH2 / 2 - (lat - lat0) * 110540 * sc;
    const pts = g => g.map(p => X(p.lon).toFixed(1) + ',' + Y(p.lat).toFixed(1)).join(' ');
    const ringPath = A.rings.map(r => 'M' + r.map(([lo, la]) => X(lo).toFixed(1) + ' ' + Y(la).toFixed(1)).join('L') + 'Z').join('');
    const inside = (lon, lat) => A.rings.some(r => inRing(lon, lat, r));
    const boxes = [], free = (x, y, w, h) => { if (x < 6 || x + w > W - 6 || y < TOP + 6 || y + h > TOP + MH2 - 6) return false; for (const q of boxes) if (x < q[0] + q[2] && x + w > q[0] && y < q[1] + q[3] && y + h > q[1]) return false; boxes.push([x, y, w, h]); return true };
    const txt = (x, y, s, size, o = {}) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${size}" ${o.anchor ? `text-anchor="${o.anchor}"` : ''} font-family="${o.serif ? 'Georgia, serif' : 'Mukta, Arial, sans-serif'}" font-weight="${o.w || 600}" fill="${o.fill || '#2b2b2b'}" ${o.ls ? `letter-spacing="${o.ls}"` : ''} stroke="#fff" stroke-width="${o.halo || 3.2}" paint-order="stroke" stroke-linejoin="round">${esc(s)}</text>`;
    const water = [], rivers = [], roads = [], rails = [], places = [], labels = [], seen = new Set();
    for (const e of J.elements || []) { const t = e.tags || {};
      if (e.type === 'way' && e.geometry) {
        if (t.natural === 'water') { water.push(`<polygon points="${pts(e.geometry)}" fill="#a9d3ee"/>`); seen.add('water') }
        else if (t.waterway === 'river') { rivers.push(`<polyline points="${pts(e.geometry)}" fill="none" stroke="#6fb2df" stroke-width="3.2" stroke-linejoin="round"/>`); seen.add('river') }
        else if (t.railway === 'rail') { rails.push(`<polyline points="${pts(e.geometry)}" fill="none" stroke="#6b6b6b" stroke-width="3"/><polyline points="${pts(e.geometry)}" fill="none" stroke="#fff" stroke-width="1.4" stroke-dasharray="7 7"/>`); seen.add('rail') }
        else if (t.highway) { const big = /motorway|trunk|primary/.test(t.highway); roads.push({ big, s: `<polyline points="${pts(e.geometry)}" fill="none" stroke="${big ? '#e9a34f' : '#f3c977'}" stroke-width="${big ? 3.4 : 2.2}" stroke-linecap="round" stroke-linejoin="round"/>` }); seen.add(big ? 'main' : 'road') }
      }
      if (e.type === 'relation' && t.natural === 'water') { (e.members || []).filter(m => m.role === 'outer' && m.geometry).forEach(m => water.push(`<polygon points="${pts(m.geometry)}" fill="#a9d3ee"/>`)); seen.add('water') }
      if (e.type === 'node' && t.place && t.name) places.push({ x: X(e.lon), y: Y(e.lat), name: t['name:en'] || t.name, big: /city|town/.test(t.place), inn: inside(e.lon, e.lat) });
    }
    roads.sort((a, c) => a.big - c.big);
    // the marked place first, so nothing covers it
    const aname = A.name + (P.cc === 'in' && !/\b(taluka|taluk|tehsil|tahsil|mandal|district|block)\b/i.test(A.name) ? (A.lvl === 5 ? ' district' : A.lvl >= 6 && P.word ? ' ' + P.word : '') : '');
    const mx = X(P.lon), my = Y(P.lat), mname = P.name, ms = 20, mw = mname.length * ms * .62 + 24;
    const mbx = Math.min(W - mw - 10, Math.max(10, mx - mw / 2)), mby = my - 64;
    boxes.push([mx - 14, my - 34, 28, 36], [mbx, mby, mw, 32]);
    const mark = `<g><path d="M${mx} ${my}c-8-11-15-18-15-27a15 15 0 0 1 30 0c0 9-7 16-15 27z" fill="#c0392b" stroke="#fff" stroke-width="2.2"/><circle cx="${mx}" cy="${my - 27}" r="5.5" fill="#fff"/>`
      + `<rect x="${mbx.toFixed(1)}" y="${mby.toFixed(1)}" width="${mw.toFixed(1)}" height="32" rx="7" fill="#c0392b"/><text x="${(mbx + mw / 2).toFixed(1)}" y="${(mby + 22).toFixed(1)}" font-size="${ms}" text-anchor="middle" font-family="Georgia,serif" font-weight="700" fill="#fff" letter-spacing="1">${esc(mname.toUpperCase())}</text></g>`;
    places.sort((a, c) => (c.big - a.big) || (c.inn - a.inn));
    for (const p of places) { if (p.name === mname) continue; const s = p.big ? 17 : 12.5, wd = p.name.length * s * .56;
      if (!free(p.x - 4, p.y - 4, 8, 8)) continue;
      const dot = `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${p.big ? 5 : 2.8}" fill="${p.big ? '#3a2a12' : '#6b5a3a'}" stroke="#fff" stroke-width="1.2"/>`;
      if (free(p.x + 7, p.y - s + 3, wd, s + 2)) labels.push(dot + txt(p.x + 7, p.y + 4, p.name, s, { fill: p.inn ? (p.big ? '#2b2015' : '#4b4030') : '#8a8478', w: p.big ? 700 : 500, serif: p.big }));
      else if (free(p.x - 7 - wd, p.y - s + 3, wd, s + 2)) labels.push(dot + txt(p.x - 7, p.y + 4, p.name, s, { anchor: 'end', fill: p.inn ? '#4b4030' : '#8a8478', w: p.big ? 700 : 500, serif: p.big }));
      else labels.push(dot) }
    const sm = niceScale(mPerPx), spx = sm / mPerPx, sx = 28, sy = TOP + MH2 - 34;
    const scale = `<g><rect x="${sx - 10}" y="${sy - 26}" width="${spx + 80}" height="44" rx="8" fill="#fffdf7" opacity=".92"/><rect x="${sx}" y="${sy}" width="${spx / 2}" height="7" fill="#3a2a12"/><rect x="${sx + spx / 2}" y="${sy}" width="${spx / 2}" height="7" fill="#fff" stroke="#3a2a12"/><rect x="${sx}" y="${sy}" width="${spx}" height="7" fill="none" stroke="#3a2a12"/><text x="${sx}" y="${sy - 7}" font-size="12" font-family="Mukta,Arial,sans-serif" fill="#3a2a12">0</text><text x="${sx + spx}" y="${sy - 7}" font-size="12" text-anchor="middle" font-family="Mukta,Arial,sans-serif" fill="#3a2a12">${sm >= 1000 ? sm / 1000 + ' km' : sm + ' m'}</text></g>`;
    const north = `<g transform="translate(${W - 56},${TOP + 62})"><circle r="30" fill="#fffdf7" stroke="#8a6d2b" stroke-width="1.5" opacity=".95"/><path d="M0-10L7 14 0 9-7 14z" fill="#7a2e1b"/><text y="-12" font-size="15" text-anchor="middle" font-family="Georgia,serif" font-weight="700" fill="#3a2a12">N</text></g>`;
    const leg = []; let lx = 30, ly = TOP + MH2 + 44; const colW = 236;
    const add = (sym, label) => { leg.push(`<g transform="translate(${lx},${ly})">${sym}<text x="34" y="5" font-size="15" font-family="Mukta,Arial,sans-serif" fill="#2b2b2b">${esc(label)}</text></g>`); lx += colW; if (lx > W - colW + 10) { lx = 30; ly += 32 } };
    add(`<path d="M13 8c-4-5-7-8-7-12a7 7 0 0 1 14 0c0 4-3 7-7 12z" fill="#c0392b"/>`, mname);
    add(`<rect x="0" y="-8" width="26" height="16" rx="2" fill="#fbf4e2" stroke="#7a2e1b" stroke-width="2" stroke-dasharray="5 3"/>`, aname + ' boundary');
    add(`<circle cx="8" cy="0" r="5" fill="#3a2a12" stroke="#fff"/><circle cx="20" cy="0" r="3" fill="#6b5a3a"/>`, 'Town, village');
    if (seen.has('main')) add(`<line x1="0" y1="0" x2="26" y2="0" stroke="#e9a34f" stroke-width="3.4"/>`, 'Main road');
    if (seen.has('road')) add(`<line x1="0" y1="0" x2="26" y2="0" stroke="#f3c977" stroke-width="2.2"/>`, 'Other road');
    if (seen.has('rail')) add(`<line x1="0" y1="0" x2="26" y2="0" stroke="#6b6b6b" stroke-width="3"/>`, 'Railway');
    if (seen.has('river') || seen.has('water')) add(`<line x1="0" y1="0" x2="26" y2="0" stroke="#6fb2df" stroke-width="4"/>`, 'River or water');
    const legH = Math.max(150, 70 + Math.ceil(leg.length / 4) * 32 + 40), HH = TOP + MH2 + legH;
    const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${HH}" width="${W}" height="${HH}" role="img" aria-label="${esc(mname)} in ${esc(aname)}">
<defs><clipPath id="lclip"><rect x="0" y="${TOP}" width="${W}" height="${MH2}"/></clipPath></defs>
<rect width="${W}" height="${HH}" fill="#fffdf7"/><rect x="0" y="0" width="${W}" height="${TOP}" fill="#0f2a22"/>
<text x="30" y="52" font-size="34" font-family="Georgia,serif" font-weight="700" fill="#f6e7c1">${esc(mname)} <tspan fill="#d6ae5c" font-size="24">in ${esc(aname)}</tspan></text>
<text x="30" y="84" font-size="16" font-family="Mukta,Arial,sans-serif" fill="#cfe0d4">${esc(P.sub || '')}${P.sub ? ' · ' : ''}Location map drawn from OpenStreetMap data · ${esc(today)}</text>
<text x="${W - 30}" y="52" font-size="15" text-anchor="end" font-family="Georgia,serif" fill="#d6ae5c">Vidyavana Online Gurukul</text><text x="${W - 30}" y="76" font-size="13" text-anchor="end" font-family="Mukta,Arial,sans-serif" fill="#cfe0d4">vidyavanagurukul.in</text>
<g clip-path="url(#lclip)"><rect x="0" y="${TOP}" width="${W}" height="${MH2}" fill="#ecebe6"/><path d="${ringPath}" fill="#fbf4e2" fill-rule="evenodd"/>
${water.join('')}${rivers.join('')}${rails.join('')}${roads.map(r => r.s).join('')}
<path d="M0 ${TOP}H${W}V${TOP + MH2}H0Z${ringPath}" fill="#ecebe6" fill-opacity=".55" fill-rule="evenodd"/>
<path d="${ringPath}" fill="none" stroke="#7a2e1b" stroke-width="3" stroke-dasharray="10 5" stroke-linejoin="round"/>
${labels.join('')}${mark}</g>
<rect x="0.75" y="${TOP}" width="${W - 1.5}" height="${MH2}" fill="none" stroke="#8a6d2b" stroke-width="1.5"/>${north}${scale}
<text x="30" y="${TOP + MH2 + 26}" font-size="15" font-family="Georgia,serif" font-weight="700" fill="#3a2a12">Legend</text>${leg.join('')}
<text x="30" y="${HH - 16}" font-size="12" font-family="Mukta,Arial,sans-serif" fill="#6b6150">Map data © OpenStreetMap contributors (openstreetmap.org/copyright). Boundaries are as recorded on OpenStreetMap and are not an official survey.</text></svg>`;
  }
  async function open(place, opt) {
    opt = opt || {}; place = String(place || '').trim(); if (!place) return;
    let mode = opt.within || opt.mode === 'loc' ? 'loc' : 'close';
    const v = sheet('Map of ' + place.split(',')[0].trim().replace(/\b\p{L}/gu, c => c.toUpperCase())), body = v.querySelector('.mdbody'), st = m => { const p = body.querySelector('.mdst'); if (p) p.textContent = m };
    let P = null, J = null, half = 0, A = null, AJ = null;
    const finish = (svg, nm) => {
      const gm = `https://www.google.com/maps/search/?api=1&query=${P.lat},${P.lon}`, edit = `https://www.openstreetmap.org/#map=16/${P.lat}/${P.lon}`;
      body.innerHTML = `<div class="mdtabs" role="tablist"><button type="button" role="tab" data-m="close" aria-selected="${mode === 'close'}">🔍 Close-up</button><button type="button" role="tab" data-m="loc" aria-selected="${mode === 'loc'}">📍 Where it is</button></div><div class="mdmap">${svg}</div><div class="mdact"><button type="button" data-a="png">⬇️ Download picture</button><button type="button" data-a="pr">🖨️ Print / Save PDF</button><a href="${gm}" target="_blank" rel="noopener">📍 Open in Google Maps</a></div>
        <p class="mdnote">Drawn only from real OpenStreetMap data, nothing guessed. Is a place missing? Anyone can add it free at <a href="${edit}" target="_blank" rel="noopener">openstreetmap.org</a>, and it appears on the next map.</p>`;
      body.querySelector('[data-a="png"]').onclick = () => toPng(svg, nm).catch(() => alert('Could not save the picture on this phone. Try Print / Save PDF.'));
      body.querySelector('[data-a="pr"]').onclick = () => printMap(svg, nm);
      body.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { if (b.dataset.m !== mode) { mode = b.dataset.m; body.innerHTML = '<p class="mdst">Drawing your map…</p>'; run() } });
      try { window.vvStat && vvStat(mode === 'loc' ? 'maploc' : 'mapdraw') } catch (e) { }
    };
    const run = async () => {
      try {
        if (!P) {
          let saved = null; try { saved = JSON.parse(localStorage.getItem(CACHE + place.toLowerCase()) || 'null') } catch (e) { }
          if (saved && Date.now() - saved.t < 14 * 864e5 && saved.P) ({ P, J, half } = saved);
          else { P = await find(place);
            if (!P) { body.innerHTML = `<p class="mdst">I could not find “${esc(place)}” on the map. Try adding the district, state or country, for example “Borim, Ponda, Goa”.</p>`; return }
            const [s, n, w, e] = P.bb, kk = Math.cos(P.lat * Math.PI / 180), span = Math.max((n - s) * 110540, (e - w) * kk * 111320);
            if (span > 40000 || /^(country|state|state_district|county|region)$/.test(P.kind)) {
              body.innerHTML = `<p class="mdst">This map maker draws villages, towns and parts of a city. “${esc(P.name)}” is too big for a detailed map.</p><div class="mdact"><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}" target="_blank" rel="noopener">📍 Open in Google Maps</a></div>`; return }
            half = Math.min(2600, Math.max(750, span * 0.58)) } }
        if (mode === 'close') {
          if (!J) { const k2 = Math.cos(P.lat * Math.PI / 180), dLat = half / 110540, dLon = half / (111320 * k2); st('Collecting roads, rivers and landmarks…');
            J = await data({ s: P.lat - dLat, n: P.lat + dLat, w: P.lon - dLon, e: P.lon + dLon });
            try { localStorage.setItem(CACHE + place.toLowerCase(), JSON.stringify({ t: Date.now(), P, J, half })) } catch (e) { } }
          st('Drawing your map…'); finish(draw(P, J, half), 'Map of ' + P.name);
        } else {
          if (!A) { st('Finding the taluka or district border…'); A = await area(P, opt.within);
            if (!A || !A.rings.length) { body.innerHTML = '<p class="mdst">I could not find a border around this place on OpenStreetMap. Showing the close-up map instead…</p>'; mode = 'close'; return run() }
            st('Collecting towns, roads and rivers…'); AJ = await areaData(A) }
          st('Drawing your map…'); finish(drawLoc(P, A, AJ), P.name + ' in ' + A.name);
        }
      } catch (e) { body.innerHTML = `<p class="mdst">The free map service is busy right now. Please try again in a minute.</p>` }
    };
    run();
  }
  window.VV_MAPDRAW = { open, draw, find, area };
})();

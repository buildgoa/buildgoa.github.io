// Makes data/festivals.json: festival dates (Panaji, Goa) with the tithi's start and end, for the festival pages.
// Run: node tools/festdates.js  (from today to the end of 2029; rerun once a year, then python3 tools/build_pages.py)
global.window = global;
window.Astronomy = require('../vendor/astronomy.min.js');
require('../panchang.js');
require('../js/festivals.js');
const P = window.VV_PANCHANG, FE = window.VV_FESTIVALS, L = { lat: 15.4909, lon: 73.8278, tz: 5.5 };
const slug = n => n.replace(/\(.*?\)/g, '').replace(/\//g, ' ').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const T = P.names.tithi, tName = i => (i < 15 ? 'Shukla ' : 'Krishna ') + T[i === 29 ? 15 : i === 14 ? 14 : i % 15][0];
const out = {};
FE.list.forEach(f => { out[slug(f[0])] = { name: f[0], icon: f[1], masa: f[2], tithi: typeof f[3] === 'number' ? tName(f[3]) : '', moment: f[4], after: f[3] === 'after' ? f[4] : '', dates: [] }; });
const now = new Date(), start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
// dates are worked out for Panaji, then checked in five other big cities (a festival can fall a day apart where sunrise differs)
const CITIES = [['Panaji', 15.4909, 73.8278], ['Mumbai', 19.076, 72.8777], ['Delhi', 28.6139, 77.209], ['Kolkata', 22.5726, 88.3639], ['Chennai', 13.0827, 80.2707], ['Bengaluru', 12.9716, 77.5946]];
function run(lat, lon) {
  const days = [];
  for (let k = -3; ; k++) { const dt = new Date(start.getTime() + k * 864e5); if (dt.getUTCFullYear() > 2029) break; days.push({ dt, o: P.compute(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate(), lat, lon, 5.5) }); }
  const res = [];
  for (let k = 3; k < days.length - 1; k++) { const o = days[k].o; if (!o) continue; FE.on(days[k - 1].o, o, days[k - 2].o, days[k + 1].o).forEach(f => res.push({ f, k, o, date: days[k].dt.toISOString().slice(0, 10) })); }
  return { days, res };
}
const R = CITIES.map(c => run(c[1], c[2])), home = R[0], days = home.days;
// every tithi end time, in order, so each tithi's start is the end of the one before
const ends = []; days.forEach(d => d.o && d.o.tithi.forEach(t => { if (t.end && !ends.some(e => e.t === +t.end)) ends.push({ i: t.i, t: +t.end }); })); ends.sort((a, b) => a.t - b.t);
function span(idx, near) { // the run of tithi `idx` closest to the moment `near`
  let best = null; for (let j = 1; j < ends.length; j++) if (ends[j].i === idx) { const s = ends[j - 1].t, e = ends[j].t, dist = (near >= s && near <= e) ? 0 : Math.min(Math.abs(s - near), Math.abs(e - near)); if (!best || dist < best.d) best = { s, e, d: dist }; }
  return best && { start: new Date(best.s).toISOString(), end: new Date(best.e).toISOString() };
}
home.res.forEach(({ f, o, date }) => {
  const e = out[slug(f.name)], def = FE.list.find(x => x[0] === f.name), ix = typeof def[3] === 'number' ? def[3] : 15;
  const t0 = Date.parse(date), diff = [];
  R.slice(1).forEach((r, ci) => { const m = r.res.filter(x => x.f.name === f.name).map(x => x.date).find(d => Math.abs(Date.parse(d) - t0) <= 3 * 864e5); if (m && m !== date) diff.push([CITIES[ci + 1][0], m]); });
  e.dates.push({ date, masa: (o.masa.adhika ? 'Adhika ' : '') + o.masa.en, tithi: tName(ix), sunrise: o.rise.toISOString(), sunset: o.set.toISOString(), span: span(ix, +o.rise + 6 * 36e5), differs: diff });
});
require('fs').writeFileSync(__dirname + '/../data/festivals.json', JSON.stringify(out, null, 1));
console.log(Object.values(out).map(x => x.name + ': ' + x.dates.map(d => d.date).join(', ')).join('\n'));

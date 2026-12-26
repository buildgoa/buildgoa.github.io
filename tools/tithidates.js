// Makes data/tithis.json: the coming dates of every tithi (the tithi running at sunrise, Panaji, Goa), with start and end times.
// Run: node tools/tithidates.js, then python3 tools/build_pages.py (rerun every few months so the dates stay ahead)
global.window = global;
window.Astronomy = require('../vendor/astronomy.min.js');
require('../panchang.js');
const P = window.VV_PANCHANG, T = require('../content/tithis.json');
const now = new Date(), start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
const days = [];
for (let k = -2; k < 400; k++) { const dt = new Date(start.getTime() + k * 864e5); days.push({ dt, o: P.compute(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate(), 15.4909, 73.8278, 5.5) }); }
const ends = []; days.forEach(d => d.o && d.o.tithi.forEach(t => { if (t.end && !ends.some(e => e.i === t.i && Math.abs(e.t - t.end) < 6e5)) ends.push({ i: t.i, t: +t.end }); })); ends.sort((a, b) => a.t - b.t);
// every run of each tithi, by its real start and end; the "day" is the one whose sunrise it covers (the usual rule),
// or, when it begins and ends between two sunrises (a kshaya tithi), the day it begins
const rises = days.filter(d => d.o).map(d => ({ date: d.dt.toISOString().slice(0, 10), r: +d.o.rise, o: d.o }));
const out = {};
for (const [slug, x] of Object.entries(T)) {
  const want = x.i === 14 || x.i === 29 ? [x.i] : [x.i, x.i + 15], list = [];
  for (let j = 1; j < ends.length && list.length < 12; j++) {
    const i = ends[j].i, s0 = ends[j - 1].t, e0 = ends[j].t; if (!want.includes(i) || e0 < +start) continue;
    const cov = rises.filter(r => r.r >= s0 && r.r < e0), day = cov[0] || rises.filter(r => r.r <= s0).pop();
    if (!day) continue;
    list.push({ date: day.date, also: cov.length > 1 ? cov[1].date : '', kshaya: !cov.length, paksha: i < 15 ? 'Shukla' : 'Krishna', masa: (day.o.masa.adhika ? 'Adhika ' : '') + day.o.masa.en, span: [new Date(s0).toISOString(), new Date(e0).toISOString()] });
  }
  out[slug] = list;
}
require('fs').writeFileSync(__dirname + '/../data/tithis.json', JSON.stringify(out, null, 1));
console.log(Object.entries(out).map(([k, v]) => k + ': ' + v.slice(0, 3).map(d => d.date + ' ' + d.paksha[0]).join(', ')).join('\n'));

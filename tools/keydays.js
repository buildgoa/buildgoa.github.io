// Makes data/keydays.json: the key panchang days (Panaji, Goa) used for phone reminders.
// Run: node tools/keydays.js  (covers the current month and the next 24 months; rerun once a year)
global.window = global;
window.Astronomy = require('../vendor/astronomy.min.js');
require('../panchang.js');
require('../js/festivals.js');
const P = window.VV_PANCHANG, L = { lat: 15.4909, lon: 73.8278, tz: 5.5 }, out = {};
const now = new Date(), y0 = now.getUTCFullYear(), m0 = now.getUTCMonth();
const day = k => { const dt = new Date(Date.UTC(y0, m0, 1 + k)); return P.compute(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate(), L.lat, L.lon, L.tz); };
const W = []; for (let k = -2; k < 761; k++) W.push(day(k));
for (let k = 0; k < 760; k++) {
  const dt = new Date(Date.UTC(y0, m0, 1 + k)), o = W[k + 2]; if (!o) continue;
  const i = o.tithi[0].i, mr = o.moonrise ? Math.floor(P.at(o.moonrise).elong / 12) : -1, ks = window.VV_FESTIVALS.on(W[k + 1], o, W[k], W[k + 3]).map(f => f.name);
  if (i === 14) ks.push('Purnima'); if (i === 29) ks.push('Amavasya');
  if (i === 10) ks.push('Shukla Ekadashi'); if (i === 25) ks.push('Krishna Ekadashi');
  if (mr === 18) ks.push('Sankashti Chaturthi'); if (mr === 14 && i !== 14) ks.push('Purnima vrat (fast)');
  if (ks.length) out[dt.toISOString().slice(0, 10)] = ks;
}
require('fs').writeFileSync(__dirname + '/../data/keydays.json', JSON.stringify(out));
console.log(Object.keys(out).length, 'key days written');

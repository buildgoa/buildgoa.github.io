/* Vidyavana festival days, worked out from the panchang (lunar month named the amanta way, as in Goa and Maharashtra).
   Each festival is kept on the day its tithi is running at the moment the tradition uses:
   rise = sunrise, noon = midday, aft = afternoon, eve = just after sunset (pradosh), night = midnight (nishita).
   Used by the month calendar (app.js) and by tools/keydays.js for phone reminders. Needs panchang.js (VV_PANCHANG). */
(function () {
  // [name, emoji, lunar month, tithi index (0 = Shukla Pratipada ... 14 = Purnima, 15 = Krishna Pratipada ... 29 = Amavasya), moment]
  var F = [
    ['Makar Sankranti', '🪁', '', 'sun', 9], // the Sun enters Makara; if that happens after sunset, the festival is the next day
    ['Gudi Padwa (Hindu New Year)', '🚩', 'Chaitra', 0, 'rise'],
    ['Ram Navami', '🏹', 'Chaitra', 8, 'noon'],
    ['Hanuman Jayanti', '🙏', 'Chaitra', 14, 'rise'],
    ['Akshaya Tritiya', '✨', 'Vaishakha', 2, 'rise'],
    ['Ashadhi Ekadashi', '🚩', 'Ashadha', 10, 'rise'],
    ['Guru Purnima', '🙏', 'Ashadha', 14, 'rise'],
    ['Nag Panchami', '🐍', 'Shravana', 4, 'rise'],
    ['Raksha Bandhan', '🧵', 'Shravana', 14, 'rise'],
    ['Krishna Janmashtami', '🦚', 'Shravana', 22, 'night'],
    ['Ganesh Chaturthi', '🌺', 'Bhadrapada', 3, 'noon'],
    ['Anant Chaturdashi', '🌺', 'Bhadrapada', 13, 'rise'],
    ['Navaratri begins', '🪔', 'Ashwin', 0, 'rise'],
    ['Dussehra (Vijayadashami)', '🏹', 'Ashwin', 9, 'aft'],
    ['Narak Chaturdashi (Diwali)', '🪔', 'Ashwin', 28, 'rise'],
    ['Lakshmi Puja (Diwali)', '🪔', 'Ashwin', 29, 'eve'],
    ['Bali Pratipada (Diwali Padwa)', '🪔', 'Kartika', 0, 'rise'],
    ['Bhau Beej', '🪔', 'Kartika', 1, 'rise'],
    ['Kartiki Ekadashi', '🚩', 'Kartika', 10, 'rise'],
    ['Tulsi Vivah', '🌿', 'Kartika', 11, 'rise'],
    ['Tripurari Purnima (Dev Deepavali)', '🪔', 'Kartika', 14, 'rise'],
    ['Gita Jayanti', '📖', 'Margashirsha', 10, 'rise'],
    ['Datta Jayanti', '🙏', 'Margashirsha', 14, 'eve'],
    ['Vasant Panchami', '🎶', 'Magha', 4, 'rise'],
    ['Maha Shivaratri', '🔱', 'Magha', 28, 'night'],
    ['Holika Dahan', '🔥', 'Phalguna', 14, 'eve'],
    ['Holi / Shigmo (colours)', '🎨', 'Phalguna', 'after', 'Holika Dahan'] // always the day after Holika Dahan
  ];
  // the part of the day each tradition looks at: sunrise; madhyahna (3rd fifth of daytime); aparahna (4th fifth);
  // pradosh (about 2 h 24 min after sunset); nishita (the muhurta around midnight)
  function win(o, w) {
    var r = o.rise.getTime(), s = o.set.getTime(), n = o.nextRise ? o.nextRise.getTime() : r + 864e5, d = s - r, mid = (s + n) / 2;
    return w === 'noon' ? [r + d * 0.4, r + d * 0.6] : w === 'aft' ? [r + d * 0.6, r + d * 0.8] : w === 'eve' ? [s, s + 144 * 60e3] : w === 'night' ? [mid - 24 * 60e3, mid + 24 * 60e3] : [r, r];
  }
  function ti(P, t) { return Math.floor(((P.at(new Date(t)).elong % 360) + 360) % 360 / 12); }
  // does tithi t run at any time inside this day's window?
  function overlaps(P, o, w, t) { var x = win(o, w), a = ti(P, x[0]), b = ti(P, x[1]); return a === t || b === t || (a === (t + 29) % 30 && b === (t + 1) % 30); }
  // festivals on day `o`, given the day before `prev`, the one before that `pp` and the day after `nx` (all from VV_PANCHANG.compute)
  // a festival goes on the first day whose window touches its tithi; if the tithi slips between two windows (kshaya), on the day it began
  function on(prev, o, pp, nx) {
    var P = window.VV_PANCHANG, out = [], ok = function (x) { return x && x.rise && x.set && x.masa; };
    if (!ok(o) || !ok(prev)) return out;
    F.forEach(function (f) {
      if (f[3] === 'sun') { var rs = function (t) { return Math.floor(P.at(t).sidSun / 30); }; if (rs(prev.set) !== f[4] && rs(o.set) === f[4]) out.push({ name: f[0], icon: f[1] }); return; }
      if (f[3] === 'after') { if (ok(pp) && on(pp, prev, null, o).some(function (x) { return x.name === f[4]; })) out.push({ name: f[0], icon: f[1] }); return; }
      if (o.masa.adhika) return; // no lunar festival in an extra (adhika) month
      var t = f[3], w = f[4], here = overlaps(P, o, w, t), before = overlaps(P, prev, w, t), skip = false;
      if (!here && !before && ok(nx) && !overlaps(P, nx, w, t)) { var e = win(o, w)[1], e2 = win(nx, w)[0]; skip = ti(P, e) === (t + 29) % 30 && ti(P, e2) === (t + 1) % 30; }
      if (!(here && !before) && !skip) return;
      if ((skip ? nx.masa.en : o.masa.en) === f[2]) out.push({ name: f[0], icon: f[1] }); // a skipped Pratipada belongs to the month that starts the next day
    });
    return out;
  }
  window.VV_FESTIVALS = { list: F, on: on };
})();

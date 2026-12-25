/* Vidyavana festival days, worked out from the panchang (lunar month named the amanta way, as in Goa and Maharashtra).
   Each festival is kept on the day its tithi is running at the moment the tradition uses:
   rise = sunrise, noon = midday, aft = afternoon, eve = just after sunset (pradosh), night = midnight (nishita).
   Used by the month calendar (app.js) and by tools/keydays.js for phone reminders. Needs panchang.js (VV_PANCHANG). */
(function () {
  // [name, emoji, lunar month, tithi index (0 = Shukla Pratipada ... 14 = Purnima, 15 = Krishna Pratipada ... 29 = Amavasya), moment]
  var F = [
    ['Gudi Padwa (Hindu New Year)', '🚩', 'Chaitra', 0, 'rise'],
    ['Ram Navami', '🏹', 'Chaitra', 8, 'noon'],
    ['Hanuman Jayanti', '🙏', 'Chaitra', 14, 'rise'],
    ['Akshaya Tritiya', '✨', 'Vaishakha', 2, 'rise'],
    ['Ashadhi Ekadashi', '🚩', 'Ashadha', 10, 'rise'],
    ['Guru Purnima', '🙏', 'Ashadha', 14, 'rise'],
    ['Nag Panchami', '🐍', 'Shravana', 4, 'rise'],
    ['Raksha Bandhan', '🧵', 'Shravana', 14, 'rise'],
    ['Krishna Janmashtami', '🦚', 'Shravana', 22, 'night'],
    ['Ganesh Chaturthi', '🐘', 'Bhadrapada', 3, 'noon'],
    ['Anant Chaturdashi', '🐘', 'Bhadrapada', 13, 'rise'],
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
  function moment(o, w) {
    var r = o.rise.getTime(), s = o.set.getTime(), n = (o.nextRise || o.rise).getTime() + (o.nextRise ? 0 : 864e5);
    return new Date(w === 'noon' ? (r + s) / 2 : w === 'aft' ? r + (s - r) * 0.65 : w === 'eve' ? s + 40 * 60e3 : w === 'night' ? (s + n) / 2 : r);
  }
  function tithiAt(P, o, w) { return Math.floor(((P.at(moment(o, w)).elong % 360) + 360) % 360 / 12); }
  // festivals on day `o`, given the day before `prev` and the one before that `pp` (all from VV_PANCHANG.compute)
  function on(prev, o, pp) {
    var P = window.VV_PANCHANG, out = [];
    if (!o || !prev || !o.rise || !o.set || !prev.rise || !prev.set || !o.masa || o.masa.adhika) return out;
    F.forEach(function (f) {
      if (f[3] === 'after') { if (pp && on(pp, prev).some(function (x) { return x.name === f[4]; })) out.push({ name: f[0], icon: f[1] }); return; }
      var a = tithiAt(P, prev, f[4]), b = tithiAt(P, o, f[4]), t = f[3];
      var hit = a !== t && (b === t || (a === (t + 29) % 30 && b === (t + 1) % 30)); // running at the moment, or skipped (kshaya) between the two moments
      if (!hit) return;
      if (o.masa.en === f[2]) out.push({ name: f[0], icon: f[1] });
    });
    return out;
  }
  window.VV_FESTIVALS = { list: F, on: on };
})();

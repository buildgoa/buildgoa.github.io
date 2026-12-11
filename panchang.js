/* Vidyavana panchang: Drik Ganita calculation on the device.
   Sun and Moon positions from Astronomy Engine (MIT, vendor/astronomy.min.js).
   Lahiri (Chitrapaksha) ayanamsha, amanta months, Shaka Samvat (starts on Chaitra Shukla Pratipada).
   Conventions follow Drik Panchang: sunrise = upper limb with refraction; moonrise = centre of the Moon
   on the horizon; elements listed from sunrise to the next sunrise; times rounded to the minute. */
(function () {
  'use strict';
  var A = window.Astronomy;
  var T = {
    tithi: [['Pratipada', 'प्रतिपदा'], ['Dwitiya', 'द्वितीया'], ['Tritiya', 'तृतीया'], ['Chaturthi', 'चतुर्थी'], ['Panchami', 'पञ्चमी'], ['Shashthi', 'षष्ठी'], ['Saptami', 'सप्तमी'], ['Ashtami', 'अष्टमी'], ['Navami', 'नवमी'], ['Dashami', 'दशमी'], ['Ekadashi', 'एकादशी'], ['Dwadashi', 'द्वादशी'], ['Trayodashi', 'त्रयोदशी'], ['Chaturdashi', 'चतुर्दशी'], ['Purnima', 'पूर्णिमा'], ['Amavasya', 'अमावस्या']],
    nak: [['Ashwini', 'अश्विनी'], ['Bharani', 'भरणी'], ['Krittika', 'कृत्तिका'], ['Rohini', 'रोहिणी'], ['Mrigashira', 'मृगशिरा'], ['Ardra', 'आर्द्रा'], ['Punarvasu', 'पुनर्वसु'], ['Pushya', 'पुष्य'], ['Ashlesha', 'आश्लेषा'], ['Magha', 'मघा'], ['Purva Phalguni', 'पूर्वा फाल्गुनी'], ['Uttara Phalguni', 'उत्तरा फाल्गुनी'], ['Hasta', 'हस्त'], ['Chitra', 'चित्रा'], ['Swati', 'स्वाती'], ['Vishakha', 'विशाखा'], ['Anuradha', 'अनुराधा'], ['Jyeshtha', 'ज्येष्ठा'], ['Mula', 'मूल'], ['Purva Ashadha', 'पूर्वाषाढा'], ['Uttara Ashadha', 'उत्तराषाढा'], ['Shravana', 'श्रवण'], ['Dhanishtha', 'धनिष्ठा'], ['Shatabhisha', 'शतभिषा'], ['Purva Bhadrapada', 'पूर्वा भाद्रपदा'], ['Uttara Bhadrapada', 'उत्तरा भाद्रपदा'], ['Revati', 'रेवती']],
    yoga: [['Vishkambha', 'विष्कम्भ'], ['Priti', 'प्रीति'], ['Ayushman', 'आयुष्मान्'], ['Saubhagya', 'सौभाग्य'], ['Shobhana', 'शोभन'], ['Atiganda', 'अतिगण्ड'], ['Sukarma', 'सुकर्मा'], ['Dhriti', 'धृति'], ['Shula', 'शूल'], ['Ganda', 'गण्ड'], ['Vriddhi', 'वृद्धि'], ['Dhruva', 'ध्रुव'], ['Vyaghata', 'व्याघात'], ['Harshana', 'हर्षण'], ['Vajra', 'वज्र'], ['Siddhi', 'सिद्धि'], ['Vyatipata', 'व्यतीपात'], ['Variyana', 'वरीयान्'], ['Parigha', 'परिघ'], ['Shiva', 'शिव'], ['Siddha', 'सिद्ध'], ['Sadhya', 'साध्य'], ['Shubha', 'शुभ'], ['Shukla', 'शुक्ल'], ['Brahma', 'ब्रह्म'], ['Indra', 'इन्द्र'], ['Vaidhriti', 'वैधृति']],
    kar7: [['Bava', 'बव'], ['Balava', 'बालव'], ['Kaulava', 'कौलव'], ['Taitila', 'तैतिल'], ['Garaja', 'गर'], ['Vanija', 'वणिज'], ['Vishti', 'विष्टि']],
    karF: [['Shakuni', 'शकुनि'], ['Chatushpada', 'चतुष्पाद'], ['Naga', 'नाग']], kim: ['Kimstughna', 'किंस्तुघ्न'],
    rashi: [['Mesha', 'मेष'], ['Vrishabha', 'वृषभ'], ['Mithuna', 'मिथुन'], ['Karka', 'कर्क'], ['Simha', 'सिंह'], ['Kanya', 'कन्या'], ['Tula', 'तुला'], ['Vrishchika', 'वृश्चिक'], ['Dhanu', 'धनु'], ['Makara', 'मकर'], ['Kumbha', 'कुम्भ'], ['Meena', 'मीन']],
    masa: [['Chaitra', 'चैत्र'], ['Vaishakha', 'वैशाख'], ['Jyeshtha', 'ज्येष्ठ'], ['Ashadha', 'आषाढ'], ['Shravana', 'श्रावण'], ['Bhadrapada', 'भाद्रपद'], ['Ashwin', 'आश्विन'], ['Kartika', 'कार्तिक'], ['Margashirsha', 'मार्गशीर्ष'], ['Pausha', 'पौष'], ['Magha', 'माघ'], ['Phalguna', 'फाल्गुन']],
    vara: [['Ravivara', 'रविवार'], ['Somavara', 'सोमवार'], ['Mangalavara', 'मङ्गलवार'], ['Budhavara', 'बुधवार'], ['Guruvara', 'गुरुवार'], ['Shukravara', 'शुक्रवार'], ['Shanivara', 'शनिवार']],
    samv: ['Prabhava', 'Vibhava', 'Shukla', 'Pramoda', 'Prajapati', 'Angirasa', 'Shrimukha', 'Bhava', 'Yuva', 'Dhatri', 'Ishvara', 'Bahudhanya', 'Pramathi', 'Vikrama', 'Vrisha', 'Chitrabhanu', 'Svabhanu', 'Tarana', 'Parthiva', 'Vyaya', 'Sarvajit', 'Sarvadhari', 'Virodhi', 'Vikriti', 'Khara', 'Nandana', 'Vijaya', 'Jaya', 'Manmatha', 'Durmukhi', 'Hevilambi', 'Vilambi', 'Vikari', 'Sharvari', 'Plava', 'Shubhakrit', 'Shobhakrit', 'Krodhi', 'Vishvavasu', 'Parabhava', 'Plavanga', 'Kilaka', 'Saumya', 'Sadharana', 'Virodhikrit', 'Paridhavi', 'Pramadi', 'Ananda', 'Rakshasa', 'Nala', 'Pingala', 'Kalayukti', 'Siddharthi', 'Raudra', 'Durmati', 'Dundubhi', 'Rudhirodgari', 'Raktakshi', 'Krodhana', 'Akshaya']
  };
  function norm(x) { return ((x % 360) + 360) % 360; }
  // Lahiri: 23.245524743 deg on 1956-03-21 (JD 2435553.5), carried by general precession in longitude (IAU 1976)
  function ayanamsa(t) {
    var p = function (T) { return (5029.0966 * T + 1.11113 * T * T - 0.000006 * T * T * T) / 3600; };
    return 23.245524743 + p(t.tt / 36525) - p((2435553.5 - 2451545.0) / 36525);
  }
  function sunLon(t) { return A.SunPosition(t).elon; }
  function moonLon(t) { return A.EclipticGeoMoon(t).lon; }
  function elong(t) { return norm(moonLon(t) - sunLon(t)); }
  function sidMoon(t) { return norm(moonLon(t) - ayanamsa(t)); }
  function sidSun(t) { return norm(sunLon(t) - ayanamsa(t)); }
  function yogaArc(t) { return norm(sidMoon(t) + sidSun(t)); }
  function endOf(f, t0, target) {
    var g = function (t) { var d = norm(f(t) - target); return d > 180 ? d - 360 : d; };
    return A.Search(g, t0, t0.AddDays(2), { dt_tolerance_seconds: 1 });
  }
  function newMoonBefore(t) { // latest new moon at or before t
    var c = A.SearchMoonPhase(0, t.AddDays(-31), 31);
    for (;;) { var n = A.SearchMoonPhase(0, c.AddDays(1), 31); if (!n || n.ut > t.ut) return c; c = n; }
  }

  /* y, m, d: the local calendar date; lat, lon in degrees; tz: hours east of UTC for that place */
  function compute(y, m, d, lat, lon, tz) {
    var obs = new A.Observer(lat, lon, 0);
    var midnight = A.MakeTime(new Date(Date.UTC(y, m - 1, d) - tz * 3600e3));
    var rise = A.SearchRiseSet(A.Body.Sun, obs, +1, midnight, 1);
    if (!rise) return null; // polar day or night
    var set = A.SearchRiseSet(A.Body.Sun, obs, -1, rise, 1);
    var nextRise = A.SearchRiseSet(A.Body.Sun, obs, +1, set, 1);
    var prevSet = A.SearchRiseSet(A.Body.Sun, obs, -1, rise.AddDays(-1), 1);
    var inDay = function (e) { return e && e.ut < nextRise.ut ? e.date : null; };
    var mrise = inDay(A.SearchAltitude(A.Body.Moon, obs, +1, rise, 1.1, 0));
    var mset = inDay(A.SearchAltitude(A.Body.Moon, obs, -1, rise, 1.1, 0));

    // every element that prevails between sunrise and the next sunrise, with its end time
    function list(f, span, name) {
      var res = [], tt = rise;
      for (var k = 0; k < 5; k++) {
        var i = Math.floor(f(tt) / span), e = endOf(f, tt, norm((i + 1) * span));
        res.push({ i: i, name: name(i), end: e ? e.date : null });
        if (!e || e.ut >= nextRise.ut) break;
        tt = e.AddDays(1 / 1440);
      }
      return res;
    }
    var out = { rise: rise.date, set: set.date, nextRise: nextRise.date, moonrise: mrise, moonset: mset, tz: tz };
    out.tithi = list(elong, 12, function (i) { var n = i === 14 ? T.tithi[14] : i === 29 ? T.tithi[15] : T.tithi[i % 15]; return { en: n[0], dv: n[1], paksha: i < 15 ? 'Shukla' : 'Krishna' }; });
    out.nakshatra = list(sidMoon, 360 / 27, function (i) { return { en: T.nak[i][0], dv: T.nak[i][1] }; });
    out.yoga = list(yogaArc, 360 / 27, function (i) { return { en: T.yoga[i][0], dv: T.yoga[i][1] }; });
    out.karana = list(elong, 6, function (i) { var n = i === 0 ? T.kim : i >= 57 ? T.karF[i - 57] : T.kar7[(i - 1) % 7]; return { en: n[0], dv: n[1] }; });
    var w = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    out.vara = { en: T.vara[w][0], dv: T.vara[w][1], w: w };
    out.paksha = out.tithi[0].name.paksha;
    out.sunRashi = { en: T.rashi[Math.floor(sidSun(rise) / 30)][0], dv: T.rashi[Math.floor(sidSun(rise) / 30)][1] };
    out.moonRashi = { en: T.rashi[Math.floor(sidMoon(rise) / 30)][0], dv: T.rashi[Math.floor(sidMoon(rise) / 30)][1] };

    // amanta month: named from the Sun's sidereal sign at the new moon that began it; adhika when no sankranti falls in it
    var pnm = newMoonBefore(rise), nnm = A.SearchMoonPhase(0, rise, 31);
    var r1 = Math.floor(sidSun(pnm) / 30), r2 = Math.floor(sidSun(nnm) / 30), mi = (r1 + 1) % 12;
    out.masa = { en: T.masa[mi][0], dv: T.masa[mi][1], adhika: r1 === r2 };

    // Shaka year begins on Chaitra Shukla Pratipada: the first sunrise after the Chaitra new moon,
    // or the day of the new moon itself when Pratipada ends before that sunrise
    var cur = newMoonBefore(nextRise), cnm = null;
    for (var k = 0; k < 15 && !cnm; k++) {
      var nx = A.SearchMoonPhase(0, cur.AddDays(1), 31);
      if (Math.floor(sidSun(cur) / 30) === 11 && Math.floor(sidSun(nx) / 30) !== 11) cnm = cur;
      else cur = A.SearchMoonPhase(0, cur.AddDays(-31), 30);
    }
    var loc = function (dt) { var x = new Date(dt.getTime() + tz * 3600e3); return Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate()); };
    var r0 = A.SearchRiseSet(A.Body.Sun, obs, +1, cnm, 1), pEnd = endOf(elong, cnm.AddDays(1 / 1440), 12);
    var startDay = pEnd.ut < r0.ut ? loc(cnm.date) : loc(r0.date);
    var ny = new Date(cnm.date.getTime() + tz * 3600e3).getUTCFullYear();
    var shaka = Date.UTC(y, m - 1, d) >= startDay ? ny - 78 : ny - 79;
    out.shaka = shaka; out.samvatsara = T.samv[(shaka + 11) % 60];

    // parts of the day
    var dayMs = set.date - rise.date, seg = dayMs / 8, R = rise.date.getTime();
    var part = function (k) { return [new Date(R + seg * (k - 1)), new Date(R + seg * k)]; };
    out.rahu = part([8, 2, 7, 5, 6, 4, 3][w]); out.yama = part([5, 4, 3, 2, 1, 7, 6][w]); out.gulika = part([7, 6, 5, 4, 3, 2, 1][w]);
    var mu = dayMs / 15; out.abhijit = w === 3 ? null : [new Date(R + mu * 7), new Date(R + mu * 8)];
    var nmu = (rise.date - prevSet.date) / 15; out.brahma = [new Date(R - 2 * nmu), new Date(R - nmu)];
    return out;
  }
  // positions at any moment, for the lesson: elongation and sidereal (Lahiri) longitudes in degrees
  function at(date) { var t = A.MakeTime(date); return { elong: elong(t), sidMoon: sidMoon(t), sidSun: sidSun(t), ayanamsa: ayanamsa(t), phase: A.MoonPhase(date) }; }
  window.VV_PANCHANG = { compute: compute, ayanamsa: ayanamsa, at: at, names: T };
})();

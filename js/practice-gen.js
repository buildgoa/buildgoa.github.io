/* Vidyavana exam practice: question engine (works in the browser and in Node).
   Every maths and reasoning question is made from a seed, and its answer is computed, never typed by hand.
   The same id always gives the same question, so a mistake can be brought back exactly, or as "same kind, new numbers".
   VVGen.make('percent:12345') -> { id, topic, q, o:[4 options], a: index, s:[steps] }
   tools/practice-test.js re-solves the questions by a different method. */
(function (root) {
  'use strict';
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function R(r) { // small helpers around one random stream
    var o = {
      i: function (a, b) { return a + Math.floor(r() * (b - a + 1)); },
      p: function (l) { return l[Math.floor(r() * l.length)]; },
      sh: function (l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; },
      b: function () { return r() < .5; }
    }; return o;
  }
  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
  function N(x) { var s = Math.round(x * 100) / 100; return s.toLocaleString('en-IN'); }
  function dy(v) { return N(v) + (v === 1 ? ' day' : ' days'); }
  function rup(x) { return '₹' + N(x); }
  // numeric options: the answer, the usual mistakes first, then near values
  function num(x, a, wrong, f, step) {
    f = f || N; var seen = {}, w = []; seen[f(a)] = 1;
    function add(v) { if (w.length < 3 && isFinite(v) && v > 0 && (a !== Math.round(a) || v === Math.round(v)) && Math.abs(v * 100 - Math.round(v * 100)) < 1e-6 && !seen[f(v)]) { seen[f(v)] = 1; w.push(f(v)); } }
    wrong.forEach(add); step = step || Math.max(1, Math.round(a / 10));
    x.sh([1, -1, 2, -2]).concat([3, 4, 5, 6]).forEach(function (k) { add(a + k * step); });
    return { a: f(a), w: w };
  }
  function out(q, o, s) { return { q: q, a: o.a, w: o.w, s: s }; }
  var NAMES = ['Asha', 'Ravi', 'Meena', 'Arjun', 'Farida', 'Joseph', 'Kiran', 'Leela', 'Manoj', 'Nisha', 'Omkar', 'Priya', 'Sanjay', 'Tara', 'Usha', 'Vikram'];
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var FOUR = ['Only conclusion I follows', 'Only conclusion II follows', 'Both I and II follow', 'Neither I nor II follows'];

  var G = {};
  /* ================= Maths ================= */
  G.percent = [function (x) {
    var p = x.p([5, 12, 15, 18, 20, 24, 25, 35, 40, 45, 60, 75]), n = x.i(4, 48) * 25, a = p * n / 100;
    return out('What is ' + p + '% of ' + N(n) + '?', num(x, a, [n - a, a / 10, a + n / 100]), [p + '% means ' + p + ' out of every 100.', p + '/100 × ' + N(n) + ' = <b>' + N(a) + '</b>']);
  }, function (x) {
    var up = x.b(), p = x.p([5, 10, 12, 15, 20, 25, 30, 40, 50]), a = x.i(2, 30) * 100, b = up ? a * (100 + p) / 100 : a * (100 - p) / 100;
    return out('A price changes from ' + rup(a) + ' to ' + rup(b) + '. What is the percentage ' + (up ? 'increase' : 'decrease') + '?', num(x, p, [Math.round(Math.abs(b - a) / b * 100), p + 5, 100 - p], function (v) { return N(v) + '%'; }, 5),
      ['Change = ' + rup(Math.abs(b - a)) + '.', 'Always divide by the <b>old</b> price: ' + N(Math.abs(b - a)) + ' ÷ ' + N(a) + ' × 100 = <b>' + p + '%</b>']);
  }, function (x) {
    var p = x.p([10, 20, 30, 40, 50]), q = x.p([10, 20, 30, 40]), net = p - q - p * q / 100;
    while (net === 0 || net === p - q) { q = x.p([10, 20, 30, 40]); p = x.p([10, 20, 30, 40, 50]); net = p - q - p * q / 100; }
    var f = function (v) { return Math.abs(v) + '% ' + (v > 0 ? 'increase' : 'decrease'); }, w = [], seen = {}; seen[f(net)] = 1;
    [p - q, -net, p + q, net + 2, net - 2, net + 5].forEach(function (v) { if (v && w.length < 3 && !seen[f(v)]) { seen[f(v)] = 1; w.push(f(v)); } });
    return { q: 'A salary is raised by ' + p + '% and then cut by ' + q + '%. What is the net change?', a: f(net), w: w, s: ['Take the salary as 100. After the raise it is ' + (100 + p) + '.', 'A cut of ' + q + '% of ' + (100 + p) + ' is ' + N((100 + p) * q / 100) + ', leaving ' + N(100 + net) + '.', 'Net change = <b>' + f(net) + '</b>. The two percentages do not simply subtract.'] };
  }];
  G.profit = [function (x) {
    var g = x.b(), p = x.p([5, 8, 10, 12, 15, 20, 25]), c = x.i(2, 40) * 100, s = g ? c * (100 + p) / 100 : c * (100 - p) / 100;
    return out('An article bought for ' + rup(c) + ' is sold at a ' + (g ? 'profit' : 'loss') + ' of ' + p + '%. What is the selling price?', num(x, s, [2 * c - s, c + p, s + c / 100 * 5], rup, c / 20), [(g ? 'Profit' : 'Loss') + ' = ' + p + '% of ' + rup(c) + ' = ' + rup(c * p / 100) + '.', 'Selling price = ' + N(c) + (g ? ' + ' : ' − ') + N(c * p / 100) + ' = <b>' + rup(s) + '</b>']);
  }, function (x) {
    var p = x.p([10, 20, 25, 40, 50]), c = x.i(2, 30) * 100, s = c * (100 + p) / 100;
    return out('By selling a bag for ' + rup(s) + ', a shopkeeper gains ' + p + '%. What did the bag cost him?', num(x, c, [s * (100 - p) / 100, s - p, c + 50], rup, 50), ['Selling price = ' + (100 + p) + '% of the cost price.', 'Cost price = ' + N(s) + ' × 100 ÷ ' + (100 + p) + ' = <b>' + rup(c) + '</b>', 'Taking ' + p + '% off the selling price is the common mistake.']);
  }, function (x) {
    var d, m, c, s, k = 0; do { m = x.i(4, 30) * 100; d = x.p([10, 15, 20, 25]); s = m * (100 - d) / 100; c = s / (1 + x.p([10, 20, 25, 50]) / 100); k++; } while (c !== Math.round(c) && k < 400);
    if (c !== Math.round(c)) { m = 1500; d = 20; s = 1200; c = 1000; }
    var g = Math.round((s - c) / c * 100);
    return out('A shirt costs a trader ' + rup(c) + '. He marks it at ' + rup(m) + ' and gives a ' + d + '% discount. What is his profit percentage?', num(x, g, [Math.round((s - c) / s * 100), Math.round((m - c) / c * 100), Math.round((m - c) / c * 100) - d], function (v) { return N(v) + '%'; }, 5), ['Selling price = ' + N(m) + ' − ' + d + '% = ' + rup(s) + '.', 'Profit = ' + rup(s - c) + ' on a cost of ' + rup(c) + '.', N(s - c) + ' ÷ ' + N(c) + ' × 100 = <b>' + g + '%</b>']);
  }];
  G.ratio = [function (x) {
    var a = x.i(1, 7), b = x.i(1, 7), c = x.i(1, 7); while (a === b || gcd(gcd(a, b), c) > 1) { a = x.i(1, 7); b = x.i(1, 7); }
    var u = x.i(3, 40) * 20, t = (a + b + c) * u, n = x.sh(NAMES), w = x.i(0, 2), v = [a, b, c][w] * u;
    return out(rup(t) + ' is shared among ' + n[0] + ', ' + n[1] + ' and ' + n[2] + ' in the ratio ' + a + ' : ' + b + ' : ' + c + '. How much does ' + n[w] + ' get?', num(x, v, [[a, b, c][(w + 1) % 3] * u, [a, b, c][(w + 2) % 3] * u, v + u], rup, u), ['Total parts = ' + (a + b + c) + ', so one part = ' + rup(t) + ' ÷ ' + (a + b + c) + ' = ' + rup(u) + '.', n[w] + ' gets ' + [a, b, c][w] + ' parts = <b>' + rup(v) + '</b>']);
  }, function (x) {
    var p, q, n; do { p = x.i(8, 40); q = x.i(10, 60); n = x.i(3, 12); } while (p >= q || gcd(p, q) < 4 || gcd(p + n, q + n) < 2);
    var g = gcd(p, q), h = gcd(p + n, q + n), nm = x.sh(NAMES);
    return out('The ages of ' + nm[0] + ' and ' + nm[1] + ' are in the ratio ' + p / g + ' : ' + q / g + '. After ' + n + ' years the ratio will be ' + (p + n) / h + ' : ' + (q + n) / h + '. How old is ' + nm[0] + ' now?', num(x, p, [q, p + n, p / g * (g - 1)], function (v) { return N(v) + ' years'; }, p / g), ['Let the ages be ' + p / g + 'k and ' + q / g + 'k.', '(' + p / g + 'k + ' + n + ') ÷ (' + q / g + 'k + ' + n + ') = ' + (p + n) / h + '/' + (q + n) / h + ', which gives k = ' + g + '.', nm[0] + ' is ' + p / g + ' × ' + g + ' = <b>' + p + ' years</b>']);
  }];
  G.average = [function (x) {
    var n = x.i(4, 20), a = x.i(20, 60), d = x.i(1, 4), b = a + d, v = b * (n + 1) - a * n;
    return out('The average age of ' + n + ' people is ' + a + ' years. When one more person joins, the average becomes ' + b + ' years. How old is the new person?', num(x, v, [b, a + n, v - d], function (z) { return N(z) + ' years'; }, d + 1), ['Old total = ' + n + ' × ' + a + ' = ' + n * a + '. New total = ' + (n + 1) + ' × ' + b + ' = ' + (n + 1) * b + '.', 'New person = ' + (n + 1) * b + ' − ' + n * a + ' = <b>' + v + ' years</b>']);
  }, function (x) {
    var n = x.i(5, 12), o = x.i(45, 60), d = x.p([.5, 1, 1.5, 2, 2.5, 3]), v = o + n * d; while (v !== Math.round(v)) { n++; v = o + n * d; }
    return out('In a group of ' + n + ' people, one person weighing ' + o + ' kg is replaced by a new person, and the average weight goes up by ' + d + ' kg. What does the new person weigh?', num(x, v, [o + d, n * d, v - o + 10], function (z) { return N(z) + ' kg'; }, 2), ['The total goes up by ' + n + ' × ' + d + ' = ' + N(n * d) + ' kg.', 'New person = ' + o + ' + ' + N(n * d) + ' = <b>' + N(v) + ' kg</b>']);
  }, function (x) {
    var n = x.p([5, 7, 9]), s = x.i(5, 40) * 2, f = n - 1, avg = s + f;
    return out('What is the average of ' + n + ' even numbers in a row, starting with ' + s + '?', num(x, avg, [avg + 1, avg + 2, s + n], N, 2), ['The numbers are ' + s + ', ' + (s + 2) + ', … ' + (s + 2 * f) + '.', 'For evenly spaced numbers the average is the middle one: (' + s + ' + ' + (s + 2 * f) + ') ÷ 2 = <b>' + avg + '</b>']);
  }];
  G.interest = [function (x) {
    var p = x.i(4, 60) * 500, r = x.p([4, 5, 6, 8, 10, 12]), t = x.i(2, 6), i = p * r * t / 100;
    return out('What is the simple interest on ' + rup(p) + ' at ' + r + '% a year for ' + t + ' years?', num(x, i, [p + i, i / t, p * r * (t + 1) / 100], rup, p * r / 100), ['SI = P × R × T ÷ 100', '= ' + N(p) + ' × ' + r + ' × ' + t + ' ÷ 100 = <b>' + rup(i) + '</b>']);
  }, function (x) {
    var p = x.i(1, 20) * 2000, r = x.p([5, 10, 20]), a = p * (100 + r) * (100 + r) / 10000, c = a - p;
    return out('What is the compound interest on ' + rup(p) + ' for 2 years at ' + r + '% a year, compounded yearly?', num(x, c, [p * r * 2 / 100, a, c + p * r * r / 10000], rup, p * r / 200), ['Year 1: ' + r + '% of ' + rup(p) + ' = ' + rup(p * r / 100) + '.', 'Year 2: ' + r + '% of ' + rup(p + p * r / 100) + ' = ' + rup((p + p * r / 100) * r / 100) + '.', 'Total = <b>' + rup(c) + '</b>. Simple interest would be only ' + rup(p * r * 2 / 100) + '.']);
  }, function (x) {
    var p = x.i(1, 20) * 2000, r = x.p([5, 10, 20]), d = p * r * r / 10000;
    return out('The difference between compound and simple interest on a sum for 2 years at ' + r + '% a year is ' + rup(d) + '. What is the sum?', num(x, p, [p / 2, d * 100 / r, p + 2000], rup, 1000), ['For 2 years the difference = P × (R/100)².', 'P = ' + N(d) + ' × (100/' + r + ')² = <b>' + rup(p) + '</b>']);
  }];
  G.work = [function (x) {
    var a, b; do { a = x.i(4, 60); b = x.i(4, 60); } while (a >= b || (a * b) % (a + b)); var t = a * b / (a + b), n = x.sh(NAMES);
    return out(n[0] + ' can finish a job in ' + a + ' days and ' + n[1] + ' in ' + b + ' days. Working together, how long will they take?', num(x, t, [(a + b) / 2, a + b, b - a], dy, 1), ['In one day they do 1/' + a + ' + 1/' + b + ' of the job = 1/' + t + '.', 'So together they need <b>' + t + ' days</b>. It is always less than the faster person alone.']);
  }, function (x) {
    var a, b; do { a = x.i(4, 60); b = x.i(4, 60); } while (a >= b || (a * b) % (a + b)); var t = a * b / (a + b), n = x.sh(NAMES);
    return out(n[0] + ' and ' + n[1] + ' together finish a job in ' + t + ' days. ' + n[0] + ' alone takes ' + a + ' days. How long would ' + n[1] + ' take alone?', num(x, b, [a + t, a - t, 2 * a], dy, 2), ['One day of ' + n[1] + ' = 1/' + t + ' − 1/' + a + ' = 1/' + b + ' of the job.', 'So ' + n[1] + ' needs <b>' + b + ' days</b>.']);
  }, function (x) {
    var m, d, k; do { m = x.i(4, 24); d = x.i(4, 24); k = x.i(3, 36); } while (k === m || (m * d) % k); var t = m * d / k;
    return out(m + ' workers build a wall in ' + d + ' days. At the same pace, how long would ' + k + ' workers take?', num(x, t, [d * k / m, d + (k > m ? 2 : -2), t + 2], dy, 1), ['Total work = ' + m + ' × ' + d + ' = ' + m * d + ' worker-days.', m * d + ' ÷ ' + k + ' = <b>' + t + (t === 1 ? ' day' : ' days') + '</b>. ' + (k > m ? 'More workers, fewer days.' : 'Fewer workers, more days.')]);
  }];
  G.speed = [function (x) {
    var v = x.i(6, 24) * 5, t = x.i(2, 9), d = v * t;
    return out('A bus covers ' + N(d) + ' km in ' + t + ' hours. At the same speed, how far will it go in ' + (t + 2) + ' hours?', num(x, v * (t + 2), [d + 2, d + v, d * 2], function (z) { return N(z) + ' km'; }, v), ['Speed = ' + N(d) + ' ÷ ' + t + ' = ' + v + ' km/h.', v + ' × ' + (t + 2) + ' = <b>' + N(v * (t + 2)) + ' km</b>']);
  }, function (x) {
    var ms = x.i(2, 6) * 5, t = x.i(12, 40), L = x.i(4, 12) * 25, P = ms * t - L; while (P < 50) { t += 5; P = ms * t - L; } var k = ms * 18 / 5;
    return out('A train ' + L + ' m long runs at ' + k + ' km/h. How long does it take to cross a platform ' + N(P) + ' m long?', num(x, t, [P / ms, L / ms, (P + L) / k], function (z) { return N(z) + ' seconds'; }, 2), ['Speed = ' + k + ' × 5/18 = ' + ms + ' m/s.', 'To clear the platform it must cover train + platform = ' + N(L + P) + ' m.', N(L + P) + ' ÷ ' + ms + ' = <b>' + t + ' seconds</b>']);
  }, function (x) {
    var a, b; do { a = x.i(2, 12) * 5; b = x.i(2, 12) * 5; } while (a === b || (2 * a * b) % (a + b)); var v = 2 * a * b / (a + b);
    return out('A cyclist goes to a town at ' + a + ' km/h and returns by the same road at ' + b + ' km/h. What is the average speed for the whole trip?', num(x, v, [(a + b) / 2, Math.abs(a - b), a + b], function (z) { return N(z) + ' km/h'; }, 1), ['For equal distances, average speed = 2ab ÷ (a + b).', '2 × ' + a + ' × ' + b + ' ÷ ' + (a + b) + ' = <b>' + v + ' km/h</b>', 'The simple average ' + (a + b) / 2 + ' is wrong, because more time is spent at the slower speed.']);
  }];
  G.numbers = [function (x) {
    var h = x.i(3, 18), a, b; do { a = x.i(2, 9); b = x.i(2, 11); } while (a >= b || gcd(a, b) > 1); var A = h * a, B = h * b, L = h * a * b, hc = x.b();
    return hc ? out('What is the HCF of ' + A + ' and ' + B + '?', num(x, h, [h * 2, h / 2, h * a], N, 1), [A + ' = ' + h + ' × ' + a + ' and ' + B + ' = ' + h + ' × ' + b + '.', a + ' and ' + b + ' share no factor, so the HCF is <b>' + h + '</b>'])
      : out('What is the LCM of ' + A + ' and ' + B + '?', num(x, L, [A * B, L / a, L * 2], N, h), ['HCF of ' + A + ' and ' + B + ' is ' + h + '.', 'LCM = ' + A + ' × ' + B + ' ÷ ' + h + ' = <b>' + N(L) + '</b>']);
  }, function (x) {
    var a = x.i(2, 9), n = x.i(21, 99), k = n % 4 || 4, u = Math.pow(a % 10, k) % 10, o = x.sh([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (v) { return v !== u; })).slice(0, 3).map(String);
    return { q: 'What is the last digit of ' + a + '<sup>' + n + '</sup>?', a: String(u), w: o, s: ['The last digits of powers repeat every 4 steps.', n + ' ÷ 4 leaves ' + n % 4 + ', so use ' + a + '<sup>' + k + '</sup> = ' + N(Math.pow(a, k)) + '.', 'The last digit is <b>' + u + '</b>'] };
  }, function (x) {
    var d = x.i(3, 12), D = d * x.i(3, 9), r = x.i(d + 1, D - 1); while (r % d === 0) r = x.i(d + 1, D - 1); var v = r % d;
    var o = x.sh([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(function (z) { return z !== v; })).slice(0, 3).map(String);
    return { q: 'A number leaves remainder ' + r + ' when divided by ' + D + '. What remainder does it leave when divided by ' + d + '?', a: String(v), w: o, s: [D + ' is a multiple of ' + d + ', so only the remainder ' + r + ' matters.', r + ' ÷ ' + d + ' leaves <b>' + v + '</b>'] };
  }, function (x) {
    var g = [x.i(1, 9), x.i(0, 9), x.i(0, 9), x.i(0, 9)], s = g[0] + g[1] + g[2] + g[3]; while (s % 9 === 0) { g[3] = x.i(0, 9); s = g[0] + g[1] + g[2] + g[3]; } var v = 9 - s % 9;
    var o = x.sh([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (z) { return z !== v; })).slice(0, 3).map(String);
    return { q: 'Which digit in place of ★ makes ' + g[0] + g[1] + '★' + g[2] + g[3] + ' divisible by 9?', a: String(v), w: o, s: ['A number is divisible by 9 when its digits add up to a multiple of 9.', 'The other digits add up to ' + s + ', and ' + s + ' + <b>' + v + '</b> = ' + (s + v) + '.'] };
  }];
  G.simplify = [function (x) {
    var a = x.i(10, 60), b = x.i(3, 15), c = x.i(3, 12), e = x.i(2, 9), q = x.i(2, 12), v = a + b * c - q;
    return out('Simplify: ' + a + ' + ' + b + ' × ' + c + ' − ' + e * q + ' ÷ ' + e, num(x, v, [(a + b) * c - q, a + b * c - e * q, v + q], N, 2), ['Do × and ÷ first: ' + b + ' × ' + c + ' = ' + b * c + ' and ' + e * q + ' ÷ ' + e + ' = ' + q + '.', a + ' + ' + b * c + ' − ' + q + ' = <b>' + v + '</b>']);
  }, function (x) {
    var n = x.i(12, 45), p = x.p([10, 15, 20, 25, 40, 50]), m = x.i(2, 20) * 20, v = n + p * m / 100;
    return out('Simplify: √' + n * n + ' + ' + p + '% of ' + m, num(x, v, [n + p, n * p / 10, v + 10], N, 2), ['√' + n * n + ' = ' + n + '.', p + '% of ' + m + ' = ' + p * m / 100 + '.', n + ' + ' + p * m / 100 + ' = <b>' + v + '</b>']);
  }, function (x) {
    var b, d, a, c; do { b = x.i(2, 9); d = x.i(2, 9); a = x.i(1, b - 1); c = x.i(1, d - 1); } while (b === d || gcd(a, b) > 1 || gcd(c, d) > 1);
    var fr = function (n, m) { var g = gcd(n, m); return n / g + (m / g === 1 ? '' : '/' + m / g); }, nn = a * d + c * b, a0 = fr(nn, b * d), w = [], seen = {}; seen[a0] = 1;
    [[a + c, b + d], [nn + 1, b * d], [a * c, b * d], [nn, b + d], [nn + 2, b * d], [nn + 3, b * d]].forEach(function (z) { var s = fr(z[0], z[1]); if (w.length < 3 && !seen[s]) { seen[s] = 1; w.push(s); } });
    return { q: 'What is ' + a + '/' + b + ' + ' + c + '/' + d + '?', a: a0, w: w, s: ['Make the bottoms equal: ' + a * d + '/' + b * d + ' + ' + c * b + '/' + b * d + ' = ' + nn + '/' + b * d + '.', 'In lowest terms: <b>' + a0 + '</b>. Never add the bottoms.'] };
  }];
  G.algebra = [function (x) {
    var k = x.i(3, 15), v = k * k - 2;
    return out('If x + 1/x = ' + k + ', what is x² + 1/x²?', num(x, v, [k * k, k * k + 2, 2 * k], N, 1), ['Square both sides: x² + 2 + 1/x² = ' + k * k + '.', 'So x² + 1/x² = ' + k * k + ' − 2 = <b>' + v + '</b>']);
  }, function (x) {
    var a = x.i(2, 15), b = x.i(2, 15), v = a * a + b * b;
    return out('If a + b = ' + (a + b) + ' and ab = ' + a * b + ', what is a² + b²?', num(x, v, [(a + b) * (a + b), v + 4 * a * b, v + a * b], N, 2), ['(a + b)² = a² + b² + 2ab.', 'a² + b² = ' + (a + b) * (a + b) + ' − ' + 2 * a * b + ' = <b>' + v + '</b>']);
  }, function (x) {
    var v = x.i(3, 20), m = x.i(3, 9), n = x.i(1, m - 1), c = x.i(1, 30), d = (m - n) * v + c;
    return out('Solve for x: ' + m + 'x + ' + c + ' = ' + (n === 1 ? '' : n) + 'x + ' + d, num(x, v, [v + 1, v + 2, v - 1], N, 1), ['Bring the x terms together: ' + (m - n === 1 ? '' : m - n) + 'x = ' + d + ' − ' + c + ' = ' + (d - c) + '.', 'x = <b>' + v + '</b>']);
  }];
  G.area = [function (x) {
    var l = x.i(8, 40), b = x.i(4, 25); while (b >= l) b = x.i(4, 25); var p = 2 * (l + b), v = l * b;
    return out('The perimeter of a rectangle is ' + p + ' m and its length is ' + l + ' m. What is its area?', num(x, v, [p * l, (p - l) * l, l * l], function (z) { return N(z) + ' m²'; }, l), ['Length + breadth = ' + p + ' ÷ 2 = ' + (l + b) + ', so breadth = ' + b + ' m.', 'Area = ' + l + ' × ' + b + ' = <b>' + N(v) + ' m²</b>']);
  }, function (x) {
    var r = x.i(1, 8) * 7, ar = x.b(), v = ar ? 22 * r * r / 7 : 44 * r / 7;
    return out('The radius of a circle is ' + r + ' cm. What is its ' + (ar ? 'area' : 'circumference') + '? (π = 22/7)', num(x, v, [ar ? 44 * r / 7 : 22 * r * r / 7, v * 2, v / 2], function (z) { return N(z) + (ar ? ' cm²' : ' cm'); }, 22), [ar ? 'Area = πr² = 22/7 × ' + r + ' × ' + r : 'Circumference = 2πr = 2 × 22/7 × ' + r, '= <b>' + N(v) + (ar ? ' cm²' : ' cm') + '</b>']);
  }, function (x) {
    var r = x.i(1, 4) * 7, h = x.i(3, 20), v = 22 * r * r / 7 * h;
    return out('What is the volume of a cylinder of radius ' + r + ' cm and height ' + h + ' cm? (π = 22/7)', num(x, v, [44 * r / 7 * h, v / 2, v / 3], function (z) { return N(z) + ' cm³'; }, 22 * r), ['Volume = πr²h = 22/7 × ' + r + ' × ' + r + ' × ' + h, '= <b>' + N(v) + ' cm³</b>']);
  }, function (x) {
    var t = x.p([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]), k = x.i(1, 5), a = t[0] * k, b = t[1] * k, c = t[2] * k;
    return out('A ladder ' + c + ' m long leans on a wall. Its foot is ' + a + ' m from the wall. How high up the wall does it reach?', num(x, b, [c - a, c + a, b + k], function (z) { return N(z) + ' m'; }, 1), ['The ladder, wall and ground make a right angle, so height² = ' + c + '² − ' + a + '².', '= ' + N(c * c) + ' − ' + N(a * a) + ' = ' + N(b * b) + ', so the height is <b>' + b + ' m</b>']);
  }];
  G.data = [function (x) {
    var y = [2021, 2022, 2023, 2024, 2025], v, k = x.i(0, 3), i, g = 0;
    var T = function (v) { return '<table class="qt"><tr><th>Year</th>' + y.map(function (z) { return '<td>' + z + '</td>'; }).join('') + '</tr><tr><th>Books sold</th>' + v.map(function (z) { return '<td>' + N(z) + '</td>'; }).join('') + '</tr></table>'; };
    if (k === 0) { do { v = y.map(function () { return x.i(5, 40) * 20; }); i = v.reduce(function (p, c) { return p + c; }, 0); } while (i % 5 || new Set(v).size < 5); var m = i / 5; return out(T(v) + 'What is the average number of books sold a year?', num(x, m, [i / 4, v[2], (v[0] + v[4]) / 2], N, 10), ['Add all five years: ' + N(i) + '.', N(i) + ' ÷ 5 = <b>' + N(m) + '</b>']); }
    if (k === 1) { do { v = y.map(function () { return x.i(5, 40) * 20; }); i = x.i(0, 3); g = (v[i + 1] - v[i]) / v[i] * 100; } while (g <= 0 || g !== Math.round(g) || new Set(v).size < 5); return out(T(v) + 'By what percentage did sales grow from ' + y[i] + ' to ' + y[i + 1] + '?', num(x, g, [Math.round((v[i + 1] - v[i]) / v[i + 1] * 100), Math.round(v[i + 1] / v[i] * 100), g + 10], function (z) { return N(z) + '%'; }, 5), ['Growth = ' + N(v[i + 1]) + ' − ' + N(v[i]) + ' = ' + N(v[i + 1] - v[i]) + '.', 'Divide by the earlier year: ' + N(v[i + 1] - v[i]) + ' ÷ ' + N(v[i]) + ' × 100 = <b>' + g + '%</b>']); }
    if (k === 2) { do { v = y.map(function () { return x.i(5, 40) * 20; }); } while (new Set(v).size < 5); var hi = Math.max.apply(null, v), lo = Math.min.apply(null, v); return out(T(v) + 'What is the difference between the best and the weakest year?', num(x, hi - lo, [Math.abs(v[4] - v[0]), hi, hi - v[2]], N, 20), ['Best: ' + N(hi) + '. Weakest: ' + N(lo) + '.', 'Difference = <b>' + N(hi - lo) + '</b>']); }
    do { v = y.map(function () { return x.i(2, 20) * 20; }); } while (new Set(v).size < 5); i = x.i(0, 3); var j = x.i(i + 1, 4), q = gcd(v[i], v[j]), f = function (a, b) { var z = gcd(a, b); return a / z + ' : ' + b / z; }, a0 = f(v[i], v[j]), w = [], s = {}; s[a0] = 1;
    [[v[j], v[i]], [v[i] + 20, v[j]], [v[i], v[j] + 20], [v[i] + 20, v[j] + 20], [v[i], v[j] + 40], [v[i] + 40, v[j]], [v[i] + 60, v[j]]].forEach(function (z) { var t = f(z[0], z[1]); if (w.length < 3 && !s[t]) { s[t] = 1; w.push(t); } });
    return { q: T(v) + 'What is the ratio of sales in ' + y[i] + ' to sales in ' + y[j] + '?', a: a0, w: w, s: [N(v[i]) + ' : ' + N(v[j]) + '. Divide both by ' + q + '.', '= <b>' + a0 + '</b>. Keep the order asked in the question.'] };
  }];

  /* ================= Reasoning ================= */
  G.series = [function (x) {
    var k = x.i(0, 4), a, d, l = [], s, i;
    if (k === 0) { a = x.i(2, 40); d = x.i(3, 15); for (i = 0; i < 6; i++) l.push(a + i * d); s = 'Add ' + d + ' each time.'; }
    if (k === 1) { a = x.i(2, 9); l = [a]; d = x.i(1, 5); for (i = 1; i < 6; i++) l.push(l[i - 1] * 2 + d); s = 'Double each number and add ' + d + '.'; }
    if (k === 2) { a = x.i(2, 9); d = x.i(1, 9); for (i = 0; i < 6; i++) l.push((a + i) * (a + i) + d); s = 'Squares of ' + a + ', ' + (a + 1) + ', ' + (a + 2) + '… plus ' + d + '.'; }
    if (k === 3) { a = x.i(2, 30); d = x.i(2, 7); l = [a]; var st = x.i(2, 4); for (i = 1; i < 6; i++) l.push(l[i - 1] + d + (i - 1) * st); s = 'The gaps are ' + [0, 1, 2, 3, 4].map(function (z) { return d + z * st; }).join(', ') + ': each gap grows by ' + st + '.'; }
    if (k === 4) { a = x.i(2, 5); l = [a]; for (i = 1; i < 6; i++) l.push(l[i - 1] * (i + 1)); s = 'Multiply by 2, 3, 4, 5, 6 in turn.'; }
    var v = l[5], g = l[4] - l[3];
    return out('Which number comes next?<br><b class="qs">' + l.slice(0, 5).join(', ') + ', ?</b>', num(x, v, [l[4] + g, v + d, v - 1], String, Math.max(1, Math.round(g / 4))), [s, 'So the next number is <b>' + v + '</b>']);
  }, function (x) {
    var L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', a = x.i(0, 5), b = x.i(0, 5), d = x.p([2, 3]), e = x.p([1, 4]), t = [], i; for (i = 0; i < 5; i++) t.push(L[a + i * d] + L[b + i * e]);
    var v = t[4], w = [L[a + 4 * d] + L[b + 4 * e + 1], L[a + 4 * d + 1] + L[b + 4 * e], L[a + 4 * d - 1] + L[b + 4 * e]];
    return { q: 'Which pair comes next?<br><b class="qs">' + t.slice(0, 4).join(', ') + ', ?</b>', a: v, w: w, s: ['First letters move ' + d + ' places ahead each time.', 'Second letters move ' + e + (e === 1 ? ' place' : ' places') + ' ahead each time.', 'So the next pair is <b>' + v + '</b>'] };
  }];
  var WORDS = ['LAMP', 'TREE', 'BIRD', 'FISH', 'GOLD', 'RAIN', 'MILK', 'BOOK', 'DOOR', 'HAND', 'KING', 'LEAF', 'MOON', 'NEST', 'ROAD', 'SALT', 'WIND', 'FARM', 'CLAY', 'BELL', 'RIVER', 'PLANT', 'CHAIR', 'BREAD', 'MANGO', 'TIGER', 'HOUSE', 'WATER', 'STONE', 'LIGHT', 'TRAIN', 'FRUIT'];
  function sft(w, k) { return w.split('').map(function (c, i) { var d = typeof k === 'function' ? k(i) : k; return String.fromCharCode((c.charCodeAt(0) - 65 + d + 260) % 26 + 65); }).join(''); }
  G.coding = [function (x) {
    var k = x.p([1, 2, 3, 4, -1, -2, -3]), w = x.sh(WORDS), a = w[0], b = w[1], v = sft(b, k), o = [];
    [sft(b, -k), sft(b, k + 1), sft(b, k - 1), sft(b, k + 2), sft(b, function (i) { return i % 2 ? k + 1 : k; })].forEach(function (z) { if (z !== v && z !== b && o.indexOf(z) < 0 && o.length < 3) o.push(z); });
    return { q: 'In a code, <b>' + a + '</b> is written as <b>' + sft(a, k) + '</b>. How is <b>' + b + '</b> written?', a: v, w: o, s: ['Compare letter by letter: ' + a[0] + ' becomes ' + sft(a, k)[0] + ', so each letter moves ' + Math.abs(k) + (Math.abs(k) === 1 ? ' place ' : ' places ') + (k > 0 ? 'forward' : 'back') + '.', 'Do the same to ' + b + ': <b>' + v + '</b>'] };
  }, function (x) {
    var w = x.sh(WORDS), a = w[0], b = w[1], f = function (s) { return s.split('').reduce(function (p, c) { return p + c.charCodeAt(0) - 64; }, 0); }, v = f(b);
    return out('If A = 1, B = 2, C = 3 and so on, and <b>' + a + '</b> = ' + f(a) + ', what is <b>' + b + '</b>?', num(x, v, [v + 1, v - 1, v + b.length], String, 2), ['Add the place values of the letters.', b.split('').map(function (c) { return c + ' = ' + (c.charCodeAt(0) - 64); }).join(', ') + '.', 'Total = <b>' + v + '</b>']);
  }, function (x) {
    var w = x.sh(WORDS), a = w[0], b = w[1], k = x.p([1, 2]), rv = function (s) { return s.split('').reverse().join(''); }, v = sft(rv(b), k), o = [];
    [sft(b, k), rv(b), sft(rv(b), k + 1), sft(rv(b), -k), sft(b, -k)].forEach(function (z) { if (z !== v && o.indexOf(z) < 0 && o.length < 3) o.push(z); });
    return { q: 'In a code, <b>' + a + '</b> is written as <b>' + sft(rv(a), k) + '</b>. How is <b>' + b + '</b> written?', a: v, w: o, s: ['The word is written backwards: ' + a + ' → ' + rv(a) + '.', 'Then each letter moves ' + k + (k === 1 ? ' place' : ' places') + ' forward.', b + ' → ' + rv(b) + ' → <b>' + v + '</b>'] };
  }];
  G.odd = [function (x) {
    var L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', d = x.p([1, 2, 3]), e = x.p([2, 3, 4]), st = x.sh([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17]).slice(0, 4), mk = function (s, u, v) { return L[s] + L[s + u] + L[s + u + v]; };
    var a = mk(st[3], d, e + 1);
    return { q: 'Three of these letter groups follow the same rule. Which one does not?', a: a, w: [mk(st[0], d, e), mk(st[1], d, e), mk(st[2], d, e)], s: ['Count the jumps between letters. Three groups go +' + d + ', then +' + e + '.', '<b>' + a + '</b> goes +' + d + ', then +' + (e + 1) + ', so it is the odd one.'] };
  }];
  // each entry: people a,b,c,d -> [text, answer]
  var REL = [
    ['{a} is the father of {b}. {b} is the sister of {c}. {c} is the mother of {d}.', 'How is {a} related to {d}?', 'Grandfather', ['Father', 'Uncle', 'Brother'], '{b} and {c} are sisters, so {a} is the father of {c}. {c} is the mother of {d}, so {a} is the grandfather of {d}.'],
    ['{a} is the brother of {b}. {b} is the mother of {c}.', 'How is {a} related to {c}?', 'Uncle', ['Father', 'Grandfather', 'Cousin'], '{b} is the mother of {c}, and {a} is her brother. A mother’s brother is an uncle.'],
    ['{a} is the wife of {b}. {b} is the only son of {c}.', 'How is {a} related to {c}?', 'Daughter-in-law', ['Daughter', 'Sister-in-law', 'Granddaughter'], '{b} is the son of {c}, and {a} is his wife. A son’s wife is a daughter-in-law.'],
    ['{a} is the son of {b}. {c} is the daughter of {a}.', 'How is {c} related to {b}?', 'Granddaughter', ['Daughter', 'Niece', 'Sister'], '{a} is a child of {b}, and {c} is a daughter of {a}. A child’s daughter is a granddaughter.'],
    ['{a} is the sister of {b}. {b} is the father of {c}. {d} is the daughter of {a}.', 'How is {d} related to {c}?', 'Cousin', ['Sister', 'Aunt', 'Niece'], '{a} and {b} are brother and sister. Their children, {d} and {c}, are cousins.'],
    ['{a} is the sister of {b}. {b} is the father of {c}.', 'How is {a} related to {c}?', 'Aunt', ['Mother', 'Grandmother', 'Cousin'], '{b} is the father of {c}, and {a} is his sister. A father’s sister is an aunt.'],
    ['{a} is the husband of {b}. {b} is the sister of {c}.', 'How is {a} related to {c}?', 'Brother-in-law', ['Brother', 'Uncle', 'Father-in-law'], '{b} is the sister of {c}, and {a} is her husband. A sister’s husband is a brother-in-law.'],
    ['{a} is the mother of {b}. {b} is the husband of {c}.', 'How is {a} related to {c}?', 'Mother-in-law', ['Mother', 'Aunt', 'Sister-in-law'], '{a} is the mother of {c}’s husband, so she is {c}’s mother-in-law.'],
    ['{a} is the son of {b}. {b} is the brother of {c}.', 'How is {a} related to {c}?', 'Nephew', ['Son', 'Cousin', 'Brother'], '{b} is the brother of {c}, and {a} is his son. A brother’s son is a nephew.'],
    ['Pointing to a man, {a} (a woman) says, “He is the son of my father’s only son.”', 'How is the man related to {a}?', 'Nephew', ['Brother', 'Son', 'Cousin'], 'My father’s only son is {a}’s brother. His son is {a}’s nephew.'],
    ['Pointing to a boy, {a} (a man) says, “His mother is the only daughter of my mother.”', 'How is {a} related to the boy?', 'Uncle', ['Father', 'Brother', 'Grandfather'], 'The only daughter of {a}’s mother is {a}’s sister. The boy is her son, so {a} is his uncle.'],
    ['Pointing to a photo, {a} (a man) says, “She is the daughter of my grandfather’s only son.” {a}’s grandfather here is his father’s father.', 'How is the girl related to {a}?', 'Sister', ['Cousin', 'Daughter', 'Aunt'], 'His grandfather’s only son is his own father. His father’s daughter is his sister.']];
  G.relations = [function (x) {
    var t = x.p(REL), l = x.sh(['A', 'B', 'C', 'D', 'P', 'Q', 'R', 'S', 'M', 'N', 'K', 'L']), f = function (s) { return s.replace(/\{(\w)\}/g, function (_, c) { return l['abcd'.indexOf(c)]; }); };
    return { q: f(t[0]) + '<br>' + f(t[1]), a: t[2], w: t[3], s: [f(t[4]), 'Answer: <b>' + t[2] + '</b>. Drawing a small family tree makes these quick.'], meta: { r: REL.indexOf(t), l: l, o: [t[2]].concat(t[3]) } };
  }];
  var CP = ['North', 'East', 'South', 'West'];
  G.direction = [function (x) {
    var t = x.p([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20]]), sw = x.b(), al = sw ? t[1] : t[0], q = sw ? t[0] : t[1], d0 = x.i(0, 3), rt = x.b(), same = x.b(), s = x.i(2, 12), p = same ? al + s : al - s;
    if (p < 2) { same = true; p = al + s; }
    var d1 = (d0 + (rt ? 1 : 3)) % 4, d2 = (d1 + ((rt === same) ? 1 : 3)) % 4, n = x.p(NAMES), diag = (d0 % 2 ? CP[d1] + '-' + CP[d0] : CP[d0] + '-' + CP[d1]), ask = x.b();
    var txt = n + ' walks ' + p + ' m towards the ' + CP[d0].toLowerCase() + ', turns ' + (rt ? 'right' : 'left') + ' and walks ' + q + ' m, then turns ' + ((rt === same) ? 'right' : 'left') + ' and walks ' + s + ' m. ';
    var st = ['After the last turn ' + n + ' is facing ' + CP[d2].toLowerCase() + '.', 'Net position: ' + al + ' m ' + CP[d0].toLowerCase() + ' and ' + q + ' m ' + CP[d1].toLowerCase() + ' of the start.'];
    if (ask) return out(txt + 'How far is ' + n + ' from the starting point?', num(x, t[2], [al + q, p + q + s, Math.abs(al - q)], function (z) { return z + ' m'; }, 1), st.concat(['Distance = √(' + al + '² + ' + q + '²) = <b>' + t[2] + ' m</b>']));
    var all = ['North-East', 'South-East', 'South-West', 'North-West']; return { q: txt + 'In which direction is ' + n + ' from the starting point?', a: diag, w: all.filter(function (z) { return z !== diag; }), s: st.concat(['So the direction is <b>' + diag + '</b>']) };
  }];
  G.ranking = [function (x) {
    var a = x.i(5, 25), b = x.i(5, 25), n = x.p(NAMES), v = a + b - 1;
    return out('In a row of students, ' + n + ' is ' + ord(a) + ' from the left and ' + ord(b) + ' from the right. How many students are in the row?', num(x, v, [a + b, a + b + 1, v - 1], String, 1), [n + ' is counted from both sides, so subtract 1.', a + ' + ' + b + ' − 1 = <b>' + v + '</b>']);
  }, function (x) {
    var t = x.i(25, 60), a = x.i(4, t - 4), n = x.p(NAMES), v = t - a + 1;
    return out('In a class of ' + t + ', ' + n + ' ranks ' + ord(a) + ' from the top. What is the rank from the bottom?', num(x, v, [t - a, t - a + 2, a + 1], ord, 1), ['Rank from the bottom = total − rank from the top + 1.', t + ' − ' + a + ' + 1 = <b>' + ord(v) + '</b>']);
  }, function (x) {
    var t = x.i(30, 60), a = x.i(4, 12), b = x.i(4, 12), n = x.sh(NAMES), v = t - a - b;
    return out('In a row of ' + t + ' people, ' + n[0] + ' is ' + ord(a) + ' from the left end and ' + n[1] + ' is ' + ord(b) + ' from the right end. How many people are between them?', num(x, v, [v + 1, v - 1, v + 2], String, 1), ['Leave out the first ' + a + ' and the last ' + b + ' people.', t + ' − ' + a + ' − ' + b + ' = <b>' + v + '</b>']);
  }];
  function ord(n) { var s = n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'; return n + s; }
  /* Syllogisms: every possible picture (which of the 7 regions of a 3-circle diagram have members) is tried,
     and a conclusion "follows" only when it is true in every picture that fits the statements. */
  var MODELS = (function () { var m = []; for (var s = 1; s < 128; s++) { var r = []; for (var i = 0; i < 7; i++) if (s >> i & 1) r.push(i + 1); if ([1, 2, 4].every(function (t) { return r.some(function (z) { return z & t; }); })) m.push(r); } return m; })();
  function holds(st, m) { var X = 1 << st[1], Y = 1 << st[2]; if (st[0] === 'A') return m.every(function (z) { return !(z & X) || z & Y; }); if (st[0] === 'E') return !m.some(function (z) { return z & X && z & Y; }); if (st[0] === 'I') return m.some(function (z) { return z & X && z & Y; }); return m.some(function (z) { return z & X && !(z & Y); }); }
  var THINGS = [['pens', 'books', 'papers'], ['roses', 'flowers', 'plants'], ['cats', 'dogs', 'cows'], ['cars', 'buses', 'trains'], ['cups', 'plates', 'spoons'], ['rivers', 'lakes', 'ponds'], ['singers', 'teachers', 'painters'], ['shirts', 'caps', 'shoes'], ['stones', 'rocks', 'hills'], ['doctors', 'poets', 'players']];
  G.syllogism = [function (x) {
    var T = x.p(THINGS), want = x.i(0, 3), S, C, res, g = 0;
    var say = function (s) { var a = T[s[1]], b = T[s[2]]; return s[0] === 'A' ? 'All ' + a + ' are ' + b : s[0] === 'E' ? 'No ' + a + ' are ' + b : s[0] === 'I' ? 'Some ' + a + ' are ' + b : 'Some ' + a + ' are not ' + b; };
    var pr = function (a, b) { return x.b() ? [a, b] : [b, a]; };
    for (; g < 4000; g++) {
      S = [[x.p(['A', 'A', 'E', 'I'])].concat(pr(0, 1)), [x.p(['A', 'A', 'E', 'I'])].concat(pr(1, 2))];
      C = [[x.p(['A', 'E', 'I', 'O'])].concat(pr(0, 2)), [x.p(['A', 'E', 'I', 'O'])].concat(pr(0, 2))]; if (say(C[0]) === say(C[1])) continue;
      var M = MODELS.filter(function (m) { return holds(S[0], m) && holds(S[1], m); }); if (!M.length) continue;
      var f = C.map(function (c) { return M.every(function (m) { return holds(c, m); }); }); res = f[0] && f[1] ? 2 : f[0] ? 0 : f[1] ? 1 : 3;
      if (res === 3 && M.every(function (m) { return holds(C[0], m) || holds(C[1], m); })) continue; // "either I or II" is left out
      if (res === want) break;
    }
    var why = ['I', 'II'].map(function (n, i) { var y = res === 2 || res === i; return 'Conclusion ' + n + (y ? ' is true in every diagram that fits the statements, so it follows.' : ' is not true in every diagram that fits the statements, so it does not follow.'); });
    return { q: '<b>Statements:</b> ' + say(S[0]) + '. ' + say(S[1]) + '.<br><b>Conclusions:</b><br>I. ' + say(C[0]) + '.<br>II. ' + say(C[1]) + '.', a: FOUR[res], w: FOUR.filter(function (_, i) { return i !== res; }), keep: FOUR, s: ['Draw the circles in every way the statements allow.'].concat(why).concat(['Answer: <b>' + FOUR[res] + '</b>']), meta: { S: S, C: C } };
  }];
  var SG = ['>', '≥', '=', '<', '≤'];
  function cmp(a, s, b) { return s === '>' ? a > b : s === '≥' ? a >= b : s === '=' ? a === b : s === '<' ? a < b : a <= b; }
  G.inequality = [function (x) {
    var L = x.sh('ABCDEKLMPQRST'.split('')).slice(0, 5), want = x.i(0, 3), g = 0, c, C, res;
    for (; g < 4000; g++) {
      c = [0, 1, 2, 3].map(function () { return x.p(SG); }); var mk = function () { var i = x.i(0, 4), j = x.i(0, 4); while (Math.abs(i - j) < 2) { i = x.i(0, 4); j = x.i(0, 4); } return [i, x.p(['>', '<', '>', '<', '≥', '≤', '=']), j]; };
      C = [mk(), mk()]; if (C[0].join() === C[1].join()) continue; var t = [1, 1], any = 0, ei = 1, v = [];
      for (var n = 0; n < 3125; n++) { var z = n; for (var i = 0; i < 5; i++) { v[i] = z % 5; z = Math.floor(z / 5); } if (![0, 1, 2, 3].every(function (k) { return cmp(v[k], c[k], v[k + 1]); })) continue; any = 1; var p = C.map(function (q) { return cmp(v[q[0]], q[1], v[q[2]]); }); if (!p[0]) t[0] = 0; if (!p[1]) t[1] = 0; if (!p[0] && !p[1]) ei = 0; }
      if (!any) continue; res = t[0] && t[1] ? 2 : t[0] ? 0 : t[1] ? 1 : 3; if (res === 3 && ei) continue; if (res === want) break;
    }
    var stm = L[0] + c.map(function (s, i) { return ' ' + s + ' ' + L[i + 1]; }).join(''), sc = function (q) { return L[q[0]] + ' ' + q[1] + ' ' + L[q[2]]; };
    var H = function (t) { return t.replace(/</g, '&lt;'); }; stm = H(stm); var s1 = H(sc(C[0])), s2 = H(sc(C[1]));
    return { q: '<b>Statement:</b> ' + stm + '<br><b>Conclusions:</b><br>I. ' + s1 + '<br>II. ' + s2, a: FOUR[res], w: FOUR.filter(function (_, i) { return i !== res; }), keep: FOUR, s: ['Read only the signs between the two letters. If they all point one way, you can join them; if they point both ways, nothing is certain.', 'I (' + s1 + '): ' + (res === 0 || res === 2 ? 'always true.' : 'not always true.'), 'II (' + s2 + '): ' + (res === 1 || res === 2 ? 'always true.' : 'not always true.'), 'Answer: <b>' + FOUR[res] + '</b>'], meta: { c: c, C: C } };
  }];
  // Seating: clues are added until exactly one arrangement is left
  var PERM = (function () { var o = []; (function go(p, r) { if (!r.length) { o.push(p); return; } r.forEach(function (v, i) { go(p.concat(v), r.filter(function (_, j) { return j !== i; })); }); })([], [0, 1, 2, 3, 4]); return o; })();
  G.seating = [function (x) {
    var n = x.sh(['Amit', 'Bela', 'Chetna', 'Dev', 'Esha', 'Firoz', 'Gita', 'Hari']).slice(0, 5), tr = x.p(PERM), pos = function (p, k) { return p.indexOf(k); }, left = PERM, cl = [], pool = [], i, j;
    for (i = 0; i < 5; i++) { (function (i) {
      if (pos(tr, i) === 0 || pos(tr, i) === 4) pool.push([n[i] + ' sits at one of the ends.', function (p) { return pos(p, i) === 0 || pos(p, i) === 4; }]);
      if (pos(tr, i) === 2) pool.push([n[i] + ' sits in the middle.', function (p) { return pos(p, i) === 2; }]);
      for (j = 0; j < 5; j++) if (i !== j) (function (j) {
        var d = pos(tr, j) - pos(tr, i);
        if (d === 1) pool.push([n[i] + ' sits immediately to the left of ' + n[j] + '.', function (p) { return pos(p, j) - pos(p, i) === 1; }]);
        if (d === 2) pool.push(['Exactly one person sits between ' + n[i] + ' and ' + n[j] + '.', function (p) { return Math.abs(pos(p, j) - pos(p, i)) === 2; }]);
        if (Math.abs(d) > 1 && i < j) pool.push([n[i] + ' and ' + n[j] + ' do not sit next to each other.', function (p) { return Math.abs(pos(p, j) - pos(p, i)) > 1; }]);
        if (d > 1) pool.push([n[i] + ' sits somewhere to the left of ' + n[j] + '.', function (p) { return pos(p, j) > pos(p, i); }]);
      })(j);
    })(i); }
    pool = x.sh(pool); for (i = 0; i < pool.length && left.length > 1; i++) { var nx = left.filter(pool[i][1]); if (nx.length < left.length) { left = nx; cl.push(pool[i][0]); } }
    var line = tr.map(function (k) { return n[k]; }), a, q, told = cl.join(' ');
    var ask = [0, 1, 2, 3].filter(function (h) { return told.indexOf(line[h] + ' sits immediately') < 0; }); // never ask what a clue already says
    var k = x.p([0, 1, 2].filter(function (z) { return z === 0 ? told.indexOf('in the middle') < 0 : z === 2 ? ask.length : true; }));
    if (k === 0) { q = 'Who sits in the middle?'; a = line[2]; } else if (k === 1) { q = 'Who sits at the left end?'; a = line[0]; } else { var h = x.p(ask); q = 'Who sits immediately to the right of ' + line[h] + '?'; a = line[h + 1]; }
    var w = x.sh(line.filter(function (z) { return z !== a && q.indexOf(z) < 0; })).slice(0, 3);
    return { q: 'Five friends, ' + n.slice().sort().join(', ') + ', sit in a row facing north.<ul class="ql">' + cl.map(function (c) { return '<li>' + c + '</li>'; }).join('') + '</ul>' + q, a: a, w: w, s: ['Facing north, left is west and right is east, as you see it on paper.', 'Only one order fits every clue: <b>' + line.join(', ') + '</b> (left to right).', 'Answer: <b>' + a + '</b>'], meta: { cl: cl, n: n, q: q } };
  }];
  G.clock = [function (x) {
    var h = x.i(1, 12), m = x.i(0, 11) * 5, v = Math.abs(30 * (h % 12) - 5.5 * m); if (v > 180) v = 360 - v; while (v === 0) { m = x.i(1, 11) * 5; v = Math.abs(30 * (h % 12) - 5.5 * m); if (v > 180) v = 360 - v; }
    var raw = Math.abs(30 * (h % 12) - 6 * m); if (raw > 180) raw = 360 - raw;
    return out('What is the smaller angle between the hands of a clock at ' + h + ':' + (m < 10 ? '0' : '') + m + '?', num(x, v, [raw, v + 7.5, Math.abs(180 - v)], function (z) { return z + '°'; }, 5), ['The minute hand moves 6° a minute: ' + 6 * m + '°.', 'The hour hand moves 30° an hour and half a degree a minute: ' + (30 * (h % 12) + m / 2) + '°.', 'The smaller angle between them is <b>' + v + '°</b>']);
  }, function (x) {
    var d = x.i(0, 6), n = x.i(20, 300), v = DAYS[(d + n) % 7], bk = x.b(); if (bk) v = DAYS[((d - n) % 7 + 7) % 7];
    return { q: 'If today is ' + DAYS[d] + ', what day ' + (bk ? 'was it ' + n + ' days ago?' : 'will it be after ' + n + ' days?'), a: v, w: x.sh(DAYS.filter(function (z) { return z !== v; })).slice(0, 3), s: ['Days repeat every 7. ' + n + ' ÷ 7 leaves ' + n % 7 + '.', 'Count ' + n % 7 + (n % 7 === 1 ? ' day ' : ' days ') + (bk ? 'back' : 'ahead') + ' from ' + DAYS[d] + ': <b>' + v + '</b>'] };
  }, function (x) {
    var y = x.i(2020, 2032), a = x.i(1, 5), b = x.i(a + 2, 12), p = new Date(Date.UTC(y, a - 1, x.i(1, 28))), q = new Date(Date.UTC(y, b - 1, x.i(1, 28))), n = Math.round((q - p) / 864e5), f = function (z) { return z.getUTCDate() + ' ' + MON[z.getUTCMonth()] + ' ' + y; }, v = DAYS[q.getUTCDay()];
    return { q: f(p) + ' was a ' + DAYS[p.getUTCDay()] + '. What day of the week was ' + f(q) + '?', a: v, w: x.sh(DAYS.filter(function (z) { return z !== v; })).slice(0, 3), s: ['Count the days between the two dates: ' + n + '.' + (a <= 2 && y % 4 === 0 ? ' (' + y + ' is a leap year, so February has 29 days.)' : ''), n + ' ÷ 7 leaves ' + n % 7 + '. Count ' + n % 7 + ' ahead from ' + DAYS[p.getUTCDay()] + ': <b>' + v + '</b>'] };
  }];

  /* ================= Class 11–12 physics, chemistry and maths ================= */
  function un(u) { return function (v) { return N(v) + (u === '%' || u[0] === 'π' ? '' : ' ') + u; }; }
  function fr(p, q) { var g = gcd(Math.abs(p), Math.abs(q)); return q / g === 1 ? String(p / g) : p / g + '/' + q / g; }
  function frq(x, q, p, d, wr, s) { var a = fr(p, d), w = [], seen = {}; seen[a] = 1; wr.concat([[p + 1, d], [p, d + 1], [p + 2, d + 1], [p + 1, d + 2], [p + 3, d + 1]]).forEach(function (z) { var t = z[1] > 0 && z[0] > 0 ? fr(z[0], z[1]) : ''; if (t && w.length < 3 && !seen[t]) { seen[t] = 1; w.push(t); } }); return { q: q, a: a, w: w, s: s }; }
  function sg(v) { return v < 0 ? '−' + -v : String(v); } // a real minus sign
  function pl(v, t) { return (v < 0 ? ' − ' : ' + ') + (Math.abs(v) === 1 && t ? '' : Math.abs(v)) + (t || ''); }
  function co(v, t) { return (v < 0 ? '−' : '') + (Math.abs(v) === 1 ? '' : Math.abs(v)) + t; }
  function C(n, r) { var v = 1; for (var i = 1; i <= r; i++) v = v * (n - r + i) / i; return Math.round(v); }

  G.npmech = [function (x) {
    var a = x.i(1, 8), t = x.i(2, 6) * 2, s = a * t * t / 2;
    return out('A car starts from rest and speeds up at ' + a + ' m/s². How far does it go in ' + t + ' s?', num(x, s, [a * t * t, a * t, s / 2], un('m')), ['s = ut + ½at², and u = 0.', 's = ½ × ' + a + ' × ' + t + '² = <b>' + N(s) + ' m</b>']);
  }, function (x) {
    var u = x.i(2, 12) * 5, h = u * u / 20, T = x.b(), a = T ? u / 5 : h;
    return T ? out('A ball is thrown straight up at ' + u + ' m/s. After how many seconds does it come back to the hand? (g = 10 m/s²)', num(x, a, [u / 10, u / 2, a + 2], un('s'), 1), ['Time to go up = u ÷ g = ' + u + ' ÷ 10 = ' + N(u / 10) + ' s.', 'It takes the same time to come down, so the total is <b>' + N(a) + ' s</b>'])
      : out('A ball is thrown straight up at ' + u + ' m/s. How high does it go? (g = 10 m/s²)', num(x, a, [2 * h, h / 2, u / 10], un('m')), ['At the top v = 0, so h = u² ÷ 2g.', 'h = ' + u * u + ' ÷ 20 = <b>' + N(h) + ' m</b>']);
  }, function (x) {
    var u = x.i(1, 6) * 20, r = x.b(), th = r ? x.p([15, 45, 75]) : x.p([30, 45]), a = r ? (th === 45 ? u * u / 10 : u * u / 20) : (th === 30 ? u * u / 80 : u * u / 40);
    return r ? out('A ball is thrown at ' + u + ' m/s, at ' + th + '° to the ground. How far away does it land? (g = 10 m/s²)', num(x, a, [th === 45 ? a / 2 : a * 2, a / 4, a * 4], un('m')), ['Range = u² sin 2θ ÷ g.', 'sin ' + 2 * th + '° = ' + (th === 45 ? '1' : '½') + ', so the range = ' + u * u + ' × ' + (th === 45 ? '1' : '½') + ' ÷ 10 = <b>' + N(a) + ' m</b>'])
      : out('A ball is thrown at ' + u + ' m/s, at ' + th + '° to the ground. What is its greatest height? (g = 10 m/s²)', num(x, a, [a * 2, a * 4, a / 2], un('m')), ['Greatest height = u² sin²θ ÷ 2g.', 'sin²' + th + '° = ' + (th === 45 ? '½' : '¼') + ', so the height = ' + u * u + ' × ' + (th === 45 ? '½' : '¼') + ' ÷ 20 = <b>' + N(a) + ' m</b>']);
  }, function (x) {
    var m = x.i(1, 9), M = x.i(1, 12), k = x.i(1, 5), g = gcd(m, m + M), v = k * m / g, u = v * (m + M) / m;
    return out('A trolley of ' + m + ' kg moving at ' + N(u) + ' m/s hits a trolley of ' + M + ' kg at rest, and they stick together. What is their speed after that?', num(x, v, [u / 2, u - v, u * M / (m + M)], un('m/s'), 1), ['Momentum before = momentum after.', m + ' × ' + N(u) + ' = (' + m + ' + ' + M + ') × v', 'v = ' + N(m * u) + ' ÷ ' + (m + M) + ' = <b>' + N(v) + ' m/s</b>']);
  }, function (x) {
    var m = x.i(2, 12), mu = x.p([.1, .2, .3, .4, .5]), a = x.i(1, 6), f = Math.round(mu * m * 10), F = f + m * a;
    return out('A box of ' + m + ' kg is pushed along a floor with a force of ' + F + ' N. The coefficient of friction is ' + mu + '. What is its acceleration? (g = 10 m/s²)', num(x, a, [F / m, f / m, a + 1], un('m/s²'), 1), ['Friction = μmg = ' + mu + ' × ' + m + ' × 10 = ' + f + ' N.', 'Net force = ' + F + ' − ' + f + ' = ' + (F - f) + ' N.', 'a = ' + (F - f) + ' ÷ ' + m + ' = <b>' + a + ' m/s²</b>']);
  }, function (x) {
    var m = x.i(1, 10) * 2, u = x.i(1, 8), v = u + x.i(1, 8), W = m * (v * v - u * u) / 2;
    return out('The speed of a ' + m + ' kg body goes up from ' + u + ' m/s to ' + v + ' m/s. How much work was done on it?', num(x, W, [m * (v - u) * (v - u) / 2, 2 * W, m * (v - u)], un('J')), ['Work done = change in kinetic energy.', 'W = ½ × ' + m + ' × (' + v + '² − ' + u + '²) = ' + m / 2 + ' × ' + (v * v - u * u) + ' = <b>' + N(W) + ' J</b>']);
  }, function (x) {
    var t = x.p([10, 20, 30, 60]), h = x.i(2, 20), k = x.i(1, 12), m = t * k, P = k * 10 * h;
    return out('A pump lifts ' + N(m) + ' kg of water through ' + h + ' m in ' + t + ' s. What is its power? (g = 10 m/s²)', num(x, P, [P / 10, m * h, P * 2], un('W')), ['Power = mgh ÷ t.', 'P = ' + N(m) + ' × 10 × ' + h + ' ÷ ' + t + ' = <b>' + N(P) + ' W</b>']);
  }, function (x) {
    var r = x.i(1, 10), v = r * x.i(1, 4), m = x.i(1, 9), F = m * v * v / r;
    return out('A stone of ' + m + ' kg moves in a circle of radius ' + r + ' m at ' + v + ' m/s. What is the centripetal force?', num(x, F, [m * v / r, m * v * v, F / 2], un('N')), ['F = mv² ÷ r.', 'F = ' + m + ' × ' + v * v + ' ÷ ' + r + ' = <b>' + N(F) + ' N</b>']);
  }, function (x) {
    var I = x.i(1, 10), al = x.i(1, 8), t = x.i(2, 10), T = I * al, w = al * t;
    return out('A torque of ' + T + ' N m acts on a wheel at rest. Its moment of inertia is ' + I + ' kg m². What is its angular speed after ' + t + ' s?', num(x, w, [T * t, al, w / 2], un('rad/s'), Math.max(1, al)), ['α = torque ÷ I = ' + T + ' ÷ ' + I + ' = ' + al + ' rad/s².', 'ω = αt = ' + al + ' × ' + t + ' = <b>' + w + ' rad/s</b>']);
  }, function (x) {
    var k = x.i(2, 5), d = x.i(1, 6), v = x.i(1, 8), a = v * k * k;
    return out('Water flows at ' + v + ' m/s in a pipe ' + d * k + ' cm wide. The pipe then narrows to ' + d + ' cm. What is the speed there?', num(x, a, [v * k, v * k * 2, a / 2], un('m/s')), ['A₁v₁ = A₂v₂, and the area goes as the square of the width.', 'v₂ = ' + v + ' × (' + d * k + ' ÷ ' + d + ')² = ' + v + ' × ' + k * k + ' = <b>' + a + ' m/s</b>']);
  }, function (x) {
    var n = x.i(1, 3), k = x.i(1, 12), W = k * 36 * (n === 3 ? 4 : 1), a = W / ((n + 1) * (n + 1));
    return out('A body weighs ' + W + ' N on the surface of the Earth. How much does it weigh at a height of ' + n + 'R above the surface? (R is the radius of the Earth)', num(x, a, [W / (n + 1), n > 1 ? W / (n * n) : W / 2, W], un('N')), ['Weight goes as 1/r², and here r = R + ' + n + 'R = ' + (n + 1) + 'R.', W + ' ÷ ' + (n + 1) + '² = <b>' + a + ' N</b>']);
  }, function (x) {
    var k = x.i(1, 10) * 200, c = x.p([2, 4, 5, 10, 20]), a = k * c * c / 20000;
    return out('A spring of spring constant ' + N(k) + ' N/m is stretched by ' + c + ' cm. How much energy is stored in it?', num(x, a, [a * 2, a / 2, a * 4], un('J'), a % 1 ? .1 : 1), ['Energy = ½kx², with x in metres.', '½ × ' + N(k) + ' × ' + c / 100 + '² = <b>' + N(a) + ' J</b>']);
  }, function (x) {
    var a = x.i(1, 4), b = x.i(1, 4), v = a + 3 * b;
    return out('The mass of a cube is measured with an error of ' + a + '%, and its side with an error of ' + b + '%. What is the greatest error in its density?', num(x, v, [a + b, 3 * a + b, 3 * b], un('%'), 1), ['Density = mass ÷ side³, so the errors add up as mass + 3 × side.', a + ' + 3 × ' + b + ' = <b>' + v + '%</b>']);
  }];
  G.npheat = [function (x) {
    var c = x.i(5, 9) * 50, e, h; do { h = c + x.i(1, 12) * 50; e = 100 * (h - c) / h; } while (e !== Math.round(e)); 
    return out('A Carnot engine works between ' + h + ' K and ' + c + ' K. What is its efficiency?', num(x, e, [100 - e, 100 * (h - c) / c, e / 2], un('%'), 5), ['Efficiency = 1 − T₂ ÷ T₁, with both in kelvin.', '1 − ' + c + ' ÷ ' + h + ' = <b>' + e + '%</b>']);
  }, function (x) {
    var W = x.i(2, 30) * 10, U = x.i(2, 30) * 10, Q = W + U;
    return out('A gas is given ' + Q + ' J of heat and does ' + W + ' J of work. By how much does its internal energy increase?', num(x, U, [Q + W, W, Q], un('J'), 10), ['First law: ΔQ = ΔU + ΔW.', 'ΔU = ' + Q + ' − ' + W + ' = <b>' + U + ' J</b>']);
  }, function (x) {
    var t = x.p([[27, 127], [27, 227], [27, 327], [127, 227], [127, 327], [127, 527], [27, 627]]), k = x.i(1, 9), a = (t[0] + 273) / 100, b = (t[1] + 273) / 100;
    return out('A gas fills ' + a * k + ' L at ' + t[0] + ' °C. It is heated to ' + t[1] + ' °C at the same pressure. What is its volume now?', num(x, b * k, [a * k * t[1] / t[0], a * a * k / b, a * k + b], un('L'), 1), ['Change to kelvin first: ' + a * 100 + ' K and ' + b * 100 + ' K.', 'V₂ = V₁ × T₂ ÷ T₁ = ' + a * k + ' × ' + b * 100 + ' ÷ ' + a * 100 + ' = <b>' + b * k + ' L</b>']);
  }, function (x) {
    var m = x.i(1, 6), n = x.i(1, 6), c = x.i(2, 6) * 5, d = (m + n) * x.i(1, 6), h = c + d; while (h > 95 || m === n) { m = x.i(1, 6); n = x.i(1, 6); d = (m + n) * x.i(1, 6); h = c + d; }
    var a = c + d * m / (m + n);
    return out(m + ' kg of water at ' + h + ' °C is mixed with ' + n + ' kg of water at ' + c + ' °C. What is the final temperature, if no heat is lost?', num(x, a, [(h + c) / 2, c + d * n / (m + n), a + 5], un('°C'), 2), ['Heat lost by hot water = heat gained by cold water.', m + ' × (' + h + ' − T) = ' + n + ' × (T − ' + c + ')', 'T = (' + m * h + ' + ' + n * c + ') ÷ ' + (m + n) + ' = <b>' + a + ' °C</b>']);
  }, function (x) {
    var A = x.i(1, 10), w = x.i(2, 10), acc = x.b(), a = acc ? A * w * w : A * w;
    return out('A particle moves as x = ' + A + ' sin ' + w + 't (x in cm, t in s). What is its greatest ' + (acc ? 'acceleration?' : 'speed?'), num(x, a, acc ? [A * w, A * A * w, a / 2] : [A * w * w, w, a / 2], un(acc ? 'cm/s²' : 'cm/s')), ['Compare with x = A sin ωt: A = ' + A + ' and ω = ' + w + '.', (acc ? 'Greatest acceleration = Aω² = ' + A + ' × ' + w * w : 'Greatest speed = Aω = ' + A + ' × ' + w) + ' = <b>' + N(a) + (acc ? ' cm/s²' : ' cm/s') + '</b>']);
  }, function (x) {
    var k = x.i(2, 9), v = x.i(2, 40), w = k * v, A = x.i(2, 9);
    return out('A wave is y = ' + A + ' sin (' + w + 't − ' + k + 'x), with x in metres and t in seconds. What is its speed?', num(x, v, [w, A * w, k], un('m/s'), 1), ['Compare with y = A sin (ωt − kx).', 'Speed = ω ÷ k = ' + w + ' ÷ ' + k + ' = <b>' + v + ' m/s</b>']);
  }, function (x) {
    var cl = x.b(), L = x.p([10, 17, 20, 25, 34, 40, 50, 68, 85]), a = 34000 / (cl ? 4 : 2) / L; while (a !== Math.round(a)) { L = x.p([10, 17, 20, 25, 34, 50, 85]); a = 34000 / (cl ? 4 : 2) / L; }
    return out('An organ pipe ' + L + ' cm long is ' + (cl ? 'closed at one end' : 'open at both ends') + '. What is its lowest frequency? (speed of sound = 340 m/s)', num(x, a, [cl ? a * 2 : a / 2, a * 4, 34000 / L], un('Hz'), 10), ['The longest wave has length ' + (cl ? '4L' : '2L') + ' = ' + (cl ? 4 : 2) * L + ' cm.', 'f = v ÷ λ = 34,000 ÷ ' + (cl ? 4 : 2) * L + ' = <b>' + N(a) + ' Hz</b>']);
  }, function (x) {
    var z = x.p([[34, 10, 9], [68, 5, 4], [40, 17, 15], [20, 17, 16]]), k = x.i(12, 40) * 2, f = z[2] * k, a = z[1] * k;
    return out('A car moves towards you at ' + z[0] + ' m/s and sounds a horn of ' + f + ' Hz. What frequency do you hear? (speed of sound = 340 m/s)', num(x, a, [f, 2 * f - a, a + k], un('Hz'), 10), ['f′ = f × v ÷ (v − v_s), as the car is coming closer.'.replace('v_s', 'u'), 'f′ = ' + f + ' × 340 ÷ ' + (340 - z[0]) + ' = <b>' + N(a) + ' Hz</b>']);
  }, function (x) {
    var m = x.i(1, 20) * 10, T = x.i(1, 10) * 10, a = m * 80 + m * T;
    return out('How much heat changes ' + m + ' g of ice at 0 °C into water at ' + T + ' °C? (latent heat of ice = 80 cal/g; specific heat of water = 1 cal/g °C)', num(x, a, [m * 80, m * T, a + m * 20], un('cal')), ['First melt the ice: ' + m + ' × 80 = ' + N(m * 80) + ' cal.', 'Then warm the water: ' + m + ' × ' + T + ' = ' + N(m * T) + ' cal.', 'Total = <b>' + N(a) + ' cal</b>']);
  }];
  G.npelec = [function (x) {
    var p = x.i(1, 9), q = x.i(1, 9), r = x.p([10, 30]), a = 90 * p * q / (r * r);
    return out('Two charges of ' + p + ' μC and ' + q + ' μC are ' + r + ' cm apart in air. What is the force between them? (1/4πε₀ = 9 × 10⁹ N m²/C²)', num(x, a, [a * 2, a / 2, a * 3], un('N')), ['F = 9 × 10⁹ × q₁q₂ ÷ r², with charges in coulomb and r in metres.', 'F = 9 × 10⁹ × ' + p * q + ' × 10⁻¹² ÷ ' + r * r / 1e4 + ' = <b>' + N(a) + ' N</b>']);
  }, function (x) {
    var se = x.b(), a = x.i(2, 12), b = x.i(2, 12); while (a === b || se && (a * b) % (a + b)) { a = x.i(2, 30); b = x.i(2, 30); }
    var v = se ? a * b / (a + b) : a + b;
    return out('Capacitors of ' + a + ' μF and ' + b + ' μF are joined in ' + (se ? 'series' : 'parallel') + '. What is their total capacitance?', num(x, v, [se ? a + b : a * b / (a + b), (a + b) / 2, a * b], un('μF'), 1), [se ? 'In series, 1/C = 1/C₁ + 1/C₂, so C = C₁C₂ ÷ (C₁ + C₂).' : 'In parallel, C = C₁ + C₂. This is the opposite of resistors.', 'C = ' + (se ? a * b + ' ÷ ' + (a + b) : a + ' + ' + b) + ' = <b>' + v + ' μF</b>']);
  }, function (x) {
    var c = x.i(1, 20) * 2, v = x.i(1, 12) * 10, a = c * v * v / 2 / 1000;
    return out('A capacitor of ' + c + ' μF is charged to ' + v + ' V. How much energy is stored in it?', num(x, a, [2 * a, a / 2, c * v / 1000], un('mJ')), ['Energy = ½CV².', '½ × ' + c + ' × 10⁻⁶ × ' + N(v * v) + ' J = <b>' + N(a) + ' mJ</b>']);
  }, function (x) {
    var a, b, c, p, i, V; do { a = x.i(2, 20); b = x.i(2, 20); } while ((a * b) % (a + b)); p = a * b / (a + b); c = x.i(1, 10); i = x.i(1, 5); V = i * (p + c);
    return out('Resistors of ' + a + ' Ω and ' + b + ' Ω are in parallel, and ' + c + ' Ω is in series with them. The battery is ' + V + ' V. What current does it give?', num(x, i, [V / (a + b + c), V / c, i + 1], un('A'), 1), ['Parallel part: ' + a + ' × ' + b + ' ÷ (' + a + ' + ' + b + ') = ' + p + ' Ω.', 'Total = ' + p + ' + ' + c + ' = ' + (p + c) + ' Ω.', 'I = ' + V + ' ÷ ' + (p + c) + ' = <b>' + i + ' A</b>']);
  }, function (x) {
    var r = x.i(1, 4), R = x.i(2, 20), i = x.i(1, 5), E = i * (R + r), v = i * R;
    return out('A cell of EMF ' + E + ' V and internal resistance ' + r + ' Ω is joined to a resistor of ' + R + ' Ω. What is the voltage across the resistor?', num(x, v, [E, i * r, E - r], un('V'), 1), ['I = E ÷ (R + r) = ' + E + ' ÷ ' + (R + r) + ' = ' + i + ' A.', 'V = IR = ' + i + ' × ' + R + ' = <b>' + v + ' V</b>']);
  }, function (x) {
    var r = x.p([2, 4, 5, 10, 20]), i = x.i(1, 15), a = 20 * i / r;
    return out('A long straight wire carries ' + i + ' A. What is the magnetic field ' + r + ' cm from it? (μ₀ = 4π × 10⁻⁷ T m/A)', num(x, a, [a * 2, a / 2, a * 3], un('μT'), 5), ['B = μ₀I ÷ 2πr = 2 × 10⁻⁷ × I ÷ r.', 'B = 2 × 10⁻⁷ × ' + i + ' ÷ ' + r / 100 + ' T = <b>' + N(a) + ' μT</b>']);
  }, function (x) {
    var n = x.i(1, 10) * 10, a = x.i(1, 9), d = x.i(1, 9), t = x.p([1, 2, 5]), e = n * d / t;
    return out('The magnetic flux through a coil of ' + n + ' turns changes from ' + a + ' Wb to ' + (a + d) + ' Wb in ' + t + ' s. What EMF is induced?', num(x, e, [d / t, n * (a + d) / t, n * d * t], un('V')), ['EMF = N × change in flux ÷ time.', n + ' × ' + d + ' ÷ ' + t + ' = <b>' + N(e) + ' V</b>']);
  }, function (x) {
    var k = x.p([2, 4, 5, 10, 20]), n = x.i(2, 12) * 50, up = x.b(), V = x.p([100, 200, 220, 240]), a = up ? V * k : V / k;
    return out('A transformer has ' + N(up ? n : n * k) + ' turns in the primary and ' + N(up ? n * k : n) + ' in the secondary. The input is ' + V + ' V AC. What is the output voltage?', num(x, a, [up ? V / k : V * k, V, a * 2], un('V')), ['Vₛ ÷ Vₚ = Nₛ ÷ Nₚ.', 'Vₛ = ' + V + ' × ' + N(up ? n * k : n) + ' ÷ ' + N(up ? n : n * k) + ' = <b>' + N(a) + ' V</b>']);
  }, function (x) {
    var t = x.p([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [8, 15, 17]]), k = x.i(1, 10), R = t[0] * k, d = t[1] * k, c = x.i(1, 20), l = c + d, a = t[2] * k;
    return out('In a series LCR circuit, R = ' + R + ' Ω, X<sub>L</sub> = ' + l + ' Ω and X<sub>C</sub> = ' + c + ' Ω. What is the impedance?', num(x, a, [R + d, R + l + c, R + l - 2 * c], un('Ω'), Math.max(1, k)), ['Z = √(R² + (X<sub>L</sub> − X<sub>C</sub>)²).', 'Z = √(' + R + '² + ' + d + '²) = <b>' + a + ' Ω</b>']);
  }, function (x) {
    var l = x.p([20, 25, 40, 50, 60, 75, 80]), R = x.i(1, 10) * 6, a = R * (100 - l) / l;
    return out('In a metre bridge, ' + R + ' Ω is in the left gap, and the balance point is ' + l + ' cm from the left end. What is the resistance in the right gap?', num(x, a, [R * l / (100 - l), 100 - l, a * 2], un('Ω')), ['R ÷ S = l ÷ (100 − l).', 'S = ' + R + ' × ' + (100 - l) + ' ÷ ' + l + ' = <b>' + N(a) + ' Ω</b>']);
  }, function (x) {
    var n = x.i(2, 4), V = n === 3 ? 240 : x.p([200, 220, 240]), k = x.i(1, 10), P = k * n * n * (n === 2 ? 10 : 5), a = P / (n * n);
    return out('A heater is marked ' + P + ' W, ' + V + ' V. What power does it take when it is joined to ' + V / n + ' V?', num(x, a, [P / n, P, a * 2], un('W')), ['The resistance stays the same, and P = V² ÷ R. So P goes as V².', 'The voltage is 1/' + n + ' of the marked one: ' + P + ' ÷ ' + n * n + ' = <b>' + a + ' W</b>']);
  }];
  G.npmod = [function (x) {
    var u, f, v; do { f = x.i(2, 12) * 5; u = f + x.i(1, 20) * 5; v = u * f / (u - f); } while (v !== Math.round(v) || v > 300);
    return out('An object is ' + u + ' cm from a convex lens of focal length ' + f + ' cm. How far from the lens is the image?', num(x, v, [u * f / (u + f), u - f, u + f], un('cm'), 5), ['1/v − 1/u = 1/f, with u = −' + u + ' cm.', '1/v = 1/' + f + ' − 1/' + u + ', so v = <b>' + N(v) + ' cm</b>']);
  }, function (x) {
    var L = [10, 20, 25, 40, 50, 100, 80], a = x.p(L), b = x.p(L), cv = x.b(), P; while (a === b || cv && b < a) { a = x.p(L); b = x.p(L); } P = 100 / a + (cv ? -1 : 1) * 100 / b;
    return out('A convex lens of focal length ' + a + ' cm is kept touching a ' + (cv ? 'concave' : 'convex') + ' lens of focal length ' + b + ' cm. What is the power of the pair?', num(x, P, [100 / a + (cv ? 1 : -1) * 100 / b, 100 / (a + b), 100 / a], un('D'), .5), ['Power = 100 ÷ focal length in cm. It is negative for a concave lens.', 'P = ' + N(100 / a) + (cv ? ' − ' : ' + ') + N(100 / b) + ' = <b>' + N(P) + ' D</b>']);
  }, function (x) {
    var l = x.p([400, 450, 500, 600, 650]), D = x.p([1, 1.5, 2]), d = x.p([.25, .5, 1]), a = l * D / d / 1000, k = 0; while (Math.abs(a * 100 - Math.round(a * 100)) > 1e-9 && k++ < 99) { l = x.p([400, 500, 600]); a = l * D / d / 1000; }
    return out('In Young’s experiment, light of ' + l + ' nm falls on slits ' + d + ' mm apart. The screen is ' + D + ' m away. What is the fringe width?', num(x, a, [a * 2, a / 2, a * 3], un('mm'), a % 1 ? .1 : 1), ['β = λD ÷ d.', 'β = ' + l + ' × 10⁻⁹ × ' + D + ' ÷ (' + d + ' × 10⁻³) m = <b>' + N(a) + ' mm</b>']);
  }, function (x) {
    var z = x.p([[248, 5], [310, 4], [200, 6.2], [155, 8], [400, 3.1], [124, 10]]), w = x.i(16, 30) / 10, a = Math.round((z[1] - w) * 10) / 10;
    return out('Light of ' + z[0] + ' nm falls on a metal whose work function is ' + w + ' eV. What is the greatest kinetic energy of the electrons? (hc = 1240 eV nm)', num(x, a, [z[1], z[1] + w, w], un('eV'), .5), ['Photon energy = 1240 ÷ ' + z[0] + ' = ' + z[1] + ' eV.', 'K = ' + z[1] + ' − ' + w + ' = <b>' + N(a) + ' eV</b>']);
  }, function (x) {
    var z = x.p([[1, 2, 10.2], [1, 3, 12.09], [1, 4, 12.75], [2, 3, 1.89], [2, 4, 2.55]]), up = x.b();
    return out('How much energy ' + (up ? 'must a hydrogen atom take in for its electron to go from n = ' + z[0] + ' to n = ' + z[1] : 'does a hydrogen atom give out when its electron falls from n = ' + z[1] + ' to n = ' + z[0]) + '? (Eₙ = −13.6/n² eV)', num(x, z[2], [13.6, 3.4, 10.2, 1.89, 12.09, 1.51], un('eV'), 1), ['Energy = 13.6 × (1/' + z[0] + '² − 1/' + z[1] + '²).', '= <b>' + z[2] + ' eV</b>']);
  }, function (x) {
    var T = x.i(2, 30), n = x.i(2, 5), k = x.i(1, 10), a = k * 5, m = a * Math.pow(2, n);
    return out('A radioactive sample of ' + N(m) + ' g has a half-life of ' + T + ' days. How much of it is left after ' + n * T + ' days?', num(x, a, [m / n, a * 2, m - a], un('g')), [n * T + ' days = ' + n + ' half-lives.', 'It becomes half ' + n + ' times: ' + N(m) + ' ÷ ' + Math.pow(2, n) + ' = <b>' + a + ' g</b>']);
  }, function (x) {
    var z = x.p([['water', '4/3', 4, 3], ['glass', '3/2', 3, 2]]), k = x.i(2, 20), d = z[2] * k, a = z[3] * k;
    return out('A coin lies under ' + d + ' cm of ' + z[0] + ', whose refractive index is ' + z[1] + '. Seen from straight above, how deep does it look?', num(x, a, [d * z[2] / z[3], d - a, d], un('cm'), 1), ['Apparent depth = real depth ÷ refractive index.', d + ' ÷ ' + z[1] + ' = <b>' + a + ' cm</b>']);
  }, function (x) {
    var n = x.i(3, 9), a = n * (n - 1) / 2;
    return out('Electrons of many hydrogen atoms are in the state n = ' + n + '. How many different spectral lines can be given out as they fall to the ground state?', num(x, a, [n, n - 1, n * (n - 1)], N, 1), ['Each pair of levels gives one line: n(n − 1) ÷ 2.', n + ' × ' + (n - 1) + ' ÷ 2 = <b>' + a + '</b>']);
  }, function (x) {
    var k = x.i(1, 60), a = Math.round(k * 9.31 * 100) / 100;
    return out('The mass defect of a nucleus is ' + k / 100 + ' u. What is its binding energy? (1 u = 931 MeV)', num(x, a, [931, a * 2, a * 10], un('MeV'), 1), ['Binding energy = mass defect × 931 MeV.', k / 100 + ' × 931 = <b>' + N(a) + ' MeV</b>']);
  }, function (x) {
    var u, f, v; do { f = x.i(2, 12) * 5; u = f + x.i(1, 20) * 5; v = u * f / (u - f); } while (v !== Math.round(v) || v > 300 || v === u);
    return out('An object is ' + u + ' cm in front of a concave mirror of focal length ' + f + ' cm. How far from the mirror is the image?', num(x, v, [u * f / (u + f), u - f, 2 * f], un('cm'), 5), ['1/v + 1/u = 1/f, with u = −' + u + ' cm and f = −' + f + ' cm.', 'v = −' + v + ' cm, so the image is <b>' + N(v) + ' cm</b> in front of the mirror.']);
  }];
  var MM = [['water (H₂O, molar mass 18 g/mol)', 18], ['carbon dioxide (CO₂, molar mass 44 g/mol)', 44], ['methane (CH₄, molar mass 16 g/mol)', 16], ['ammonia (NH₃, molar mass 17 g/mol)', 17], ['sodium hydroxide (NaOH, molar mass 40 g/mol)', 40], ['calcium carbonate (CaCO₃, molar mass 100 g/mol)', 100], ['glucose (C₆H₁₂O₆, molar mass 180 g/mol)', 180], ['sulphuric acid (H₂SO₄, molar mass 98 g/mol)', 98], ['oxygen (O₂, molar mass 32 g/mol)', 32], ['nitrogen (N₂, molar mass 28 g/mol)', 28]];
  G.nchem = [function (x) {
    var z = x.p(MM), a = x.p([.25, .5, 1.5, 2, 2.5, 3, 4, 5]), m = z[1] * a;
    return out('How many moles are there in ' + N(m) + ' g of ' + z[0] + '?', num(x, a, [a * 2, a / 2, a + 1], un('mol'), .5), ['Moles = mass ÷ molar mass.', N(m) + ' ÷ ' + z[1] + ' = <b>' + N(a) + ' mol</b>']);
  }, function (x) {
    var z = x.p([MM[1], MM[2], MM[3], MM[8], MM[9]]), n = x.p([.25, .5, 1.5, 2, 2.5, 3, 4]), a = 22.4 * n;
    return out('What volume does ' + N(z[1] * n) + ' g of ' + z[0] + ' fill at 0 °C and 1 atm? (1 mole of gas fills 22.4 L there)', num(x, a, [22.4, a * 2, a / 2], un('L'), 5.6), ['Moles = ' + N(z[1] * n) + ' ÷ ' + z[1] + ' = ' + n + '.', 'Volume = ' + n + ' × 22.4 = <b>' + N(a) + ' L</b>']);
  }, function (x) {
    var z = x.p([['NaOH', 40], ['glucose', 180], ['urea', 60], ['Na₂CO₃', 106], ['H₂SO₄', 98]]), M = x.p([.1, .2, .25, .5, 1, 2]), V = x.p([100, 200, 250, 500, 2000]), m = M * V / 1000 * z[1], k = 0; while (Math.abs(m * 10 - Math.round(m * 10)) > 1e-9 && k++ < 50) { V = x.p([100, 200, 500, 2000]); m = M * V / 1000 * z[1]; }
    return out(N(m) + ' g of ' + z[0] + ' (molar mass ' + z[1] + ' g/mol) is dissolved to make ' + N(V) + ' mL of solution. What is its molarity?', num(x, M, [M * 2, M / 2, M * V / 1000], un('M'), M % 1 ? .1 : 1), ['Moles = ' + N(m) + ' ÷ ' + z[1] + ' = ' + +(M * V / 1000).toFixed(4) + '.', 'Molarity = moles ÷ litres = ' + +(M * V / 1000).toFixed(4) + ' ÷ ' + V / 1000 + ' = <b>' + N(M) + ' M</b>']);
  }, function (x) {
    var k = x.i(2, 10), v = x.i(1, 10) * 10, M = x.p([.1, .2, .5, 1]), A = +(M * k).toFixed(2), a = v * k;
    return out(v + ' mL of ' + A + ' M HCl is to be made ' + M + ' M. What must the final volume be?', num(x, a, [a - v, a + v, a / 2], un('mL'), 10), ['M₁V₁ = M₂V₂.', 'V₂ = ' + A + ' × ' + v + ' ÷ ' + M + ' = <b>' + N(a) + ' mL</b>', 'So ' + N(a - v) + ' mL of water is added.']);
  }, function (x) {
    var n = x.i(1, 5), b = x.b(), c = (Math.pow(10, -n)).toFixed(n), a = b ? 14 - n : n;
    return out('What is the pH of ' + c + ' M ' + (b ? 'NaOH' : 'HCl') + ' at 25 °C?', num(x, a, [14 - a, n + 1, b ? 13 - n : 12 - n], N, 1), b ? ['[OH⁻] = ' + c + ' M, so pOH = ' + n + '.', 'pH = 14 − ' + n + ' = <b>' + a + '</b>'] : ['HCl is a strong acid, so [H⁺] = ' + c + ' M.', 'pH = −log [H⁺] = <b>' + a + '</b>']);
  }, function (x) {
    var T = x.i(2, 40), n = x.i(2, 4), p = [0, 0, 75, 87.5, 93.75][n], a = n * T;
    return out('The half-life of a first-order reaction is ' + T + ' minutes. How long does it take for ' + p + '% of the reaction to finish?', num(x, a, [T * p / 50, (n + 1) * T, (n - 1) * T], un('minutes'), Math.max(1, Math.round(T / 2))), ['After each half-life, half of what is left remains. So ' + p + '% takes ' + n + ' half-lives.', n + ' × ' + T + ' = <b>' + a + ' minutes</b>']);
  }, function (x) {
    var m = x.i(0, 2), n = x.i(1, 3), p = x.i(2, 3), q = x.i(2, 3), a = Math.pow(p, m) * Math.pow(q, n);
    return out('A reaction has rate = k[A]' + ['⁰', '', '²'][m] + '[B]' + ['', '', '²', '³'][n] + '. [A] is made ' + p + ' times as large, and [B] ' + q + ' times as large. How many times as fast is the reaction now?', num(x, a, [p * q, p + q, a * 2], N, 1), ['Each concentration change is raised to its own power.', p + (['⁰', '', '²'][m]) + ' × ' + q + ['', '', '²', '³'][n] + ' = <b>' + a + '</b>']);
  }, function (x) {
    var a = x.p([.1, .2, .4, .5, 1, 2]), b = x.i(1, 10) * 2 / 10, k = b * b / a, g = 0; while (Math.abs(k * 100 - Math.round(k * 100)) > 1e-9 && g++ < 99) { b = x.i(1, 10) * 2 / 10; a = x.p([.1, .2, .4, .5, 1]); k = b * b / a; }
    return out('For A ⇌ 2B, the amounts at equilibrium are [A] = ' + a + ' M and [B] = ' + b + ' M. What is K<sub>c</sub>?', num(x, k, [b / a, 2 * b / a, b * b * a], N, k % 1 ? .1 : 1), ['K<sub>c</sub> = [B]² ÷ [A].', b + '² ÷ ' + a + ' = <b>' + N(k) + '</b>']);
  }, function (x) {
    var z = x.p([['urea', 60], ['glucose', 180]]), m = x.p([.5, 1, 1.5, 2, 2.5]), W = x.p([200, 500, 1000]), a = .52 * m;
    return out(N(z[1] * m * W / 1000) + ' g of ' + z[0] + ' (molar mass ' + z[1] + ' g/mol) is dissolved in ' + N(W) + ' g of water. By how much does the boiling point rise? (K<sub>b</sub> = 0.52 K kg/mol)', num(x, a, [a * 2, a / 2, .52, 1.86 * m], un('K'), .26), ['Molality = ' + N(m * W / 1000) + ' mol ÷ ' + W / 1000 + ' kg = ' + m + '.', 'Rise = K<sub>b</sub> × m = 0.52 × ' + m + ' = <b>' + N(a) + ' K</b>']);
  }, function (x) {
    var s = x.p([50, 100, 120, 150, 200]), T = x.i(6, 24) * 25, h = s * T / 1000, k = 0; while (Math.abs(h * 10 - Math.round(h * 10)) > 1e-9 && k++ < 99) { T = x.i(3, 12) * 50; h = s * T / 1000; }
    return out('A reaction has ΔH = +' + h + ' kJ/mol and ΔS = +' + s + ' J/K per mol. Above what temperature does it go by itself?', num(x, T, [T / 2, T - 273, T + 100], un('K'), 50), ['ΔG = ΔH − TΔS must be negative, so T must be more than ΔH ÷ ΔS.', 'T = ' + N(h * 1000) + ' ÷ ' + s + ' = <b>' + N(T) + ' K</b>']);
  }, function (x) {
    var z = x.p([['silver', 'Ag⁺', 108, 1], ['copper', 'Cu²⁺', 64, 2], ['aluminium', 'Al³⁺', 27, 3], ['zinc', 'Zn²⁺', 65, 2]]), F = x.p([.5, 1, 1.5, 2, 3, 6]), a = z[2] * F / z[3];
    return out('How many grams of ' + z[0] + ' are deposited when ' + F + ' faraday of charge passes through a solution of ' + z[1] + '? (atomic mass ' + z[2] + ')', num(x, a, [z[2] * F, a / 2, z[2] * F * z[3]], un('g')), ['One mole of ' + z[1] + ' needs ' + z[3] + (z[3] === 1 ? ' mole' : ' moles') + ' of electrons, which is ' + z[3] + ' faraday.', z[2] + ' × ' + F + ' ÷ ' + z[3] + ' = <b>' + N(a) + ' g</b>']);
  }, function (x) {
    var E = [['Zn²⁺/Zn', -.76], ['Fe²⁺/Fe', -.44], ['Ni²⁺/Ni', -.25], ['Cu²⁺/Cu', .34], ['Ag⁺/Ag', .8]], i = x.i(0, 3), j = x.i(i + 1, 4), a = +(E[j][1] - E[i][1]).toFixed(2), f = function (v) { return (v < 0 ? '−' : '+') + Math.abs(v).toFixed(2); };
    return out('E° of ' + E[i][0] + ' is ' + f(E[i][1]) + ' V and E° of ' + E[j][0] + ' is ' + f(E[j][1]) + ' V. What is the E° of the cell made from them?', num(x, a, [Math.abs(E[i][1] + E[j][1]), Math.abs(E[j][1]), Math.abs(E[i][1])], un('V'), .1), ['The one with the higher E° is the cathode: ' + E[j][0] + '.', 'E° of cell = cathode − anode = ' + f(E[j][1]) + ' − (' + f(E[i][1]) + ') = <b>' + N(a) + ' V</b>']);
  }, function (x) {
    var h = x.i(1, 8), o = x.i(1, 6), a = Math.min(h / 2, o) * 36; while (h === 2 * o) { h = x.i(1, 8); a = Math.min(h / 2, o) * 36; }
    return out(2 * h + ' g of hydrogen is burnt with ' + 32 * o + ' g of oxygen. How much water is formed? (2H₂ + O₂ → 2H₂O)', num(x, a, [Math.max(h / 2, o) * 36, 2 * h + 32 * o, a / 2], un('g'), 18), ['Hydrogen: ' + h + ' mol. Oxygen: ' + o + ' mol. They react as 2 : 1.', (h / 2 < o ? 'Hydrogen' : 'Oxygen') + ' runs out first, so ' + a / 18 + ' mol of water is formed.', a / 18 + ' × 18 = <b>' + a + ' g</b>']);
  }, function (x) {
    var z = x.p([['calcium', 'CaCO₃', 40, 100], ['sulphur', 'SO₃', 32, 80], ['sulphur', 'SO₂', 32, 64], ['magnesium', 'MgO', 24, 40], ['iron', 'Fe₂O₃', 112, 160], ['nitrogen', 'NH₄NO₃', 28, 80], ['copper', 'CuO', 64, 80], ['carbon', 'CH₄', 12, 16], ['sodium', 'NaOH', 23, 40], ['carbon', 'C₆H₁₂O₆', 72, 180]]), a = 100 * z[2] / z[3];
    return out('What percentage of ' + z[1] + ' is ' + z[0] + ', by mass? (molar mass of ' + z[1] + ' = ' + z[3] + ' g/mol; ' + z[0] + ' in one mole = ' + z[2] + ' g)', num(x, a, [100 - a, a / 2, a + 10], un('%'), 5), ['Percentage = mass of the element in one mole ÷ molar mass × 100.', z[2] + ' ÷ ' + z[3] + ' × 100 = <b>' + N(a) + '%</b>']);
  }];
  G.hmalg = [function (x) {
    var p = x.i(3, 12), q = x.i(1, Math.floor(p * p / 4)), a = p * p - 2 * q;
    return out('α and β are the roots of x² − ' + p + 'x + ' + q + ' = 0. What is α² + β²?', num(x, a, [p * p, p * p + 2 * q, p * p - q]), ['α + β = ' + p + ' and αβ = ' + q + '.', 'α² + β² = (α + β)² − 2αβ = ' + p * p + ' − ' + 2 * q + ' = <b>' + a + '</b>']);
  }, function (x) {
    var a = x.i(1, 12), d = x.i(2, 9), n = x.i(5, 15) * 2, s = n / 2 * (2 * a + (n - 1) * d);
    return out('What is the sum of the first ' + n + ' terms of the AP ' + a + ', ' + (a + d) + ', ' + (a + 2 * d) + ', …?', num(x, s, [n / 2 * (2 * a + n * d), n * (a + (n - 1) * d), s + d]), ['S = n/2 × (2a + (n − 1)d).', n / 2 + ' × (' + 2 * a + ' + ' + (n - 1) * d + ') = <b>' + N(s) + '</b>']);
  }, function (x) {
    var z = x.p([[1, 2], [1, 3], [1, 4], [2, 3], [3, 4], [1, 5]]), k = x.i(1, z[1] > 3 ? 4 : 9), a = z[1] * z[1] * (z[1] - z[0]) * k, s = a * z[1] / (z[1] - z[0]);
    return out('What is the sum of the endless GP ' + a + ', ' + a * z[0] / z[1] + ', ' + a * z[0] * z[0] / z[1] / z[1] + ', …?', num(x, s, [a * z[1] / z[0], a + a * z[0] / z[1], a * 2]), ['The ratio is r = ' + z[0] + '/' + z[1] + ', which is less than 1.', 'Sum = a ÷ (1 − r) = ' + a + ' ÷ ' + fr(z[1] - z[0], z[1]) + ' = <b>' + N(s) + '</b>']);
  }, function (x) {
    var m, d; do { m = [0, 1, 2].map(function () { return [x.i(0, 5), x.i(0, 5), x.i(0, 5)]; }); d = m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]); } while (d < 3 || !m[0][0]);
    var a = m[1][1] * m[2][2] - m[1][2] * m[2][1], b = m[1][0] * m[2][2] - m[1][2] * m[2][0], c = m[1][0] * m[2][1] - m[1][1] * m[2][0], r = function (l) { return '(' + l.join(', ') + ')'; };
    return out('What is the determinant of the matrix with rows ' + r(m[0]) + ', ' + r(m[1]) + ' and ' + r(m[2]) + '?', num(x, d, [Math.abs(m[0][0] * a + m[0][1] * b + m[0][2] * c), Math.abs(m[0][0] * a), d + 2], N, 1), ['Open along the first row, with signs +, −, +.', m[0][0] + ' × (' + sg(a) + ') − ' + m[0][1] + ' × (' + sg(b) + ') + ' + m[0][2] + ' × (' + sg(c) + ') = <b>' + d + '</b>']);
  }, function (x) {
    var T = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15]], p = x.p(T), q = x.p(T); while (p === q) q = x.p(T); var a = p[2] * q[2], s = x.b() ? ' + ' : ' − ', t = x.b() ? ' + ' : ' − ';
    return out('If i² = −1, what is the modulus of (' + p[0] + s + p[1] + 'i)(' + q[0] + t + q[1] + 'i)?', num(x, a, [p[2] + q[2], a / 5, p[0] * q[0] + p[1] * q[1]], N, 5), ['The modulus of a product is the product of the moduli.', '√(' + p[0] + '² + ' + p[1] + '²) = ' + p[2] + ' and √(' + q[0] + '² + ' + q[1] + '²) = ' + q[2] + '.', p[2] + ' × ' + q[2] + ' = <b>' + a + '</b>']);
  }, function (x) {
    var m = x.i(4, 8), w = x.i(3, 7), p = x.i(2, 3), q = x.i(1, 2), a = C(m, p) * C(w, q);
    return out('In how many ways can ' + p + ' men and ' + q + (q === 1 ? ' woman' : ' women') + ' be chosen from ' + m + ' men and ' + w + ' women?', num(x, a, [C(m + w, p + q), C(m, p) + C(w, q), m * w * p * q]), ['The order does not matter, so use combinations.', C(m, p) + ' × ' + C(w, q) + ' = <b>' + N(a) + '</b>']);
  }, function (x) {
    var n = x.i(4, 9), k = x.i(2, 3), c = x.i(2, 4), a = C(n, k) * Math.pow(c, k);
    return out('What is the coefficient of x' + (k === 2 ? '²' : '³') + ' in (1 + ' + c + 'x)' + '⁰¹²³⁴⁵⁶⁷⁸⁹'[n] + '?', num(x, a, [C(n, k), C(n, k) * c, C(n, k + 1) * Math.pow(c, k)]), ['The term is C(' + n + ', ' + k + ') × (' + c + 'x)' + (k === 2 ? '²' : '³') + '.', C(n, k) + ' × ' + Math.pow(c, k) + ' = <b>' + N(a) + '</b>']);
  }, function (x) {
    var n = x.i(2, 3), k = x.i(2, 5), d = x.i(2, 9), a = Math.pow(k, n) * d;
    return out('A is a ' + n + ' × ' + n + ' matrix with determinant ' + d + '. What is the determinant of ' + k + 'A?', num(x, a, [k * d, Math.pow(k, 5 - n) * d, Math.pow(d, n) * k]), ['Each of the ' + n + ' rows is multiplied by ' + k + '.', k + (n === 2 ? '²' : '³') + ' × ' + d + ' = <b>' + N(a) + '</b>']);
  }, function (x) {
    var c = x.i(5, 20), a = c + x.i(5, 30), b = c + x.i(5, 30), v = x.i(3, 25), t = a + b - c + v;
    return out('In a group of ' + t + ' people, ' + a + ' like tea, ' + b + ' like coffee and ' + c + ' like both. How many like neither?', num(x, v, [Math.abs(t - a - b), v + c, t - a], N, 1), ['Tea or coffee = ' + a + ' + ' + b + ' − ' + c + ' = ' + (a + b - c) + '.', t + ' − ' + (a + b - c) + ' = <b>' + v + '</b>']);
  }, function (x) {
    var a = x.i(2, 6), b = x.i(1, 9), c = x.i(1, 5), k = x.i(1, 4), g = k * k + c, v = a * g + b, w = (a * k + b) * (a * k + b) + c;
    return out('f(x) = ' + a + 'x + ' + b + ' and g(x) = x² + ' + c + '. What is f(g(' + k + '))?', num(x, v, [w, g * (a * k + b), v + a]), ['Work from the inside: g(' + k + ') = ' + k * k + ' + ' + c + ' = ' + g + '.', 'f(' + g + ') = ' + a + ' × ' + g + ' + ' + b + ' = <b>' + N(v) + '</b>']);
  }, function (x) {
    var W = x.p(['LEVEL', 'BANANA', 'APPLE', 'SCHOOL', 'BOOK', 'TOMATO', 'COFFEE', 'ASSESS', 'INDIA', 'KERALA', 'ODISHA', 'SUCCESS', 'LETTER', 'PEPPER']), c = {}, F = function (n) { return n < 2 ? 1 : n * F(n - 1); }; W.split('').forEach(function (l) { c[l] = (c[l] || 0) + 1; });
    var r = Object.keys(c).filter(function (l) { return c[l] > 1; }), v = r.reduce(function (p, l) { return p / F(c[l]); }, F(W.length)), t = F(W.length);
    return { q: 'In how many different ways can the letters of the word ' + W + ' be arranged?', a: N(v), w: (function () { var o = [], s = {}; s[N(v)] = 1; [t, v * 2, v / 2, v * 3, v + 60].forEach(function (z) { if (o.length < 3 && z === Math.round(z) && !s[N(z)]) { s[N(z)] = 1; o.push(N(z)); } }); return o; })(), s: ['There are ' + W.length + ' letters. ' + (r.length ? 'Divide by the factorial of each letter that repeats: ' + r.map(function (l) { return l + ' (' + c[l] + ')'; }).join(', ') + '.' : 'No letter repeats.'), W.length + '!' + r.map(function (l) { return ' ÷ ' + c[l] + '!'; }).join('') + ' = <b>' + N(v) + '</b>'] };
  }];
  G.hmcalc = [function (x) {
    var a = x.i(1, 5), b = x.i(-5, 6) || 2, c = x.i(1, 9), k = x.i(1, 4), v = 3 * a * k * k + 2 * b * k + c; while (v < 1) { b = x.i(1, 6); v = 3 * a * k * k + 2 * b * k + c; }
    return out('f(x) = ' + co(a, 'x³') + pl(b, 'x²') + pl(c, 'x') + '. What is f′(' + k + ')?', num(x, v, [a * k * k * k + b * k * k + c * k, 3 * a * k * k + 2 * b * k, v + 2 * a]), ['f′(x) = ' + co(3 * a, 'x²') + pl(2 * b, 'x') + pl(c) + '.', 'Put x = ' + k + ': ' + 3 * a * k * k + pl(2 * b * k) + ' + ' + c + ' = <b>' + N(v) + '</b>']);
  }, function (x) {
    var n = x.i(2, 5), a = x.i(1, 4), v = n * Math.pow(a, n - 1), S = '⁰¹²³⁴⁵'; if (n > 3 && a > 3) { a = 2; v = n * Math.pow(a, n - 1); }
    return out('What is the limit of (x' + S[n] + ' − ' + Math.pow(a, n) + ') ÷ (x − ' + a + ') as x goes to ' + a + '?', num(x, v, [Math.pow(a, n), n * a, Math.pow(a, n - 1)]), ['The limit of (xⁿ − aⁿ) ÷ (x − a) is naⁿ⁻¹.', n + ' × ' + a + S[n - 1] + ' = <b>' + N(v) + '</b>']);
  }, function (x) {
    var a = x.i(1, 4) * 3, b = x.i(1, 6) * 2, k = x.i(1, 5), v = a / 3 * k * k * k + b / 2 * k * k;
    return out('What is the integral of ' + a + 'x² + ' + b + 'x from x = 0 to x = ' + k + '?', num(x, v, [a * k * k + b * k, 2 * a * k + b, a * k * k * k + b * k * k]), ['The integral is ' + co(a / 3, 'x³') + ' + ' + co(b / 2, 'x²') + '.', 'Put x = ' + k + ': ' + a / 3 * k * k * k + ' + ' + b / 2 * k * k + ' = <b>' + N(v) + '</b>']);
  }, function (x) {
    var m = x.i(1, 6) * 2, a = x.p([1, 1, 2]), v = m * m * m / 6 / a / a, k = 0; while (Math.abs(v * 100 - Math.round(v * 100)) > 1e-9 && k++ < 99) { m = x.i(1, 4) * 3; v = m * m * m / 6 / a / a; }
    return out('What is the area between the parabola y = ' + co(a, 'x²') + ' and the line y = ' + m + 'x?', num(x, v, [v * 2, m * m / 2, v * 3]), ['They meet at x = 0 and x = ' + N(m / a) + '.', 'Area = integral of (' + m + 'x − ' + co(a, 'x²') + ') between them = <b>' + N(v) + '</b>']);
  }, function (x) {
    var h = x.i(1, 9), c = x.i(1, 20), v = h * h + c;
    return out('What is the greatest value of ' + c + ' + ' + 2 * h + 'x − x²?', num(x, v, [c, h * h, 2 * h + c]), ['The derivative is ' + 2 * h + ' − 2x, which is 0 at x = ' + h + '. The second derivative is −2, so it is a maximum.', c + ' + ' + 2 * h * h + ' − ' + h * h + ' = <b>' + v + '</b>']);
  }, function (x) {
    var r = x.i(3, 20), d = x.i(1, 5), v = 2 * r * d;
    return out('The radius of a circle grows at ' + d + ' cm/s. How fast is its area growing when the radius is ' + r + ' cm?', num(x, v, [r * d, r * r * d, v + 2 * d], un('π cm²/s'), 2), ['A = πr², so dA/dt = 2πr × dr/dt.', '2π × ' + r + ' × ' + d + ' = <b>' + v + 'π cm²/s</b>']);
  }, function (x) {
    var k = x.i(2, 15), v = 2 * k;
    return out('For x > 0, what is the smallest value of x + ' + k * k + '/x?', num(x, v, [k, k * k, k * k + 1], N, 2), ['The derivative 1 − ' + k * k + '/x² is 0 at x = ' + k + '.', k + ' + ' + k * k + '/' + k + ' = <b>' + v + '</b>']);
  }, function (x) {
    var a = x.i(2, 9), b = x.i(2, 9); while (gcd(a, b) > 1) { a = x.i(2, 9); b = x.i(2, 9); }
    var s = x.b();
    return frq(x, 'What is the limit of ' + (s ? 'sin ' + a + 'x ÷ ' + b + 'x' : '(e' + '⁰¹²³⁴⁵⁶⁷⁸⁹'[a] + 'ˣ − 1) ÷ ' + b + 'x') + ' as x goes to 0?', a, b, [[b, a], [1, b], [a, 1]], [s ? 'sin θ ÷ θ goes to 1 as θ goes to 0.' : '(e<sup>θ</sup> − 1) ÷ θ goes to 1 as θ goes to 0.', 'Here θ = ' + a + 'x, so the limit is <b>' + fr(a, b) + '</b>']);
  }, function (x) {
    var a = x.i(1, 6), b = x.i(1, 9), k = x.i(2, 5), v = a * k * k + b;
    return out('dy/dx = ' + 2 * a + 'x, and y = ' + b + ' when x = 0. What is y when x = ' + k + '?', num(x, v, [a * k * k, 2 * a * k + b, 2 * a * k * k + b]), ['Integrate: y = ' + co(a, 'x²') + ' + C, and C = ' + b + '.', 'y = ' + a * k * k + ' + ' + b + ' = <b>' + v + '</b>']);
  }, function (x) {
    var a = x.i(1, 3), b = x.i(1, 6), t = x.i(1, 4), v = 6 * a * t + 2 * b;
    return out('A particle moves so that s = ' + co(a, 't³') + ' + ' + co(b, 't²') + ' (s in metres, t in seconds). What is its acceleration at t = ' + t + ' s?', num(x, v, [3 * a * t * t + 2 * b * t, 6 * a * t, a * t * t * t + b * t * t], un('m/s²'), 2), ['Speed = ds/dt = ' + co(3 * a, 't²') + ' + ' + co(2 * b, 't') + '.', 'Acceleration = ' + 6 * a + 't + ' + 2 * b + ' = <b>' + v + ' m/s²</b> at t = ' + t + '.']);
  }];
  G.hmcoord = [function (x) {
    var t = x.p([[3, 4, 5], [4, 3, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]), a = x.i(-5, 5), b = x.i(-5, 5), s = x.b() ? 1 : -1;
    return out('What is the distance between the points (' + sg(a) + ', ' + sg(b) + ') and (' + sg(a + t[0]) + ', ' + sg(b + s * t[1]) + ')?', num(x, t[2], [t[0] + t[1], t[1], t[2] * 2], N, 1), ['Distance = √((x₂ − x₁)² + (y₂ − y₁)²).', '√(' + t[0] + '² + ' + t[1] + '²) = <b>' + t[2] + '</b>']);
  }, function (x) {
    var l = x.p([[3, 4, 5], [4, 3, 5], [5, 12, 13], [6, 8, 10]]), p = x.i(-4, 6), q = x.i(-4, 6), d = x.i(1, 6), c = d * l[2] - l[0] * p - l[1] * q; if (!c) { d++; c += l[2]; }
    return out('How far is the point (' + sg(p) + ', ' + sg(q) + ') from the line ' + l[0] + 'x + ' + l[1] + 'y' + pl(c) + ' = 0?', num(x, d, [d * l[2], d + 1, d * 2], N, 1), ['Distance = |ax + by + c| ÷ √(a² + b²).', '|' + sg(l[0] * p) + pl(l[1] * q) + pl(c) + '| ÷ ' + l[2] + ' = ' + d * l[2] + ' ÷ ' + l[2] + ' = <b>' + d + '</b>']);
  }, function (x) {
    var g = x.i(-6, 6) || 2, f = x.i(-6, 6) || -3, r = x.i(2, 9), c = g * g + f * f - r * r; while (!c) { r = x.i(2, 9); c = g * g + f * f - r * r; }
    return out('What is the radius of the circle x² + y²' + pl(2 * g, 'x') + pl(2 * f, 'y') + pl(c) + ' = 0?', num(x, r, [r * r, r + 1, r * 2], N, 1), ['Compare with x² + y² + 2gx + 2fy + c = 0. Radius = √(g² + f² − c).', '√(' + g * g + ' + ' + f * f + ' − ' + (c < 0 ? '(' + sg(c) + ')' : c) + ') = √' + r * r + ' = <b>' + r + '</b>']);
  }, function (x) {
    var t = x.p([[5, 4, 3], [5, 3, 4], [13, 12, 5], [10, 8, 6], [17, 15, 8], [25, 24, 7], [13, 5, 12], [10, 6, 8]]);
    return out('What is the distance between the two foci of the ellipse x²/' + t[0] * t[0] + ' + y²/' + t[1] * t[1] + ' = 1?', num(x, 2 * t[2], [t[2], 2 * t[0], 2 * t[1]], N, 2), ['a² = ' + t[0] * t[0] + ' and b² = ' + t[1] * t[1] + ', so c = √(a² − b²) = ' + t[2] + '.', 'The foci are 2c = <b>' + 2 * t[2] + '</b> apart.']);
  }, function (x) {
    var a, b, d; do { a = [x.i(-5, 6), x.i(-5, 6), x.i(-5, 6)]; b = [x.i(-5, 6), x.i(-5, 6), x.i(-5, 6)]; d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; } while (d < 1 || a.concat(b).indexOf(0) >= 0);
    var v = function (l) { return co(l[0], 'i') + pl(l[1], 'j') + pl(l[2], 'k'); };
    return out('a = ' + v(a) + ' and b = ' + v(b) + '. What is a · b?', num(x, d, [Math.abs(a[0] * b[0]) + Math.abs(a[1] * b[1]) + Math.abs(a[2] * b[2]), Math.abs(a[0] * b[0] - a[1] * b[1] + a[2] * b[2]), d + 2], N, 2), ['Multiply the i, j and k parts and add.', sg(a[0] * b[0]) + pl(a[1] * b[1]) + pl(a[2] * b[2]) + ' = <b>' + d + '</b>']);
  }, function (x) {
    var t = x.p([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [6, 8, 10]]), p = x.i(1, 6), q = t[2] * x.i(1, 3), d = p * q * t[0] / t[2], v = p * q * t[1] / t[2];
    return out('|a| = ' + p + ', |b| = ' + q + ' and a · b = ' + d + '. What is |a × b|?', num(x, v, [p * q, p * q - d, d]), ['|a × b|² + (a · b)² = |a|²|b|².', '√(' + p * q + '² − ' + d + '²) = <b>' + v + '</b>']);
  }, function (x) {
    var a, b, c, v; do { a = [x.i(-4, 6), x.i(-4, 6)]; b = [x.i(-4, 8), x.i(-4, 8)]; c = [x.i(-4, 8), x.i(-4, 8)]; v = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2; } while (v < 2);
    var P = function (l) { return '(' + sg(l[0]) + ', ' + sg(l[1]) + ')'; };
    return out('What is the area of the triangle with corners ' + P(a) + ', ' + P(b) + ' and ' + P(c) + '?', num(x, v, [2 * v, v / 2, v + 1.5], N, 1), ['Area = ½ |x₁(y₂ − y₃) + x₂(y₃ − y₁) + x₃(y₁ − y₂)|.', '½ × ' + 2 * v + ' = <b>' + N(v) + '</b>']);
  }, function (x) {
    var n = x.p([[1, 2, 2, 3], [2, 1, 2, 3], [2, 3, 6, 7], [3, 6, 2, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11]]), k = x.i(1, 9), s = x.b(), d = n[3] * k;
    return out('How far is the origin from the plane ' + co(n[0], 'x') + (s ? ' + ' : ' − ') + (n[1] === 1 ? '' : n[1]) + 'y + ' + n[2] + 'z = ' + d + '?', num(x, k, [d, k + 1, k * 2], N, 1), ['Distance = |d| ÷ √(a² + b² + c²).', d + ' ÷ √' + n[3] * n[3] + ' = ' + d + ' ÷ ' + n[3] + ' = <b>' + k + '</b>']);
  }, function (x) {
    var a = x.i(2, 12), b = x.i(2, 12), v = a * b / 2;
    return out('What is the area of the triangle that the line x/' + a + ' + y/' + b + ' = 1 makes with the two axes?', num(x, v, [a * b, a + b, v / 2], N, 1), ['The line cuts the axes at (' + a + ', 0) and (0, ' + b + ').', 'Area = ½ × ' + a + ' × ' + b + ' = <b>' + N(v) + '</b>']);
  }, function (x) {
    var m = x.i(1, 4), n = x.i(1, 4), a, b, d, e; while (m === n) n = x.i(1, 4); a = x.i(-5, 5); b = x.i(-5, 5); do { d = x.i(-3, 3); e = x.i(-3, 3); } while (!d || !e || Math.abs(d) === Math.abs(e));
    var P = function (p, q) { return '(' + sg(p) + ', ' + sg(q) + ')'; }, X = a + d * m, Y = b + e * m;
    return { q: 'Which point divides the line from ' + P(a, b) + ' to ' + P(a + d * (m + n), b + e * (m + n)) + ' in the ratio ' + m + ' : ' + n + '?', a: P(X, Y), w: [P(a + d * n, b + e * n), P(X + d, Y), P(X, Y - e)], s: ['Go ' + m + '/' + (m + n) + ' of the way along the line.', 'x = ' + sg(a) + pl(d * m) + ' and y = ' + sg(b) + pl(e * m) + ', so the point is <b>' + P(X, Y) + '</b>'] };
  }];
  G.hmtrig = [function (x) {
    var t = x.p([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [7, 24, 25]]), F = [['cos θ', t[1], t[2]], ['tan θ', t[0], t[1]], ['sec θ', t[2], t[1]], ['sin 2θ', 2 * t[0] * t[1], t[2] * t[2]], ['cosec θ', t[2], t[0]]], f = x.p(F);
    return frq(x, 'θ is an acute angle and sin θ = ' + t[0] + '/' + t[2] + '. What is ' + f[0] + '?', f[1], f[2], [[f[2], f[1]], [t[0], t[2]], [t[1], t[0]], [t[1], t[2]]], ['The three sides are ' + t[0] + ', ' + t[1] + ' and ' + t[2] + '. So cos θ = ' + t[1] + '/' + t[2] + '.', f[0] + ({ 'cos θ': ' = side next to θ ÷ hypotenuse', 'tan θ': ' = sin θ ÷ cos θ', 'sec θ': ' = 1 ÷ cos θ', 'sin 2θ': ' = 2 sin θ cos θ', 'cosec θ': ' = 1 ÷ sin θ' })[f[0]] + ' = <b>' + fr(f[1], f[2]) + '</b>']);
  }, function (x) {
    var a = x.i(2, 6), b = x.i(a, 9);
    return frq(x, 'tan A = 1/' + a + ' and tan B = 1/' + b + '. What is tan (A + B)?', a + b, a * b - 1, [[a + b, a * b], [a + b, a * b + 1], [2, a + b]], ['tan (A + B) = (tan A + tan B) ÷ (1 − tan A tan B).', '(1/' + a + ' + 1/' + b + ') ÷ (1 − 1/' + a * b + ') = <b>' + fr(a + b, a * b - 1) + '</b>']);
  }, function (x) {
    var m = x.i(5, 20), D = x.p([[-4, -2, 0, 2, 4], [-3, -1, 0, 1, 3], [-2, -1, 0, 1, 2], [-6, -3, 0, 3, 6], [-5, -2, 1, 2, 4], [-4, -3, 1, 2, 4]]), v = D.reduce(function (p, d) { return p + d * d; }, 0) / 5, l = x.sh(D.map(function (d) { return d + m; }));
    if (m < 7) { m += 6; l = l.map(function (z) { return z + 6; }); }
    return out('What is the variance of ' + l.join(', ') + '?', num(x, v, [v * 5 / 4, v * 5, D.reduce(function (p, d) { return p + Math.abs(d); }, 0) / 5], N, 1), ['The mean is ' + m + '.', 'Squares of the differences add up to ' + v * 5 + '. Divide by 5: <b>' + N(v) + '</b>']);
  }, function (x) {
    var s = x.i(3, 11), w = s <= 7 ? s - 1 : 13 - s;
    return frq(x, 'Two dice are thrown. What is the probability that the total is ' + s + '?', w, 36, [[1, 11], [1, 6], [w + 1, 36], [s, 36]], ['There are 6 × 6 = 36 equally likely results.', w + ' of them give ' + s + ', so the probability is ' + (gcd(w, 36) > 1 ? w + '/36 = ' : '') + '<b>' + fr(w, 36) + '</b>']);
  }, function (x) {
    var r = x.i(3, 8), b = x.i(2, 8), t = r + b;
    return frq(x, 'A bag has ' + r + ' red and ' + b + ' blue balls. Two are taken out together. What is the probability that both are red?', r * (r - 1), t * (t - 1), [[r * r, t * t], [r, t], [r - 1, t - 1]], ['First red: ' + r + '/' + t + '. Then red again: ' + (r - 1) + '/' + (t - 1) + '.', r + '/' + t + ' × ' + (r - 1) + '/' + (t - 1) + ' = <b>' + fr(r * (r - 1), t * (t - 1)) + '</b>']);
  }, function (x) {
    var a = x.i(2, 8) / 10, b = x.i(2, 8) / 10, v = +(a + b - a * b).toFixed(2);
    return out('A and B are independent events. P(A) = ' + a + ' and P(B) = ' + b + '. What is P(A or B)?', num(x, v, [+(a * b).toFixed(2), +((1 - a) * (1 - b)).toFixed(2), +(a + b - 2 * a * b).toFixed(2), +(v / 2).toFixed(2), +(v - .1).toFixed(2), +(v - .05).toFixed(2)], N, .01), ['P(A and B) = ' + a + ' × ' + b + ' = ' + N(a * b) + '.', 'P(A or B) = ' + a + ' + ' + b + ' − ' + N(a * b) + ' = <b>' + N(v) + '</b>']);
  }, function (x) {
    var p = x.i(2, 8) * 10, a = x.i(1, 5), b = x.i(1, 6); while (b === a) b = x.i(1, 6); var u = p * a, w = (100 - p) * b;
    return frq(x, 'Machine A makes ' + p + '% of the bolts, and ' + a + '% of its bolts are bad. Machine B makes the rest, and ' + b + '% of its bolts are bad. A bolt is found to be bad. What is the probability that A made it?', u, u + w, [[p, 100], [w, u + w], [a, a + b], [a, 100]], ['Out of 10,000 bolts, bad ones from A: ' + p + ' × ' + a + ' = ' + u + '. Bad ones from B: ' + (100 - p) + ' × ' + b + ' = ' + w + '.', 'P = ' + u + ' ÷ ' + (u + w) + ' = <b>' + fr(u, u + w) + '</b>']);
  }, function (x) {
    var z = x.p([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5]]), k = x.i(1, 6), n = z[1] * z[1] * k, m = n * z[0] / z[1], v = m * (z[1] - z[0]) / z[1];
    return out('A binomial distribution has mean ' + m + ' and variance ' + v + '. What is n?', num(x, n, [m + v, m * v, n / z[1]], N, z[1]), ['Mean = np and variance = npq, so q = ' + v + ' ÷ ' + m + ' = ' + fr(v, m) + ' and p = ' + fr(z[0], z[1]) + '.', 'n = ' + m + ' ÷ ' + fr(z[0], z[1]) + ' = <b>' + n + '</b>']);
  }, function (x) {
    var p = x.i(2, 9), q = x.i(2, 9), A = x.i(4, 12), B = x.i(4, 12), c = x.i(1, 3), d = x.i(1, 3), X = A - c, Y = B - d, z = [p * A, p * X + q * Y, q * B], v = Math.max.apply(null, z);
    return out('The corners of a feasible region are (0, 0), (' + A + ', 0), (' + X + ', ' + Y + ') and (0, ' + B + '). What is the greatest value of Z = ' + p + 'x + ' + q + 'y?', num(x, v, z.concat(p * A + q * B)), ['The greatest value is at a corner. Try each one.', 'Z = 0, ' + z.join(', ') + '. The greatest is <b>' + v + '</b>']);
  }, function (x) {
    var th = x.p([30, 60]), k = x.i(1, 9) * (th === 30 ? 3 : 1) * 5, a = th === 30 ? k / 3 : k, r = function (n) { return n + '√3 m'; };
    return { q: 'From a point ' + k + ' m away from the foot of a tower, its top is seen at an angle of ' + th + '°. How tall is the tower?', a: r(a), w: th === 30 ? [r(k), k + ' m', r(k / 3 * 2)] : [k + ' m', r(k * 2), r(k * 3)], s: ['tan ' + th + '° = height ÷ distance, and tan ' + th + '° = ' + (th === 30 ? '1/√3' : '√3') + '.', 'Height = ' + k + (th === 30 ? ' ÷ √3' : ' × √3') + ' = <b>' + r(a) + '</b>'] };
  }];

  /* ---------- JEE level: more than one step, and questions with a drawing ---------- */
  function fig(w, h, label, inner) { return '<svg class="fg" viewBox="0 0 ' + w + ' ' + h + '" role="img" lang="en" aria-label="' + label + '">' + inner + '</svg>'; }
  function ln(a, b, c, d, k) { // k 'ar' = with an arrowhead
    if (k !== 'ar') return '<path d="M' + a + ' ' + b + 'L' + c + ' ' + d + '"' + (k ? ' class="' + k + '"' : '') + '/>';
    var l = Math.hypot(c - a, d - b), u = (c - a) / l * 8, v = (d - b) / l * 8, R = function (n) { return Math.round(n * 10) / 10; };
    return '<path d="M' + a + ' ' + b + 'L' + c + ' ' + d + 'M' + R(c - u + v / 2) + ' ' + R(d - v - u / 2) + 'L' + c + ' ' + d + 'L' + R(c - u - v / 2) + ' ' + R(d - v + u / 2) + '"/>';
  }
  function tx(x, y, t) { return '<text x="' + x + '" y="' + y + '">' + t + '</text>'; }
  function res(x, y, t, up) { return '<path class="w" d="M' + x + ' ' + y + 'h8l3-6 6 12 6-12 6 12 6-12 6 12 3-6h8"/>' + tx(x + 26, up ? y + 24 : y - 12, t); } // 52 wide
  function axes(xl, yl) { return ln(40, 150, 250, 150, 'ar') + ln(40, 150, 40, 14, 'ar') + tx(254, 141, xl) + tx(40, 8, yl); }
  G.jfig = [function (x) { // v-t graph
    var a = x.i(1, 5), b = a + x.i(2, 8), c = b + x.i(1, 5), V = x.i(2, 9) * 4, v = V * ((b - a) + c) / 2, X = function (t) { return 40 + t * 190 / c; };
    return out(fig(270, 176, 'Speed-time graph: from 0 up to ' + V + ' m/s at ' + a + ' s, level until ' + b + ' s, back to 0 at ' + c + ' s', axes('t (s)', 'v (m/s)') + '<path class="b" d="M40 150L' + X(a) + ' 50L' + X(b) + ' 50L' + X(c) + ' 150"/>' + ln(X(a), 50, X(a), 150, 'd') + ln(X(b), 50, X(b), 150, 'd') + ln(40, 50, X(a), 50, 'd') + tx(22, 54, V) + tx(X(a), 168, a) + tx(X(b), 168, b) + tx(X(c) - 4, 168, c)) + 'The graph shows the speed of a car. How far does it go in ' + c + ' s?',
      num(x, v, [V * c, V * (b - a), V * c / 2], un('m')), ['Distance = area under the graph. Here it is a trapezium.', '½ × (' + c + ' + ' + (b - a) + ') × ' + V + ' = <b>' + N(v) + ' m</b>']);
  }, function (x) { // R1 || R2, in series with R3
    var a, b; do { a = x.i(2, 24); b = x.i(2, 24); } while ((a * b) % (a + b)); var p = a * b / (a + b), c = x.i(1, 15), v = p + c;
    return out(fig(270, 120, a + ' ohm and ' + b + ' ohm in parallel, then ' + c + ' ohm in series, between A and B', ln(20, 60, 50, 60) + '<path d="M50 60V30h25M50 60v30h25M127 30h23v60h-23M150 60h30M232 60h18"/>' + res(75, 30, a + ' Ω') + res(75, 90, b + ' Ω', 1) + res(180, 60, c + ' Ω') + tx(12, 52, 'A') + tx(258, 52, 'B')) + 'What is the resistance between A and B?',
      num(x, v, [a + b + c, p, a + b], un('Ω'), 1), ['The two in parallel: ' + a + ' × ' + b + ' ÷ ' + (a + b) + ' = ' + p + ' Ω.', 'Then in series: ' + p + ' + ' + c + ' = <b>' + v + ' Ω</b>']);
  }, function (x) { // blocks pulled on a smooth floor
    var m = x.i(1, 8), M = x.i(1, 8), a = x.i(1, 6), F = (m + M) * a, T = m * a; while (m === M) { M = x.i(1, 8); F = (m + M) * a; }
    return out(fig(270, 110, 'Block of ' + m + ' kg tied by a string to a block of ' + M + ' kg, which is pulled by ' + F + ' N', ln(10, 90, 260, 90) + '<rect x="30" y="50" width="50" height="40"/><rect x="130" y="50" width="50" height="40"/>' + ln(80, 70, 130, 70) + ln(180, 70, 235, 70, 'ar') + tx(55, 75, m + ' kg') + tx(155, 75, M + ' kg') + tx(105, 62, 'T') + tx(215, 60, F + ' N')) + 'The floor is smooth. What is the tension T in the string?',
      num(x, T, [F, M * a, F / 2], un('N'), 1), ['Both move together: a = ' + F + ' ÷ ' + (m + M) + ' = ' + a + ' m/s².', 'Only the string pulls the ' + m + ' kg block: T = ' + m + ' × ' + a + ' = <b>' + T + ' N</b>']);
  }, function (x) { // P-V cycle
    var P = x.i(1, 4), Q = P + x.i(1, 5), V = x.i(1, 4), W = V + x.i(1, 5), v = (Q - P) * (W - V) * 100;
    return out(fig(270, 176, 'P-V diagram: a rectangle from ' + V + ' to ' + W + ' litre and from ' + P + ' to ' + Q + ' times 10 to the 5 pascal', axes('V (L)', 'P (10⁵ Pa)') + '<path class="b" d="M90 120V50H200V120Z"/>' + ln(40, 50, 90, 50, 'd') + ln(40, 120, 90, 120, 'd') + ln(90, 120, 90, 150, 'd') + ln(200, 120, 200, 150, 'd') + '<path class="b" d="M140 43l10 7-10 7"/>' + tx(26, 54, Q) + tx(26, 124, P) + tx(90, 168, V) + tx(200, 168, W)) + 'A gas goes once round this cycle, clockwise. How much work does it do?',
      num(x, v, [v / 10, Q * W * 100, v * 2], un('J')), ['Work in a cycle = area inside the loop.', '(' + Q + ' − ' + P + ') × 10⁵ × (' + W + ' − ' + V + ') × 10⁻³ = <b>' + N(v) + ' J</b>']);
  }, function (x) { // Atwood machine
    var a = x.p([2, 2.5, 5, 6, 4, 1]), r = { 2: [3, 2], 2.5: [5, 3], 5: [3, 1], 6: [4, 1], 4: [7, 3], 1: [11, 9] }[a], k = x.i(1, a === 1 ? 2 : 4), M = r[0] * k, m = r[1] * k;
    return out(fig(270, 170, 'A pulley with ' + M + ' kg hanging on one side and ' + m + ' kg on the other', ln(80, 14, 190, 14) + ln(135, 14, 135, 40) + '<circle cx="135" cy="52" r="24"/>' + ln(111, 52, 111, 110) + ln(159, 52, 159, 90) + '<rect x="88" y="110" width="46" height="34"/><rect x="138" y="90" width="42" height="28"/>' + tx(111, 132, M + ' kg') + tx(159, 109, m + ' kg')) + 'The pulley and the string are light and smooth. What is the acceleration of the blocks? (g = 10 m/s²)',
      num(x, a, [10, 10 * m / M, a * 2, a + 1, a / 2], un('m/s²'), 1), ['a = (M − m)g ÷ (M + m).', '(' + M + ' − ' + m + ') × 10 ÷ ' + (M + m) + ' = <b>' + a + ' m/s²</b>']);
  }, function (x) { // force-displacement graph
    var d = x.i(2, 10), e = d + x.i(2, 10), F = x.i(1, 12) * 2, v = F * d + F * (e - d) / 2, X = function (t) { return 40 + t * 190 / e; };
    return out(fig(270, 176, 'Force-displacement graph: ' + F + ' N up to ' + d + ' m, then falling to 0 at ' + e + ' m', axes('s (m)', 'F (N)') + '<path class="b" d="M40 50H' + X(d) + 'L' + X(e) + ' 150"/>' + ln(X(d), 50, X(d), 150, 'd') + tx(24, 54, F) + tx(X(d), 168, d) + tx(X(e) - 4, 168, e)) + 'The graph shows the force on a box as it moves. How much work is done in ' + e + ' m?',
      num(x, v, [F * e, F * d, F * e / 2], un('J')), ['Work = area under the graph: a rectangle and a triangle.', F + ' × ' + d + ' + ½ × ' + (e - d) + ' × ' + F + ' = <b>' + N(v) + ' J</b>']);
  }, function (x) { // Wheatstone bridge
    var p = x.i(1, 6), q = x.i(1, 6), k = x.i(2, 6), R, v; while (p === q) q = x.i(1, 6); R = p * k; v = q * k; p *= 2; q *= 2;
    return out(fig(270, 180, 'Wheatstone bridge: arms ' + p + ' and ' + q + ' ohm on top, ' + R + ' ohm and X below; the galvanometer shows zero', '<path d="M30 90L135 20L240 90L135 160Z"/>' + ln(135, 20, 135, 74) + ln(135, 106, 135, 160) + '<circle cx="135" cy="90" r="16" class="f"/>' + tx(135, 95, 'G') + tx(66, 46, p + ' Ω') + tx(206, 46, q + ' Ω') + tx(66, 144, R + ' Ω') + tx(206, 144, 'X')) + 'The galvanometer G shows no current. What is X?',
      num(x, v, [R, p * R / q, v * 2], un('Ω'), 1), ['Balanced bridge: ' + p + ' ÷ ' + q + ' = ' + R + ' ÷ X.', 'X = ' + R + ' × ' + q + ' ÷ ' + p + ' = <b>' + v + ' Ω</b>']);
  }, function (x) { // smooth incline
    var m = x.i(2, 20), th = x.p([30, 37, 53]), s = { 30: .5, 37: .6, 53: .8 }[th], v = Math.round(m * 10 * s * 10) / 10;
    return out(fig(270, 150, 'A block of ' + m + ' kg on a smooth slope of ' + th + ' degrees, held by a rope along the slope', '<path d="M20 130H250L250 40Z"/><g transform="translate(140 83) rotate(-21)"><rect x="-25" y="-36" width="50" height="34"/>' + ln(25, -19, 78, -19, 'ar') + '</g>' + tx(134, 70, m + ' kg') + tx(62, 126, th + '°') + tx(200, 34, 'F')) + 'The slope is smooth. What force F along the slope just holds the block? (g = 10 m/s²' + (th === 30 ? '' : ', sin ' + th + '° = ' + s) + ')',
      num(x, v, [m * 10, Math.round(m * 10 * (s === .5 ? .8 : 1.4 - s) * 10) / 10, v / 2], un('N'), 5), ['F = mg sin θ.', m + ' × 10 × ' + s + ' = <b>' + N(v) + ' N</b>']);
  }, function (x) { // capacitors: series pair in parallel with one
    var a, b; do { a = x.i(2, 24); b = x.i(2, 24); } while ((a * b) % (a + b)); var p = a * b / (a + b), c = x.i(1, 12), v = p + c, cap = function (X, y, t) { return ln(X - 4, y - 11, X - 4, y + 11, 'w') + ln(X + 4, y - 11, X + 4, y + 11, 'w') + tx(X, y - 17, t); };
    return out(fig(270, 150, a + ' and ' + b + ' microfarad in series; this pair is in parallel with ' + c + ' microfarad', '<path d="M15 80H45V45H91M99 45H171M179 45H225V80H255M45 80V120H131M139 120H225V80"/>' + cap(95, 45, a + ' μF') + cap(175, 45, b + ' μF') + cap(135, 120, c + ' μF') + tx(12, 72, 'A') + tx(258, 72, 'B')) + 'What is the capacitance between A and B?',
      num(x, v, [a + b + c, p, Math.abs(a + b - c)], un('μF'), 1), ['The two in series: ' + a + ' × ' + b + ' ÷ ' + (a + b) + ' = ' + p + ' μF.', 'Then in parallel: ' + p + ' + ' + c + ' = <b>' + v + ' μF</b>']);
  }];
  G.jphy = [function (x) { // ballistic block
    var m = x.p([10, 20, 25, 40, 50]), V = x.p([1, 2, 3, 4, 5]), M = x.p([.99, 1.98, 2.975, 1.96, 1.95]), t = m / 1000 + M, u = V * t / (m / 1000), k = 0; while ((u !== Math.round(u) || u > 1000) && k++ < 300) { m = x.p([10, 20, 25, 40, 50]); M = x.p([1000, 2000, 3000]) - m; M = M / 1000; t = m / 1000 + M; u = Math.round(V * t / (m / 1000) * 1e6) / 1e6; V = x.p([1, 2, 3, 4, 5]); }
    u = Math.round(V * t / (m / 1000)); M = Math.round((t - m / 1000) * 1000) / 1000; var h = V * V / 20 * 100;
    return out('A bullet of ' + m + ' g moving at ' + N(u) + ' m/s sticks in a hanging block of ' + M + ' kg. How high does the block rise? (g = 10 m/s²)', num(x, h, [h * 2, h / 2, V * 10], un('cm')), ['Momentum: ' + m / 1000 + ' × ' + N(u) + ' = ' + N(t) + ' × V, so V = ' + V + ' m/s.', 'Energy after the hit: h = V² ÷ 2g = ' + V * V + ' ÷ 20 m = <b>' + N(h) + ' cm</b>']);
  }, function (x) { // rough incline
    var z = x.p([[.25, 4, 2], [.5, 2, 1]]), k = x.i(1, 6), s = z[2] * k * k, v = z[1] === 4 ? 4 * k : 2 * k;
    return out('A block slides from rest down a slope of 37°. The coefficient of friction is ' + z[0] + '. What is its speed after ' + s + ' m? (g = 10 m/s², sin 37° = 0.6, cos 37° = 0.8)', num(x, v, [v * 2, v / 2, v + 3], un('m/s'), 1), ['a = g(sin θ − μ cos θ) = 10 × (0.6 − ' + z[0] + ' × 0.8) = ' + z[1] + ' m/s².', 'v² = 2as = 2 × ' + z[1] + ' × ' + s + ' = ' + v * v + ', so v = <b>' + v + ' m/s</b>']);
  }, function (x) { // table and hanging block with friction
    var M, m, u, a, T, k = 0; do { M = x.i(1, 9); m = x.i(1, 9); u = x.p([.1, .2, .3, .4, .5]); a = 10 * (m - u * M) / (m + M); } while ((a < .5 || Math.abs(a * 2 - Math.round(a * 2)) > 1e-9) && k++ < 900); if (k > 899) { M = 4; m = 6; u = .5; } a = Math.round(20 * (m - u * M) / (m + M)) / 2; T = Math.round(m * (10 - a) * 10) / 10;
    return out('A block of ' + M + ' kg on a table (coefficient of friction ' + u + ') is joined by a string over a smooth pulley to a hanging block of ' + m + ' kg. What is the tension in the string? (g = 10 m/s²)', num(x, T, [m * 10, Math.round(M * a * 10) / 10, Math.round(u * M * 10 * 10) / 10, T + 5], un('N'), 2), ['a = (mg − μMg) ÷ (M + m) = (' + m * 10 + ' − ' + Math.round(u * M * 100) / 10 + ') ÷ ' + (M + m) + ' = ' + a + ' m/s².', 'For the hanging block: T = ' + m + ' × (10 − ' + a + ') = <b>' + N(T) + ' N</b>']);
  }, function (x) { // sharing of charge: heat lost
    var a = x.i(1, 6), b = x.i(1, 6), k = x.i(1, 4), V, h; while (gcd(a, b) > 1) b = x.i(1, 6); V = 20 * k; var A = a * (a + b), B = b * (a + b); h = A * B / (A + B) * V * V / 2 / 1000;
    return out('A capacitor of ' + A + ' μF is charged to ' + V + ' V. It is then taken off the battery and joined to an uncharged capacitor of ' + B + ' μF. How much energy is lost as heat?', num(x, h, [A * V * V / 2000, h * 2, h / 2], un('mJ'), h % 1 ? .1 : 1), ['Energy lost = ½ × C₁C₂ ÷ (C₁ + C₂) × V².', '½ × ' + a * b * (a + b) + ' × 10⁻⁶ × ' + N(V * V) + ' J = <b>' + N(h) + ' mJ</b>']);
  }, function (x) { // adiabatic
    var mono = x.b(), k = x.i(1, 9), r = mono ? x.p([8, 27]) : 32, d = mono ? Math.round(Math.pow(r, 2 / 3)) : 4, T = 100 * k * d, v = 100 * k;
    return out('A ' + (mono ? 'monatomic (γ = 5/3)' : 'diatomic (γ = 7/5)') + ' ideal gas at ' + N(T) + ' K expands adiabatically to ' + r + ' times its volume. What is its temperature now?', num(x, v, [T / r, T, T / 2], un('K')), ['TV^(γ − 1) is constant, and γ − 1 = ' + (mono ? '2/3' : '2/5') + '.', r + '^(' + (mono ? '2/3' : '2/5') + ') = ' + d + ', so T = ' + N(T) + ' ÷ ' + d + ' = <b>' + N(v) + ' K</b>']);
  }, function (x) { // two cells in parallel
    var a, b, E, F, v; do { a = x.i(1, 4); b = x.i(1, 4); E = x.i(2, 12); F = x.i(2, 12); v = (E * b + F * a) / (a + b); } while (v !== Math.round(v) || E === F);
    return out('A cell of ' + E + ' V with internal resistance ' + a + ' Ω and a cell of ' + F + ' V with internal resistance ' + b + ' Ω are joined in parallel, positive ends together. What is the EMF of the pair?', num(x, v, [E + F, Math.abs(E - F), (E + F) / 2], un('V'), 1), ['E = (E₁r₂ + E₂r₁) ÷ (r₁ + r₂).', '(' + E * b + ' + ' + F * a + ') ÷ ' + (a + b) + ' = <b>' + v + ' V</b>']);
  }, function (x) { // rolling sphere
    var n = x.i(2, 20), h = Math.round(7 * n * n) / 100;
    return out('A solid sphere rolls down from a height of ' + h + ' m without slipping, starting from rest. What is its speed at the bottom? (g = 10 m/s²)', num(x, n, [Math.round(n * 1.18), n * 2, n / 2], un('m/s'), 1), ['mgh = ½mv² + ½Iω² = (7/10)mv², because I = (2/5)mr².', 'v² = 10gh ÷ 7 = ' + n * n + ', so v = <b>' + n + ' m/s</b>']);
  }, function (x) { // nuclear: energy per reaction in terms of BE per nucleon
    var A = x.p([200, 220, 236, 240]), a = x.p([7.5, 7.6, 7.4]), b = x.p([8.4, 8.5, 8.6]), v = Math.round(A * (b - a) * 10) / 10;
    return out('A nucleus of mass number ' + A + ' has a binding energy of ' + a + ' MeV per nucleon. It splits into two nuclei with ' + b + ' MeV per nucleon. How much energy comes out?', num(x, v, [Math.round((b - a) * 10) / 10, v / 2, Math.round(A * a)], un('MeV'), 10), ['Energy = increase in the total binding energy.', A + ' × (' + b + ' − ' + a + ') = <b>' + N(v) + ' MeV</b>']);
  }];
  var SUPN = function (n) { return String(n).split('').map(function (c) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]; }).join(''); };
  G.jche = [function (x) { // Nernst
    var n = 2, E = x.p([['Zn', 'Cu', 1.1], ['Ni', 'Cu', .59], ['Fe', 'Cu', .78], ['Zn', 'Ni', .51], ['Zn', 'Fe', .32]]), k = x.i(1, 3), up = x.b(), v = Math.round((E[2] - (up ? 1 : -1) * .03 * k) * 100) / 100;
    var c = up ? ['1', String(Math.pow(10, -k).toFixed(k))] : [String(Math.pow(10, -k).toFixed(k)), '1'];
    return out('The cell ' + E[0] + ' | ' + E[0] + '²⁺ (' + c[0] + ' M) || ' + E[1] + '²⁺ (' + c[1] + ' M) | ' + E[1] + ' has E° = ' + E[2] + ' V. What is its EMF? (2.303RT/F = 0.06 V)', num(x, v, [E[2], Math.round((2 * E[2] - v) * 100) / 100, Math.round((E[2] - (up ? 1 : -1) * .06 * k) * 100) / 100], un('V'), .02), ['E = E° − (0.06 ÷ 2) log ([' + E[0] + '²⁺] ÷ [' + E[1] + '²⁺]).', E[2] + (up ? ' − ' : ' + ') + '0.03 × ' + k + ' = <b>' + N(v) + ' V</b>']);
  }, function (x) { // mixing acid and base
    var p = x.i(1, 2), ac = x.b(), V = x.p([50, 100, 200, 250]), M = x.p([.1, .2, .3, .4, .5]), d = 2 * Math.pow(10, -p), a = Math.round((M + d) * 1000) / 1000, v = ac ? p : 14 - p;
    return out('Equal volumes of ' + (ac ? a : M) + ' M HCl and ' + (ac ? M : a) + ' M NaOH are mixed. What is the pH of the mixture at 25 °C?', num(x, v, [14 - v, 7, v + (ac ? 2 : -2)], N, 1), ['Left over: (' + a + ' − ' + M + ') ÷ 2 = ' + Math.pow(10, -p).toFixed(p) + ' M of ' + (ac ? 'H⁺' : 'OH⁻') + '.', (ac ? 'pH = −log [H⁺]' : 'pOH = ' + p + ', and pH = 14 − ' + p) + ' = <b>' + v + '</b>']);
  }, function (x) { // weak acid
    var a = x.i(4, 9), c = x.i(1, 3), v = (a + c) / 2;
    return out('A weak acid has K<sub>a</sub> = 1 × 10⁻' + SUPN(a) + '. What is the pH of its ' + Math.pow(10, -c).toFixed(c) + ' M solution?', num(x, v, [a + c, a, c, Math.abs(a - c) / 2, v + 1], N, .5), ['[H⁺] = √(K<sub>a</sub> × c) = √(10⁻' + SUPN(a) + ' × 10⁻' + SUPN(c) + ').', 'pH = (' + a + ' + ' + c + ') ÷ 2 = <b>' + v + '</b>']);
  }, function (x) { // common ion
    var z = x.p([['AgCl', 10, 'NaCl'], ['AgBr', 13, 'KBr'], ['AgI', 16, 'KI'], ['BaSO₄', 10, 'Na₂SO₄']]), c = x.i(1, 3), e = z[1] - c, f = function (n) { return '10⁻' + SUPN(n) + ' M'; };
    return { q: 'K<sub>sp</sub> of ' + z[0] + ' is 1 × 10⁻' + SUPN(z[1]) + '. What is its solubility in ' + Math.pow(10, -c).toFixed(c) + ' M ' + z[2] + '?', a: f(e), w: [f(z[1]), f(z[1] + c), f(e - 2)], s: ['The common ion is already ' + Math.pow(10, -c).toFixed(c) + ' M.', 's = K<sub>sp</sub> ÷ 10⁻' + SUPN(c) + ' = <b>' + f(e) + '</b>'] };
  }, function (x) { // enthalpy of combustion
    var z = x.p([['methane, CH₄', -75, 1, 2], ['ethane, C₂H₆', -85, 2, 3], ['ethene, C₂H₄', 52, 2, 2], ['ethyne, C₂H₂', 227, 2, 1], ['propane, C₃H₈', -104, 3, 4], ['benzene, C₆H₆', 49, 6, 3], ['methanol, CH₃OH', -239, 1, 2], ['ethanol, C₂H₅OH', -278, 2, 3]]), v = 393 * z[2] + 286 * z[3] + z[1];
    return out('ΔH<sub>f</sub> of CO₂ is −393 kJ/mol, of H₂O (liquid) is −286 kJ/mol and of ' + z[0] + ' is ' + (z[1] > 0 ? '+' : '−') + Math.abs(z[1]) + ' kJ/mol. How much heat is given out when 1 mole of it burns completely?', num(x, v, [393 * z[2] + 286 * z[3], v - 2 * z[1], 393 + 286], un('kJ'), 50), ['One mole gives ' + z[2] + ' CO₂ and ' + z[3] + ' H₂O.', 'ΔH = products − reactants, so the heat given out is ' + z[2] + ' × 393 + ' + z[3] + ' × 286' + (z[1] > 0 ? ' + ' : ' − ') + Math.abs(z[1]) + ' = <b>' + N(v) + ' kJ</b>']);
  }, function (x) { // van 't Hoff
    var z = x.p([['NaCl', 2], ['KCl', 2], ['CaCl₂', 3], ['K₂SO₄', 3], ['AlCl₃', 4]]), m = x.p([.1, .2, .25, .5, 1]), v = Math.round(z[1] * 1.86 * m * 1000) / 1000, k = 0; while (Math.abs(v * 100 - Math.round(v * 100)) > 1e-9 && k++ < 50) { m = x.p([.5, 1]); v = Math.round(z[1] * 1.86 * m * 1000) / 1000; }
    return out('A ' + m + ' molal solution of ' + z[0] + ' in water breaks up fully into ions. By how much does its freezing point fall? (K<sub>f</sub> = 1.86 K kg/mol)', num(x, v, [1.86 * m, v * 2, v / 2, v + 1.86], un('K'), .1), ['Each unit of ' + z[0] + ' gives i = ' + z[1] + ' ions.', 'Fall = i × K<sub>f</sub> × m = ' + z[1] + ' × 1.86 × ' + m + ' = <b>' + N(v) + ' K</b>']);
  }, function (x) { // current and time
    var z = x.p([['silver', 'Ag⁺', 108, 1], ['copper', 'Cu²⁺', 64, 2], ['aluminium', 'Al³⁺', 27, 3], ['gold', 'Au³⁺', 197, 3]]), I = x.p([9.65, 19.3, 4.825, 1.93]), f = x.p([.1, .2, .3, .5, .6]), t = Math.round(f * 96500 / I), v = Math.round(z[2] * f / z[3] * 100) / 100;
    return out('A current of ' + I + ' A is passed for ' + N(t) + ' s through a solution of ' + z[1] + '. How many grams of ' + z[0] + ' are deposited? (atomic mass ' + z[2] + ')', num(x, v, [Math.round(z[2] * f * 100) / 100, v * 2, v / 2, v + 3, v + 5], un('g'), v % 1 ? .1 : 1), ['Charge = ' + I + ' × ' + N(t) + ' = ' + N(f * 96500) + ' C = ' + f + ' faraday.', 'Mass = ' + z[2] + ' ÷ ' + z[3] + ' × ' + f + ' = <b>' + N(v) + ' g</b>']);
  }, function (x) { // Kc of HI
    var z = x.p([[1, 2, 4], [4, 5, 64], [3, 5, 9], [3, 4, 36], [2, 3, 16]]), a = z[1] * x.i(1, 5), h = 2 * a * z[0] / z[1];
    return out(a + ' mol of H₂ and ' + a + ' mol of I₂ are heated in a closed vessel. At equilibrium there are ' + h + ' mol of HI. What is K<sub>c</sub> for H₂ + I₂ ⇌ 2HI?', num(x, z[2], [Math.sqrt(z[2]), z[2] * 2, z[2] + 1], N, 1), ['HI: ' + h + ', so H₂ and I₂ left: ' + a + ' − ' + h / 2 + ' = ' + (a - h / 2) + ' mol each.', 'K<sub>c</sub> = [HI]² ÷ ([H₂][I₂]) = ' + h + '² ÷ ' + (a - h / 2) + '² = <b>' + z[2] + '</b>']);
  }, function (x) { // doubling rate
    var n = x.i(2, 7), t = x.i(1, 4) * 10, v = Math.pow(2, n);
    return out('The rate of a reaction doubles for every rise of 10 °C. How many times as fast is it at ' + (t + 10 * n) + ' °C as at ' + t + ' °C?', num(x, v, [2 * n, v / 2, v * 2]), ['The rise is ' + 10 * n + ' °C, which is ' + n + ' steps of 10 °C.', '2' + SUPN(n) + ' = <b>' + v + '</b>']);
  }];
  G.jmat = [function (x) { // Cayley-Hamilton
    var a = x.i(1, 7), b = x.i(1, 6), c = x.i(1, 6), d = x.i(1, 7), t = a + d, D = a * d - b * c, k = 0; while (t - D < 1 && k++ < 99) { a = x.i(1, 7); b = x.i(1, 6); c = x.i(1, 6); d = x.i(1, 7); t = a + d; D = a * d - b * c; } var v = t - D;
    return out('A is the matrix with rows (' + a + ', ' + b + ') and (' + c + ', ' + d + '), and A² = pA + qI. What is p + q?', num(x, v, [t + D, t, Math.abs(D)], N, 1), ['Every 2 × 2 matrix satisfies A² − (trace)A + (determinant)I = 0.', 'p = ' + t + ' and q = ' + sg(-D) + ', so p + q = <b>' + v + '</b>']);
  }, function (x) { // sum r(r+1)
    var n = x.i(6, 30), v = n * (n + 1) * (n + 2) / 3;
    return out('What is 1·2 + 2·3 + 3·4 + … + ' + n + '·' + (n + 1) + '?', num(x, v, [v * 3, n * (n + 1) / 2, n * (n + 1) * (2 * n + 1) / 6]), ['The sum of r(r + 1) from 1 to n is n(n + 1)(n + 2) ÷ 3.', n + ' × ' + (n + 1) + ' × ' + (n + 2) + ' ÷ 3 = <b>' + N(v) + '</b>']);
  }, function (x) { // no two women together
    var m = x.i(3, 5), w = x.i(2, 3), F = function (n) { return n < 2 ? 1 : n * F(n - 1); }, P = F(m + 1) / F(m + 1 - w), v = F(m) * P;
    return out('In how many ways can ' + m + ' men and ' + w + ' women stand in a row so that no two women are together?', num(x, v, [F(m + w), F(m) * F(w), v / 2]), ['First the men: ' + m + '! = ' + F(m) + ' ways. They leave ' + (m + 1) + ' gaps.', 'The women take ' + w + ' of the gaps in order: ' + P + ' ways. ' + F(m) + ' × ' + P + ' = <b>' + N(v) + '</b>']);
  }, function (x) { // greatest integer
    var n = x.i(3, 20), v = n * (n - 1) / 2;
    return out('[x] is the greatest integer not more than x. What is the integral of [x] from x = 0 to x = ' + n + '?', num(x, v, [n * n / 2, n * (n + 1) / 2, v + n * 2], N, 1), ['Between r and r + 1, [x] = r. So the integral is 0 + 1 + 2 + … + ' + (n - 1) + '.', n - 1 + ' × ' + n + ' ÷ 2 = <b>' + v + '</b>']);
  }, function (x) { // |x - a|
    var a = x.i(1, 8), b = a + x.i(1, 8), v = (a * a + (b - a) * (b - a)) / 2;
    return out('What is the integral of |x − ' + a + '| from x = 0 to x = ' + b + '?', num(x, v, [Math.abs(b * b / 2 - a * b), a * a + (b - a) * (b - a), b * b / 2], N, 1), ['The graph makes two triangles with the x-axis, of base ' + a + ' and ' + (b - a) + '.', '½ × ' + a + '² + ½ × ' + (b - a) + '² = <b>' + N(v) + '</b>']);
  }, function (x) { // chord
    var t = x.p([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [6, 8, 10], [8, 6, 10], [8, 15, 17]]), l = x.p([[3, 4, 5], [4, 3, 5]]), c = t[0] * l[2], v = 2 * t[1];
    return out('How long is the chord that the circle x² + y² = ' + t[2] * t[2] + ' cuts on the line ' + l[0] + 'x + ' + l[1] + 'y = ' + c + '?', num(x, v, [t[1], 2 * t[0], 2 * t[2]], N, 2), ['The line is ' + c + ' ÷ 5 = ' + t[0] + ' from the centre, and the radius is ' + t[2] + '.', 'Chord = 2√(' + t[2] + '² − ' + t[0] + '²) = <b>' + v + '</b>']);
  }, function (x) { // box product
    var m, d; do { m = [0, 1, 2].map(function () { return [x.i(-3, 4) || 1, x.i(-3, 4) || 2, x.i(-3, 4) || 1]; }); d = m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]); } while (Math.abs(d) < 3 || Math.abs(d) > 60); var v = Math.abs(d), s = function (l) { return co(l[0], 'i') + pl(l[1], 'j') + pl(l[2], 'k'); };
    return out('What is the volume of the parallelepiped whose sides are ' + s(m[0]) + ', ' + s(m[1]) + ' and ' + s(m[2]) + '?', num(x, v, [v * 2, v + 2, v / 2], N, 1), ['Volume = |a · (b × c)|, which is the determinant of the three rows.', 'The determinant is ' + sg(d) + ', so the volume is <b>' + v + '</b>']);
  }, function (x) { // binomial probability
    var n = x.i(3, 7), k = x.i(1, n - 1), c = C(n, k);
    return frq(x, 'A fair coin is tossed ' + n + ' times. What is the probability of exactly ' + k + (k === 1 ? ' head?' : ' heads?'), c, Math.pow(2, n), [[k, n], [1, Math.pow(2, n)], [c, 2 * n], [1, 2]], ['There are 2' + SUPN(n) + ' = ' + Math.pow(2, n) + ' equally likely results, and C(' + n + ', ' + k + ') = ' + c + ' of them fit.', c + ' ÷ ' + Math.pow(2, n) + ' = <b>' + fr(c, Math.pow(2, n)) + '</b>']);
  }, function (x) { // rectangle in ellipse
    var a = x.i(3, 12), b = x.i(2, a - 1), v = 2 * a * b;
    return out('What is the largest area of a rectangle that fits inside the ellipse x²/' + a * a + ' + y²/' + b * b + ' = 1?', num(x, v, [a * b, 4 * a * b, a * a + b * b], N, 2), ['Take a corner at (' + a + ' cos θ, ' + b + ' sin θ). The area is 4 × ' + a + ' × ' + b + ' sin θ cos θ = ' + v + ' sin 2θ.', 'sin 2θ is at most 1, so the largest area is <b>' + v + '</b>']);
  }, function (x) { // a sin + b cos + c
    var t = x.p([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [7, 24, 25], [9, 12, 15]]), c = x.i(1, 12), v = t[2] + c;
    return out('What is the greatest value of ' + t[0] + ' sin x + ' + t[1] + ' cos x + ' + c + '?', num(x, v, [t[0] + t[1] + c, t[2], t[1] + c], N, 1), ['a sin x + b cos x is at most √(a² + b²) = √(' + t[0] + '² + ' + t[1] + '²) = ' + t[2] + '.', t[2] + ' + ' + c + ' = <b>' + v + '</b>']);
  }, function (x) { // tangent to a parabola
    var m = x.i(1, 5), c = x.i(1, 8), a = m * c;
    return out('The line y = ' + co(m, 'x') + ' + c touches the parabola y² = ' + 4 * a + 'x. What is c?', num(x, c, [a, a * m, c + m], N, 1), ['For y² = 4ax, the line y = mx + c is a tangent when c = a ÷ m.', 'a = ' + a + ', so c = ' + a + ' ÷ ' + m + ' = <b>' + c + '</b>']);
  }];

  /* ---------- MBA entrance level: quant with two or three ideas in one problem ---------- */
  var FACT = function (n) { return n < 2 ? 1 : n * FACT(n - 1); };
  G.catq = [function (x) { // mark up, two discounts
    var m = x.p([20, 25, 40, 50, 60, 75, 80]), a = x.p([10, 20, 25]), b = x.p([5, 10, 20]), v = Math.round(((100 + m) * (100 - a) * (100 - b) / 1e4 - 100) * 100) / 100, k = 0; while ((v < 2) && k++ < 99) { m = x.p([40, 50, 60, 75, 80, 100]); a = x.p([10, 20]); b = x.p([5, 10]); v = Math.round(((100 + m) * (100 - a) * (100 - b) / 1e4 - 100) * 100) / 100; }
    return out('A trader marks his goods ' + m + '% above cost. He gives a discount of ' + a + '% and then a further ' + b + '% for cash. What is his profit?', num(x, v, [m - a - b, m - a, v + 5, v + 10], function (n) { return N(n) + '%'; }, 1), ['Take the cost as 100. The marked price is ' + (100 + m) + '.', (100 + m) + ' × ' + (100 - a) / 100 + ' × ' + (100 - b) / 100 + ' = ' + (100 + v) + ', so the profit is <b>' + N(v) + '%</b>']);
  }, function (x) { // replacement twice
    var z = x.p([[10, 100], [5, 25], [4, 16], [10, 50], [5, 50], [4, 32], [10, 200], [5, 75]]), n = z[0], V = z[1], t = V / n, v = V * (n - 1) * (n - 1) / n / n;
    return out('A vessel holds ' + V + ' litres of milk. ' + t + ' litres are taken out and replaced with water, and this is done once more. How much milk is left?', num(x, v, [V - 2 * t, V - t, V * (n - 1) / n - 1], un('litres'), 1), ['Each time, ' + (n - 1) + '/' + n + ' of the milk stays.', V + ' × ' + (n - 1) + '/' + n + ' × ' + (n - 1) + '/' + n + ' = <b>' + N(v) + ' litres</b>']);
  }, function (x) { // three workers, one leaves
    var a, b, c, d, v, k = 0; do { a = x.p([10, 12, 15, 18, 20, 24, 30]); b = x.p([12, 15, 20, 24, 30, 36, 40]); d = x.i(2, 6); v = (1 - d * (1 / a + 1 / b)) * b; } while ((a === b || v < 2 || Math.abs(v - Math.round(v)) > 1e-9) && k++ < 2000); if (k > 1999) { a = 20; b = 30; d = 6; v = 15; } v = Math.round(v);
    return out('A can finish a job in ' + a + ' days and B in ' + b + ' days. They start together, but A leaves after ' + d + ' days. How many more days does B need to finish?', num(x, v, [v + d, b - d, Math.round(a * b / (a + b))], un('days')), ['In ' + d + ' days they do ' + d + ' × (1/' + a + ' + 1/' + b + ') = ' + fr(d * (a + b), a * b) + ' of the job.', 'B does the other ' + fr(a * b - d * (a + b), a * b) + ' at 1/' + b + ' a day: <b>' + v + ' days</b>']);
  }, function (x) { // boat
    var u = x.i(6, 20), w = x.i(1, 5), k = x.i(1, 4), D = (u * u - w * w) * k / x.p([1, 1, 1]), t = D / (u + w) + D / (u - w);
    return out('A boat goes ' + N(D) + ' km down a river and comes back in ' + N(t) + ' hours in all. The river flows at ' + w + ' km/h. What is the speed of the boat in still water?', num(x, u, [u + w, u - w, Math.round(2 * D / t) + 2], un('km/h')), ['If the speed is v, then ' + N(D) + '/(v + ' + w + ') + ' + N(D) + '/(v − ' + w + ') = ' + N(t) + '.', 'v = ' + u + ' fits: ' + N(D / (u + w)) + ' + ' + N(D / (u - w)) + ' = ' + N(t) + ', so the speed is <b>' + u + ' km/h</b>']);
  }, function (x) { // number of factors
    var a = x.i(2, 6), b = x.i(1, 4), c = x.i(1, 2), n = Math.pow(2, a) * Math.pow(3, b) * Math.pow(5, c), v = a * (b + 1) * (c + 1);
    return out('How many factors of ' + N(n) + ' are even?', num(x, v, [(a + 1) * (b + 1) * (c + 1), (b + 1) * (c + 1), v + 2]), [N(n) + ' = 2' + SUPN(a) + ' × 3' + SUPN(b) + ' × 5' + SUPN(c) + '.', 'An even factor needs at least one 2: ' + a + ' × ' + (b + 1) + ' × ' + (c + 1) + ' = <b>' + v + '</b>']);
  }, function (x) { // trailing zeros
    var n = x.i(30, 320), v = 0, p = 5, s = []; while (p <= n) { s.push(Math.floor(n / p)); v += Math.floor(n / p); p *= 5; }
    return out('How many zeros are there at the end of ' + n + '! (' + n + ' factorial)?', num(x, v, [Math.floor(n / 5), Math.floor(n / 10), v + 1]), ['Each zero needs a 5, and there are more than enough 2s.', 'Count the multiples of 5, 25, 125 and so on: ' + s.join(' + ') + ' = <b>' + v + '</b>']);
  }, function (x) { // remainder of a power
    var m = x.p([7, 9, 11, 13]), a = x.i(2, m - 1), e = x.i(20, 200), v = 1, o = 1, t; while (m === 9 && a % 3 === 0) a = x.i(2, 8); t = a; while (t !== 1) { t = t * a % m; o++; } for (var i = 0; i < e; i++) v = v * a % m; var r = e % o;
    return { q: 'What is the remainder when ' + a + '^' + e + ' (' + a + ' to the power ' + e + ') is divided by ' + m + '?', a: String(v), w: x.sh(Array.apply(null, Array(m)).map(function (_, i) { return i; }).filter(function (i) { return i !== v; })).slice(0, 3).map(String), s: ['The powers of ' + a + ' leave remainders that repeat every ' + o + ', because ' + a + '^' + o + ' leaves 1.', e + ' = ' + o + ' × ' + (e - r) / o + ' + ' + r + ', so the answer is the remainder of ' + a + '^' + r + ', which is <b>' + v + '</b>'] };
  }, function (x) { // logs
    var b = x.p([2, 3, 5]), a = x.i(1, 3), k = x.i(1, b === 2 ? 4 : 2), X = Math.pow(b, a) + 0, d = X * (Math.pow(b, k) - 1), P = X * (X + d), n = Math.round(Math.log(P) / Math.log(b));
    return out('If log<sub>' + b + '</sub> x + log<sub>' + b + '</sub> (x + ' + d + ') = ' + n + ', what is x?', num(x, X, [X + d, X * b, n, X + 1]), ['Add the logs: x(x + ' + d + ') = ' + b + '^' + n + ' = ' + N(P) + '.', X + ' × ' + (X + d) + ' = ' + N(P) + ', and x must be positive, so x = <b>' + X + '</b>']);
  }, function (x) { // sum of integers divisible by one not other
    var a = x.p([3, 4, 6, 7, 8, 9]), n = x.p([100, 200, 300, 500]), k = Math.floor(n / a), b = x.p([2, 5]); while (gcd(a, b) > 1) { a = x.p([3, 7, 9]); k = Math.floor(n / a); } var j = Math.floor(n / (a * b)), v = k - j;
    return out('How many whole numbers from 1 to ' + n + ' are divisible by ' + a + ' but not by ' + b + '?', num(x, v, [k, j, v + j + 1, v - 3]), ['Divisible by ' + a + ': ' + k + '. Divisible by both ' + a + ' and ' + b + ', so by ' + a * b + ': ' + j + '.', k + ' − ' + j + ' = <b>' + v + '</b>']);
  }, function (x) { // inradius of right triangle
    var t = x.p([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]]), k = x.i(1, 4), a = t[0] * k, b = t[1] * k, c = t[2] * k, v = (a + b - c) / 2;
    return out('The two shorter sides of a right-angled triangle are ' + a + ' cm and ' + b + ' cm. What is the radius of the circle that touches all three sides?', num(x, v, [c / 2, v * 2, v + 1], un('cm'), 1), ['The longest side is √(' + a + '² + ' + b + '²) = ' + c + ' cm.', 'Radius = (' + a + ' + ' + b + ' − ' + c + ') ÷ 2 = <b>' + v + ' cm</b>']);
  }, function (x) { // common tangent
    var t = x.p([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [7, 24, 25], [4, 3, 5], [9, 12, 15]]), r = x.i(1, 6), R1 = r + t[0], v = t[1];
    return out('Two circles have radii ' + R1 + ' cm and ' + r + ' cm. Their centres are ' + t[2] + ' cm apart. How long is a direct common tangent?', num(x, v, [t[2], R1 + r, v + 2], un('cm')), ['Length² = (distance between centres)² − (difference of radii)².', '√(' + t[2] + '² − ' + t[0] + '²) = <b>' + v + ' cm</b>']);
  }, function (x) { // digits
    var d = x.i(5, 7), e = x.i(3, 4), odd = Math.ceil(d / 2), v = odd; for (var i = 1; i < e; i++) v *= d - i;
    return out('How many ' + e + '-digit odd numbers can be made from the digits 1 to ' + d + ', with no digit used twice?', num(x, v, [v * 2, FACT(d) / FACT(d - e), v / odd * (d - odd)]), ['The last digit must be odd: ' + odd + ' choices.', 'Fill the other places from the ' + (d - 1) + ' digits left: ' + odd + ' × ' + Array.apply(null, Array(e - 1)).map(function (_, i) { return d - 1 - i; }).join(' × ') + ' = <b>' + N(v) + '</b>']);
  }, function (x) { // alligation
    var a = x.i(30, 60), d1 = x.i(2, 8), d2 = x.i(2, 8), m = a + d1, b = m + d2, g = gcd(d1, d2), k = x.i(2, 6), q1 = d2 / g * k, q2 = d1 / g * k;
    return out('Tea at ₹' + a + ' a kg is mixed with tea at ₹' + b + ' a kg, and the mixture costs ₹' + m + ' a kg. How many kg of the cheaper tea go with ' + q2 + ' kg of the dearer tea?', num(x, q1, [q1 + q2, q2 === q1 ? q1 * 3 : q2, q1 + 1], un('kg')), ['Cheaper : dearer = (' + b + ' − ' + m + ') : (' + m + ' − ' + a + ') = ' + d2 / g + ' : ' + d1 / g + '.', q2 + ' ÷ ' + d1 / g + ' × ' + d2 / g + ' = <b>' + q1 + ' kg</b>']);
  }, function (x) { // compound interest doubling-type
    var r = x.p([5, 10, 20, 25]), P = x.i(2, 20) * 400 * (r === 5 ? 1 : 1), v = Math.round(P * r / 100 * r / 100 * (1) * 100) / 100, a = P * r / 100, b = a * (1 + r / 100);
    return out('A sum at compound interest earns ₹' + N(a) + ' in the first year and ₹' + N(b) + ' in the second year. What is the sum?', num(x, P, [P * 2, Math.round(a * 100 / (r + 5)), P + a], function (n) { return '₹' + N(n); }, 100), ['The extra ₹' + N(Math.round((b - a) * 100) / 100) + ' is one year’s interest on ₹' + N(a) + ', so the rate is ' + r + '%.', N(a) + ' ÷ ' + r / 100 + ' = <b>₹' + N(P) + '</b>']);
  }, function (x) { // integer solutions
    var n = x.i(6, 20), v = (n - 1) * (n - 2) / 2;
    return out('In how many ways can ' + n + ' identical sweets be given to three children so that each child gets at least one?', num(x, v, [(n + 1) * (n + 2) / 2, n * (n - 1) / 2, 3 * n]), ['Put the ' + n + ' sweets in a row and cut it at 2 of the ' + (n - 1) + ' gaps.', 'C(' + (n - 1) + ', 2) = <b>' + v + '</b>']);
  }, function (x) { // venn
    var T = x.i(10, 40) * 10, n = x.i(2, 8) * 5, a, b, k = 0; do { a = x.i(8, 16) * 5; b = x.i(6, 14) * 5; } while ((a + b + n - 100 < 10 || a + b + n - 100 >= Math.min(a, b)) && k++ < 500); if (k > 499) { a = 60; b = 50; n = 20; } var o = a + b + n - 100, v = T * o / 100;
    return out('In a group of ' + T + ' people, ' + a + '% speak Hindi, ' + b + '% speak English and ' + n + '% speak neither. How many speak both?', num(x, v, [T * n / 100, T * (a - o) / 100, T * (b - o) / 100, v * 2], N, .5), [100 - n + '% speak at least one. Both = ' + a + ' + ' + b + ' − ' + (100 - n) + ' = ' + o + '%.', o + '% of ' + T + ' = <b>' + N(v) + '</b>']);
  }, function (x) { // race
    var L = x.p([100, 200, 400, 500, 1000]), a = x.i(2, 6) * 5, b = x.i(2, 6) * 5, v = L - L * (100 - a) / 100 * (100 - b) / 100;
    return out('In a ' + N(L) + ' m race, A beats B by ' + N(L * a / 100) + ' m, and B beats C by ' + N(L * b / 100) + ' m. By how much does A beat C in the same race?', num(x, v, [L * (a + b) / 100, L * a / 100, L * Math.abs(a - b) / 100 || v * 2], un('m'), 1), ['When A runs ' + N(L) + ' m, B runs ' + N(L * (100 - a) / 100) + ' m. In that time C runs ' + N(L * (100 - a) / 100) + ' × ' + (100 - b) / 100 + ' = ' + N(L - v) + ' m.', N(L) + ' − ' + N(L - v) + ' = <b>' + N(v) + ' m</b>']);
  }, function (x) { // quadratic roots condition
    var p = x.i(2, 9), q = p + x.i(1, 6), s = p + q, v = p * p * p + q * q * q;
    return out('The roots of x² − ' + s + 'x + ' + p * q + ' = 0 are a and b. What is a³ + b³?', num(x, v, [s * s * s, v - p * q, s * s - 2 * p * q]), ['a + b = ' + s + ' and ab = ' + p * q + '.', 'a³ + b³ = ' + s + '³ − 3 × ' + p * q + ' × ' + s + ' = <b>' + N(v) + '</b>']);
  }];
  /* ---------- figure series: the picture is drawn from a code, so the test can check the rule ---------- */
  // code: turn (0-7) , sides (0 = none, 3-8), dots, filled (0/1), cell (0-3, corner of the small square)
  function cellFig(c, ox, oy, s) {
    var o = '<rect x="' + ox + '" y="' + oy + '" width="' + s + '" height="' + s + '" rx="4" class="d2"/>', m = s / 2, X = ox + m, Y = oy + m, i, P = [], r1 = function (n) { return Math.round(n * 10) / 10; };
    if (c.k === 'arrow') { var a = c.t * Math.PI / 4, dx = Math.sin(a), dy = -Math.cos(a), l = s * .32, hx = X + dx * l, hy = Y + dy * l; o += '<path class="w" d="M' + r1(X - dx * l) + ' ' + r1(Y - dy * l) + 'L' + r1(hx) + ' ' + r1(hy) + 'M' + r1(hx - 9 * dx + 6 * dy) + ' ' + r1(hy - 9 * dy - 6 * dx) + 'L' + r1(hx) + ' ' + r1(hy) + 'L' + r1(hx - 9 * dx - 6 * dy) + ' ' + r1(hy - 9 * dy + 6 * dx) + '"/><circle cx="' + r1(X - dx * l) + '" cy="' + r1(Y - dy * l) + '" r="4"' + (c.f ? ' class="s"' : '') + '/>'; }
    if (c.k === 'poly') { for (i = 0; i < c.n; i++) P.push(r1(X + s * .4 * Math.sin(i * 2 * Math.PI / c.n)) + ' ' + r1(Y + 2 - s * .4 * Math.cos(i * 2 * Math.PI / c.n))); o += '<path d="M' + P.join('L') + 'Z"' + (c.f ? ' class="h"' : '') + '/>'; for (i = 0; i < c.d; i++) { var tp = c.d > 4 ? Math.ceil(c.d / 2) : c.d, lo = i >= tp, m2 = lo ? c.d - tp : tp; o += '<circle class="s" cx="' + r1(X + ((lo ? i - tp : i) - (m2 - 1) / 2) * 7) + '" cy="' + r1(Y + (c.d > 4 ? (lo ? 7 : 0) : 3)) + '" r="2.4"/>'; } }
    if (c.k === 'grid') { o += '<path d="M' + X + ' ' + oy + 'v' + s + 'M' + ox + ' ' + Y + 'h' + s + '"/>'; var q = function (n) { return [[0, 0], [1, 0], [1, 1], [0, 1]][n]; }, A = q(c.p), B = q(c.r); o += '<rect class="h" x="' + (ox + A[0] * m) + '" y="' + (oy + A[1] * m) + '" width="' + m + '" height="' + m + '"/><circle class="s" cx="' + (ox + B[0] * m + m / 2) + '" cy="' + (oy + B[1] * m + m / 2) + '" r="5"/>'; }
    if (c.k === 'clock') { var h1 = c.t * Math.PI / 6, h2 = c.u * Math.PI / 6; o += '<circle cx="' + X + '" cy="' + Y + '" r="' + s * .38 + '"/><path class="w" d="M' + X + ' ' + Y + 'L' + r1(X + s * .32 * Math.sin(h1)) + ' ' + r1(Y - s * .32 * Math.cos(h1)) + 'M' + X + ' ' + Y + 'L' + r1(X + s * .2 * Math.sin(h2)) + ' ' + r1(Y - s * .2 * Math.cos(h2)) + '"/>'; }
    return o;
  }
  function figSeries(x, l, right, wrong, why, ask) {
    var S = 58, code = function (c) { return Object.keys(c).filter(function (k) { return k !== 'k'; }).map(function (k) { return k + c[k]; }).join('.'); }, op = x.sh([right].concat(wrong)), at = op.indexOf(right), o = '', w = l.length + 1;
    l.forEach(function (c, i) { o += cellFig(c, 2 + i * 66, 4, S); }); o += '<rect x="' + (2 + (w - 1) * 66) + '" y="4" width="' + S + '" height="' + S + '" rx="4" class="d2"/>' + tx(2 + (w - 1) * 66 + 29, 39, '?');
    op.forEach(function (c, i) { o += cellFig(c, 20 + i * 78, 92, S) + tx(49 + i * 78, 168, i + 1); });
    return { q: fig(332, 174, 'Four figures in a row and a question mark, then four choices numbered 1 to 4', o).replace('<svg', '<svg data-k="' + right.k + '" data-l="' + l.map(code).join(' ') + '" data-o="' + op.map(code).join(' ') + '"') + (ask || 'Which figure comes next?'), a: 'Figure ' + (at + 1), w: [], keep: ['Figure 1', 'Figure 2', 'Figure 3', 'Figure 4'], s: why.concat(['So the answer is <b>Figure ' + (at + 1) + '</b>.']) };
  }
  var mod = function (a, n) { return (a % n + n) % n; };
  G.absfig = [function (x) { // arrow turns by a fixed step
    var t = x.i(0, 7), d = x.p([1, 2, 3, 5, 6, 7]), C = function (i, f) { return { k: 'arrow', t: mod(t + d * i, 8), f: f || 0 }; }, r = C(4), w = x.sh([1, 2, 3, 4, 5, 6, 7]).slice(0, 3).map(function (z) { return { k: 'arrow', t: mod(r.t + z, 8), f: 0 }; });
    return figSeries(x, [0, 1, 2, 3].map(function (i) { return C(i); }), r, w, ['The arrow turns by the same amount each time: ' + (d > 4 ? (8 - d) * 45 + '° anticlockwise.' : d * 45 + '° clockwise.')]);
  }, function (x) { // arrow turns, end dot fills in turn
    var t = x.i(0, 7), d = x.p([1, 2, 3, 5, 6, 7]), f = x.i(0, 1), C = function (i) { return { k: 'arrow', t: mod(t + d * i, 8), f: (f + i) % 2 }; }, r = C(4), w = [{ k: 'arrow', t: r.t, f: 1 - r.f }, { k: 'arrow', t: mod(r.t + 4, 8), f: r.f }, { k: 'arrow', t: mod(r.t - d, 8), f: 1 - r.f }];
    return figSeries(x, [0, 1, 2, 3].map(C), r, w, ['The arrow turns ' + (d > 4 ? (8 - d) * 45 + '° anticlockwise' : d * 45 + '° clockwise') + ' each time.', 'The dot at its end is filled in every other figure.']);
  }, function (x) { // sides and dots
    var n = 3, e = x.i(1, 3), s = x.p([1, -1]), D = s > 0 ? e : e + 4, C = function (i) { return { k: 'poly', n: n + i, d: D + s * i, f: 0 }; }, r = C(4), g = function (a, b) { return { k: 'poly', n: r.n + a, d: r.d + b, f: 0 }; };
    return figSeries(x, [0, 1, 2, 3].map(C), r, [g(0, -s), g(-1, 0), g(-1, -s)], ['The shape gains one side each time: ' + [0, 1, 2, 3, 4].map(function (i) { return n + i; }).join(', ') + '.', 'The number of dots goes ' + (s > 0 ? 'up' : 'down') + ' by one each time: ' + [0, 1, 2, 3, 4].map(function (i) { return D + s * i; }).join(', ') + '.']);
  }, function (x) { // shaded corner and dot go round
    var p = x.i(0, 3), r0 = mod(p + x.i(1, 3), 4), a = x.p([1, 3]), b = x.p([1, 2, 3]), C = function (i) { return { k: 'grid', p: mod(p + a * i, 4), r: mod(r0 + b * i, 4) }; }, r = C(4), w = [], i, j; for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) if (i !== r.p || j !== r.r) w.push({ k: 'grid', p: i, r: j });
    var nm = function (z) { return z === 1 ? 'one step clockwise' : z === 3 ? 'one step anticlockwise' : 'to the opposite corner'; };
    return figSeries(x, [0, 1, 2, 3].map(C), r, x.sh(w).slice(0, 3), ['The shaded corner moves ' + nm(a) + ' each time.', 'The dot moves ' + nm(b) + ' each time.']);
  }, function (x) { // two hands
    var t = x.i(0, 11), u = x.i(0, 11), a = x.p([1, 2, 3, 4]), b = x.p([-1, -2, -3, 2, 3]), C = function (i) { return { k: 'clock', t: mod(t + a * i, 12), u: mod(u + b * i, 12) }; }, r = C(4), g = function (c, d) { return { k: 'clock', t: mod(r.t + c, 12), u: mod(r.u + d, 12) }; };
    return figSeries(x, [0, 1, 2, 3].map(C), r, [g(0, -b), g(a, 0), g(-a, b)], ['The long hand turns ' + a * 30 + '° clockwise each time.', 'The short hand turns ' + Math.abs(b) * 30 + '° ' + (b < 0 ? 'anticlockwise' : 'clockwise') + ' each time.']);
  }, function (x) { // alternate two rules: sides +1, shading alternates
    var n = 3, f = x.i(0, 1), d = x.i(0, 4), C = function (i) { return { k: 'poly', n: n + i, d: d, f: (f + i) % 2 }; }, r = C(4);
    return figSeries(x, [0, 1, 2, 3].map(C), r, [{ k: 'poly', n: r.n, d: d, f: 1 - r.f }, { k: 'poly', n: r.n - 1, d: d, f: r.f }, { k: 'poly', n: r.n - 1, d: d, f: 1 - r.f }], ['The shape gains one side each time.', 'Every other shape is shaded.']);
  }];

  /* ---------- PG entrance: IIT JAM level, in English like the exam ---------- */
  G.jamm = [function (x) { // larger eigenvalue
    var p, q, a, d, b, c, k = 0, m; do { p = x.i(-3, 9); q = x.i(-3, 9); a = x.i(-2, 8); d = p + q - a; m = a * d - p * q; b = x.p([1, 2, 3, 4]); c = m / b; } while ((p === q || m === 0 || c !== Math.round(c) || Math.abs(c) > 20 || Math.max(p, q) < 1) && k++ < 5000); var v = Math.max(p, q);
    return out('What is the larger eigenvalue of the matrix with rows (' + sg(a) + ', ' + b + ') and (' + sg(c) + ', ' + sg(d) + ')?', num(x, v, [Math.abs(p + q), Math.abs(p * q), v + 1, v + 3]), ['Trace = ' + sg(p + q) + ' and determinant = ' + sg(p * q) + ', so t² − (' + sg(p + q) + ')t + (' + sg(p * q) + ') = 0.', 'The roots are ' + sg(p) + ' and ' + sg(q) + '. The larger is <b>' + v + '</b>']);
  }, function (x) { // telescoping
    var k = x.i(2, 5), n = 0, d = 1, i; for (i = 1; i <= k; i++) { n = n * i + d; d *= i; } d *= k;
    return frq(x, 'What is the sum of the infinite series 1/(1 × ' + (1 + k) + ') + 1/(2 × ' + (2 + k) + ') + 1/(3 × ' + (3 + k) + ') + …?', n, d, [[1, k], [n * k, d], [1, k + 1], [n, d * 2]], ['1/(n(n + ' + k + ')) = (1/' + k + ')(1/n − 1/(n + ' + k + ')), so almost everything cancels.', 'What stays is (1/' + k + ')(' + Array.apply(null, Array(k)).map(function (_, j) { return j ? '1/' + (j + 1) : '1'; }).join(' + ') + ') = <b>' + fr(n, d) + '</b>']);
  }, function (x) { // limit e
    var a = x.i(2, 6), b = x.i(2, 6), f = function (n) { return 'e' + SUPN(n); };
    return { q: 'What is the limit of (1 + ' + a + '/n)^(' + b + 'n) as n goes to infinity?', a: f(a * b), w: [f(a + b === a * b ? a * b + 2 : a + b), f(a * b + 1), '1'], s: ['(1 + a/n)^n goes to e^a.', 'Here a = ' + a + ', and the whole is raised to the power ' + b + ': ' + a + ' × ' + b + ' = ' + a * b + ', so the limit is <b>' + f(a * b) + '</b>'] };
  }, function (x) { // radius of convergence
    var a = x.i(2, 9), b = x.i(2, 9); while (a === b) b = x.i(2, 9); var m = Math.max(a, b), l = Math.min(a, b);
    return frq(x, 'What is the radius of convergence of the power series Σ (' + a + '^n + ' + b + '^n) x^n?', 1, m, [[1, l], [1, a + b], [1, a * b], [l, m]], ['For large n the bigger power decides: the nth root of ' + a + '^n + ' + b + '^n goes to ' + m + '.', 'So the radius is <b>1/' + m + '</b>']);
  }, function (x) { // double integral
    var a = x.i(1, 4), b = x.i(1, 4), p = x.i(1, 6), q = x.i(1, 6), v = (p * a * a * b + q * a * b * b) / 2;
    return out('What is the double integral of (' + co(p, 'x') + ' + ' + co(q, 'y') + ') over the rectangle 0 ≤ x ≤ ' + a + ', 0 ≤ y ≤ ' + b + '?', num(x, v, [v * 2, (p * a + q * b) * a * b / 1 + 1, p * a + q * b, v + 1.5], N, .5), ['The average of x is ' + a / 2 + ' and of y is ' + b / 2 + ', and the area is ' + a * b + '.', '(' + p + ' × ' + a / 2 + ' + ' + q + ' × ' + b / 2 + ') × ' + a * b + ' = <b>' + N(v) + '</b>']);
  }, function (x) { // ODE
    var r = x.i(1, 4), s = r + x.i(1, 4), A = x.i(1, 6), B = x.i(1, 6), y0 = A + B, y1 = A * r + B * s;
    return out('y″ − ' + (r + s) + 'y′ + ' + r * s + 'y = 0, with y(0) = ' + y0 + ' and y′(0) = ' + y1 + '. In the solution, what is the coefficient of e^(' + s + 't)?', num(x, B, [A === B ? A + 3 : A, y0, y1, B + 2]), ['The roots of m² − ' + (r + s) + 'm + ' + r * s + ' = 0 are ' + r + ' and ' + s + ', so y = A e^' + (r === 1 ? 't' : '(' + r + 't)') + ' + B e^(' + s + 't).', 'A + B = ' + y0 + ' and ' + co(r, 'A') + ' + ' + s + 'B = ' + y1 + ', so B = <b>' + B + '</b>']);
  }, function (x) { // homomorphisms
    var g = x.i(2, 9), a = g * x.i(2, 6), b = g * x.i(2, 6), v = gcd(a, b);
    return out('How many group homomorphisms are there from Z<sub>' + a + '</sub> to Z<sub>' + b + '</sub>?', num(x, v, [Math.min(a, b), a * b / v, 1, v + 1]), ['The generator can go to any element whose order divides ' + a + '.', 'There are gcd(' + a + ', ' + b + ') = <b>' + v + '</b>']);
  }, function (x) { // generators
    var n = x.p([8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 24, 25, 28, 30, 36, 40, 45, 48, 60]), v = 0, d = 0, i; for (i = 1; i <= n; i++) { if (gcd(i, n) === 1) v++; if (n % i === 0) d++; }
    return out('How many generators does a cyclic group of order ' + n + ' have?', num(x, v, [d, n - v, n - 1, v + 2]), ['a^k is a generator only when k and ' + n + ' have no common factor.', 'The count of such k from 1 to ' + n + ' is φ(' + n + ') = <b>' + v + '</b>']);
  }, function (x) { // order of permutation
    var l = x.p([[2, 3], [3, 4], [2, 5], [3, 5], [4, 6], [2, 7], [4, 5], [3, 6], [2, 4], [2, 3, 5], [2, 3, 4], [5, 6], [6, 9], [4, 10]]), v = l.reduce(function (p, c) { return p * c / gcd(p, c); }), s = l.reduce(function (p, c) { return p + c; }), m = l.reduce(function (p, c) { return p * c; });
    return out('A permutation is a product of disjoint cycles of lengths ' + l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] + '. What is its order?', num(x, v, [m === v ? m * 2 : m, s, l[l.length - 1], v + 1]), ['The order is the smallest number of steps after which every cycle comes back.', 'LCM of ' + l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] + ' = <b>' + v + '</b>']);
  }, function (x) { // directional derivative
    var a = x.i(1, 4), b = x.i(1, 4), p = x.i(1, 5), q = x.i(1, 5), k = 0; while ((6 * a * p + 8 * b * q) % 5 && k++ < 500) { p = x.i(1, 5); q = x.i(1, 5); a = x.i(1, 4); b = x.i(1, 4); } var v = (6 * a * p + 8 * b * q) / 5;
    return out('What is the rate of change of f(x, y) = ' + co(a, 'x²') + ' + ' + co(b, 'y²') + ' at the point (' + p + ', ' + q + ') in the direction of the vector 3i + 4j?', num(x, v, [6 * a * p + 8 * b * q, 2 * a * p + 2 * b * q, v / 2, v + 2], N, .5), ['The gradient at the point is ' + 2 * a * p + 'i + ' + 2 * b * q + 'j, and the unit vector is (3i + 4j)/5.', '(' + 2 * a * p + ' × 3 + ' + 2 * b * q + ' × 4) ÷ 5 = <b>' + N(v) + '</b>']);
  }, function (x) { // Green
    var a = x.i(1, 6), b = x.i(1, 6), r = x.i(1, 5), v = (a + b) * r * r, f = function (n) { return (n === 1 ? '' : n) + 'π'; }, w = [Math.abs(b - a) * r * r, 2 * (a + b) * r * r, (a + b) * r, v + 1, v + 2, v + 3], o = [], i; for (i = 0; i < w.length && o.length < 3; i++) if (w[i] > 0 && w[i] !== v && o.indexOf(f(w[i])) < 0) o.push(f(w[i]));
    return { q: 'What is the line integral of −' + co(a, 'y') + ' dx + ' + co(b, 'x') + ' dy once anticlockwise round the circle x² + y² = ' + r * r + '?', a: f(v), w: o, s: ['Green’s theorem: the integral is (' + b + ' + ' + a + ') × the area inside.', (a + b) + ' × π × ' + r * r + ' = <b>' + f(v) + '</b>'] };
  }, function (x) { // k for no unique solution
    var a = x.i(1, 6), b = x.i(1, 6), m = x.i(2, 6);
    return out('For which value of k do the equations ' + co(a, 'x') + ' + ' + co(b, 'y') + ' = 1 and ' + a * m + 'x + ky = 7 have no solution?', num(x, b * m, [b, m, b * m + a, b + m]), ['The two left sides must be in proportion while the right sides are not.', a * m + ' ÷ ' + a + ' = ' + m + ', so k = ' + m + ' × ' + b + ' = <b>' + b * m + '</b>. The right sides, 1 and 7, are not in that proportion.']);
  }];
  G.jamn = [function (x) { // box
    var n = x.i(1, 4), m = n + x.i(1, 3), E = x.i(1, 9), v = (m * m - n * n) * E;
    return out('A particle in a one-dimensional box has a ground state energy of ' + E + ' eV. How much energy takes it from the level n = ' + n + ' to the level n = ' + m + '?', num(x, v, [m * m * E, (m - n) * E, v + E], un('eV')), ['The energy of level n is n² times that of the ground state.', '(' + m + '² − ' + n + '²) × ' + E + ' = <b>' + v + ' eV</b>']);
  }, function (x) { // time dilation
    var z = x.p([[.6, 1.25], [.8, 5 / 3], [.96, 25 / 7], [.28, 25 / 24]]), t = x.i(1, 9) * (z[0] === .6 ? 4 : z[0] === .8 ? 3 : z[0] === .96 ? 7 : 24), v = Math.round(t * z[1]);
    return out('An unstable particle lives for ' + t + ' μs in its own frame. How long does it live for an observer who sees it move at ' + z[0] + 'c?', num(x, v, [t, Math.round(t / z[1] * 10) / 10, v * 2, v + 3], un('μs')), ['t = t₀ ÷ √(1 − v²/c²) = ' + t + ' ÷ √(1 − ' + z[0] + '²).', t + ' ÷ ' + Math.round(1 / z[1] * 100) / 100 + ' = <b>' + v + ' μs</b>']);
  }, function (x) { // length contraction
    var z = x.p([[.6, .8], [.8, .6], [.96, .28]]), L = x.i(1, 9) * (z[0] === .96 ? 25 : 10), v = Math.round(L * z[1] * 100) / 100;
    return out('A rod is ' + L + ' m long at rest. How long is it for an observer who sees it move along its own length at ' + z[0] + 'c?', num(x, v, [L, Math.round(L * z[0] * 10) / 10, v / 2], un('m'), 1), ['L = L₀ × √(1 − v²/c²) = ' + L + ' × √(1 − ' + z[0] + '²).', L + ' × ' + z[1] + ' = <b>' + N(v) + ' m</b>']);
  }, function (x) { // Miller
    var h = x.p([[1, 2, 2, 3], [2, 3, 6, 7], [2, 2, 1, 3], [4, 4, 2, 6], [1, 4, 8, 9], [2, 0, 0, 2], [3, 0, 4, 5]]), d = x.i(2, 9) / 10, a = Math.round(d * h[3] * 10) / 10;
    return out('A cubic crystal has a lattice constant of ' + a + ' nm. What is the distance between its (' + h.slice(0, 3).join(' ') + ') planes?', num(x, d, [a, Math.round(a / (h[0] + h[1] + h[2] + 1) * 100) / 100, d * 2], un('nm'), .1), ['d = a ÷ √(h² + k² + l²), and √(' + h[0] + '² + ' + h[1] + '² + ' + h[2] + '²) = ' + h[3] + '.', a + ' ÷ ' + h[3] + ' = <b>' + N(d) + ' nm</b>']);
  }, function (x) { // entropy
    var c = x.p([200, 250, 300, 400]), h = x.p([500, 600, 800, 1000]), k = x.i(1, 6), Q = k * c * h / 100, v = Q / c - Q / h;
    return out(N(Q) + ' J of heat flows from a large body at ' + N(h) + ' K to a large body at ' + c + ' K. By how much does the total entropy rise?', num(x, v, [Q / c, Q / h, Q / c + Q / h], un('J/K'), 1), ['The cold body gains Q/T and the hot body loses Q/T.', N(Q) + '/' + c + ' − ' + N(Q) + '/' + N(h) + ' = ' + N(Q / c) + ' − ' + N(Q / h) + ' = <b>' + N(v) + ' J/K</b>']);
  }, function (x) { // magnetic moment
    var z = x.p([['Ti³⁺', 1, 'd¹'], ['V³⁺', 2, 'd²'], ['Cr³⁺', 3, 'd³'], ['Mn²⁺', 5, 'd⁵'], ['Fe²⁺', 4, 'd⁶'], ['Co²⁺', 3, 'd⁷'], ['Ni²⁺', 2, 'd⁸'], ['Cu²⁺', 1, 'd⁹'], ['Fe³⁺', 5, 'd⁵']]), f = function (n) { return (Math.round(Math.sqrt(n * (n + 2)) * 100) / 100).toFixed(2) + ' BM'; };
    return { q: 'What is the spin-only magnetic moment of a high-spin ' + z[0] + ' ion?', a: f(z[1]), w: x.sh([1, 2, 3, 4, 5].filter(function (n) { return n !== z[1]; })).slice(0, 3).map(f), s: [z[0] + ' is ' + z[2] + ' and has ' + z[1] + ' unpaired electron' + (z[1] > 1 ? 's' : '') + ' in the high-spin state.', '√(' + z[1] + ' × ' + (z[1] + 2) + ') = <b>' + f(z[1]) + '</b>'] };
  }, function (x) { // Beer-Lambert
    var e = x.p([100, 200, 500, 1000, 2000, 5000]), l = x.p([1, 2]), A = x.p([.1, .2, .4, .5, .8, 1]), c = A / e / l * 1e6, v = Math.round(c * 100) / 100;
    return out('A solution has an absorbance of ' + A + ' in a ' + l + ' cm cell. Its molar absorptivity is ' + N(e) + ' L mol⁻¹ cm⁻¹. What is its concentration?', num(x, v, [v * l * 2, v / 2, v * 10], un('μM'), 10), ['A = εcl, so c = A ÷ (ε × l).', A + ' ÷ (' + N(e) + ' × ' + l + ') M = <b>' + N(v) + ' μM</b>']);
  }, function (x) { // Michaelis
    var V = x.i(2, 20) * 6, k = x.i(1, 9), r = x.p([[1, 2], [2, 3], [5, 6]]), S = k * r[0] / (r[1] - r[0]), v = V * r[0] / r[1];
    return out('An enzyme has V<sub>max</sub> = ' + V + ' μM/s and K<sub>m</sub> = ' + k + ' mM. How fast is the reaction when the substrate is ' + S + ' mM?', num(x, v, [V, V - v === v ? v * 1.5 : V - v, v / 2], un('μM/s')), ['v = V<sub>max</sub> × S ÷ (K<sub>m</sub> + S).', V + ' × ' + S + ' ÷ ' + (k + S) + ' = <b>' + N(v) + ' μM/s</b>']);
  }, function (x) { // Compton / photon energy? de Broglie ratio
    var a = x.p([4, 9, 16, 25, 36, 49]), l = x.i(1, 9) * 12 * (a === 49 ? 7 : a === 25 ? 5 : 1), v = l / Math.sqrt(a);
    return out('Electrons sped up from rest through V volts have a de Broglie wavelength of ' + l + ' pm. What is the wavelength when the voltage is ' + a + 'V? (No relativity is needed.)', num(x, v, [l / a, l * Math.sqrt(a), l, v + 2], un('pm'), 1), ['λ = h ÷ √(2meV), so it goes as 1/√V.', l + ' ÷ √' + a + ' = <b>' + N(v) + ' pm</b>']);
  }];
  G.jamk = G.jamn.splice(5, 3); // the chemistry ones are a topic of their own
  /* ---------- design entrance: seeing shapes in space ---------- */
  function iso(h) { // a stack of cubes; h[row][col], row 0 at the back
    var o = '', R = h.length, C0 = h[0].length, s = 21, W = 150, T = 72, r, c, z, q = function (a, b, e) { return [Math.round((W + (b - a) * s * .866) * 10) / 10, Math.round((T + (a + b) * s * .5 - e * s) * 10) / 10]; }, P = function (l, k) { return '<path d="M' + l.map(function (t) { return t.join(' '); }).join('L') + 'Z" class="' + k + '"/>'; };
    for (r = 0; r < R; r++) for (c = 0; c < C0; c++) for (z = 0; z < h[r][c]; z++) o += P([q(r + 1, c, z), q(r + 1, c + 1, z), q(r + 1, c + 1, z + 1), q(r + 1, c, z + 1)], 'c1') + P([q(r, c + 1, z), q(r + 1, c + 1, z), q(r + 1, c + 1, z + 1), q(r, c + 1, z + 1)], 'c2') + P([q(r, c, z + 1), q(r, c + 1, z + 1), q(r + 1, c + 1, z + 1), q(r + 1, c, z + 1)], 'c3');
    return o;
  }
  G.vizfig = [function (x) { // stack of cubes
    var R = x.i(2, 3), K = x.i(2, 3), h = [], r, c, v = 0; for (r = 0; r < R; r++) { h.push([]); for (c = 0; c < K; c++) { var m = Math.min(r ? h[r - 1][c] : 4, c ? h[r][c - 1] : 4); h[r].push(!r && !c ? x.i(3, 4) : x.i(m > 1 ? 1 : 1, m)); v += h[r][c]; } }
    var seen = R * K, tall = h[0][0];
    return out(fig(300, 146, 'A stack of small cubes against a corner', iso(h)).replace('<svg', '<svg data-h="' + h.map(function (l) { return l.join('.'); }).join(' ') + '"') + 'Small cubes are stacked in a corner, with none missing under the ones you see. How many cubes are there?', num(x, v, [v - 1, v + 1, v - tall + 1 > 0 && v - tall + 1 !== v - 1 ? v - tall + 1 : v + 2, v + 2]), ['Count each column from the top and write its height.', h.map(function (l) { return l.join(' + '); }).join(' + ') + ' = <b>' + v + '</b>']);
  }, function (x) { // painted cube
    var n = x.i(3, 7), k = x.i(0, 2), v = k === 0 ? Math.pow(n - 2, 3) : k === 1 ? 6 * (n - 2) * (n - 2) : 12 * (n - 2), all = [Math.pow(n - 2, 3), 6 * (n - 2) * (n - 2), 12 * (n - 2), 8, n * n * n];
    return out('A wooden cube is painted on all its faces and then cut into ' + n * n * n + ' equal small cubes. How many of the small cubes have ' + ['no', 'exactly one', 'exactly two'][k] + ' painted face' + (k === 1 ? '' : 's') + '?', num(x, v, all.filter(function (z) { return z !== v; })), ['Each edge has ' + n + ' small cubes, and ' + (n - 2) + ' of them are not at a corner.', (k === 0 ? 'Those inside: ' + (n - 2) + '³' : k === 1 ? 'Those in the middle of the 6 faces: 6 × ' + (n - 2) + '²' : 'Those on the 12 edges, without the corners: 12 × ' + (n - 2)) + ' = <b>' + v + '</b>']);
  }, function (x) { // folding
    var f = x.i(1, 4), h = x.i(1, 3), v = h * Math.pow(2, f), w = f > 1 ? 45 : 90, t = f > 0 ? (f > 2 ? 45 : 90) : 90, d = '', i; if (f > 3) w = 24; for (i = 0; i < h; i++) d += '<circle cx="' + (200 + w * (i + 1) / (h + 1)) + '" cy="' + (20 + t * (i % 2 ? .35 : .65)) + '" r="' + (f > 3 ? 2.6 : 4) + '"/>';
    return out(fig(300, 120, 'A square sheet, then the small folded packet with ' + h + ' hole' + (h > 1 ? 's' : ''), '<rect x="20" y="20" width="90" height="90"/>' + ln(125, 65, 180, 65, 'ar') + tx(152, 54, 'fold × ' + f) + '<rect class="h" x="200" y="20" width="' + w + '" height="' + t + '"/>' + d) + 'A square sheet is folded in half ' + ['once', 'twice', 'three times', 'four times'][f - 1] + '. Then ' + h + ' hole' + (h > 1 ? 's are' : ' is') + ' punched through all the layers, away from the folds. How many holes are there when it is opened?', num(x, v, [h * f === v ? v + 1 : h * f, h * Math.pow(2, f + 1), h + f, v + 2]), ['Each fold doubles the layers: ' + Math.pow(2, f) + ' layers.', h + ' × ' + Math.pow(2, f) + ' = <b>' + v + '</b>']);
  }, function (x) { // gears
    var t = [x.p([12, 16, 20, 24, 30, 36, 40, 48]), x.p([10, 12, 15, 18, 24, 32]), x.p([8, 10, 12, 16, 20, 24, 30])], n = x.i(1, 12) * 5, k = 0; while ((t[0] * n % t[2] || t[0] === t[2]) && k++ < 900) { t[0] = x.p([12, 16, 20, 24, 30, 36, 40, 48]); t[2] = x.p([8, 10, 12, 16, 20, 24, 30]); } var v = t[0] * n / t[2], X = 20, g = ''; t.forEach(function (z, i) { var r = 14 + z * .72; X += r; g += '<circle cx="' + Math.round(X) + '" cy="62" r="' + Math.round(r * 10) / 10 + '" style="stroke-dasharray:4 3;stroke-width:3"/><circle cx="' + Math.round(X) + '" cy="62" r="2.5" class="s"/>' + tx(Math.round(X), 54, 'ABC'[i]) + tx(Math.round(X), 80, z); X += r + 1; });
    return out(fig(300, 126, 'Three gears in a row: A with ' + t[0] + ' teeth, B with ' + t[1] + ', C with ' + t[2], g) + 'Three gears A, B and C touch in a row. The number on each is its number of teeth. A turns ' + n + ' times a minute. How many times a minute does C turn?', num(x, v, [n, t[0] * n / t[1], Math.round(t[2] * n / t[0]) || 1, v * 2]), ['Each tooth of A moves one tooth of B and one of C, so the middle gear changes nothing.', t[0] + ' × ' + n + ' ÷ ' + t[2] + ' = <b>' + N(v) + '</b>. C turns the same way as A.']);
  }, function (x) { // rectangles in a grid
    var m = x.i(2, 4), n = x.i(1, 3), v = m * (m + 1) / 2 * n * (n + 1) / 2, o = '<rect x="60" y="14" width="' + m * 40 + '" height="' + n * 32 + '"/>', i; for (i = 1; i < m; i++) o += ln(60 + i * 40, 14, 60 + i * 40, 14 + n * 32); for (i = 1; i < n; i++) o += ln(60, 14 + i * 32, 60 + m * 40, 14 + i * 32);
    return out(fig(300, 28 + n * 32, 'A grid of ' + m + ' by ' + n + ' boxes', o) + 'How many rectangles of every size are there in this figure? Squares count too.', num(x, v, [m * n, m * n + 1, v - 1, v + m]), ['A rectangle needs 2 of the ' + (m + 1) + ' upright lines and 2 of the ' + (n + 1) + ' flat lines.', m * (m + 1) / 2 + ' × ' + n * (n + 1) / 2 + ' = <b>' + v + '</b>']);
  }, function (x) { // triangles
    var k = x.i(1, 4), h = x.i(0, 2), L = k + 2, v = (h + 1) * L * (L - 1) / 2, o = '<path d="M150 10L40 130H260Z"/>', i; for (i = 1; i <= k; i++) o += ln(150, 10, Math.round(40 + 220 * i / (k + 1)), 130); for (i = 1; i <= h; i++) { var y = 10 + 120 * i / (h + 1), g = 110 * i / (h + 1); o += ln(Math.round(150 - g), Math.round(y), Math.round(150 + g), Math.round(y)); }
    return out(fig(300, 138, 'A triangle with ' + k + ' lines from the top corner to the base and ' + h + ' lines across', o).replace('<svg', '<svg data-t="' + k + ' ' + h + '"') + 'How many triangles are there in this figure?', num(x, v, [(h + 1) * (k + 1), L * (L - 1) / 2 + h, v + 1, v - 1]), ['Any 2 of the ' + L + ' lines from the top corner make a triangle with a line across: ' + L * (L - 1) / 2 + '.', 'There are ' + (h + 1) + ' lines across, counting the base: ' + L * (L - 1) / 2 + ' × ' + (h + 1) + ' = <b>' + v + '</b>']);
  }, function (x) { // mirror clock
    var H = x.i(1, 11), M = x.i(1, 11) * 5, T = H * 60 + M, S = 720 - T, f = function (t) { t = mod(t, 720); return (Math.floor(t / 60) || 12) + ':' + ('0' + t % 60).slice(-2); }, a = S / 720 * 2 * Math.PI, b = S % 60 / 60 * 2 * Math.PI, o = '<circle cx="150" cy="64" r="54"/>', i, r1 = function (n) { return Math.round(n * 10) / 10; }; for (i = 0; i < 12; i++) o += ln(r1(150 + 48 * Math.sin(i * Math.PI / 6)), r1(64 - 48 * Math.cos(i * Math.PI / 6)), r1(150 + 54 * Math.sin(i * Math.PI / 6)), r1(64 - 54 * Math.cos(i * Math.PI / 6)));
    o += '<path class="w" d="M150 64L' + r1(150 + 28 * Math.sin(a)) + ' ' + r1(64 - 28 * Math.cos(a)) + '"/>' + ln(150, 64, r1(150 + 43 * Math.sin(b)), r1(64 - 43 * Math.cos(b)));
    var w = [f(S), f(T + 360), f(T + 60), f(T - 60), f(S + 60)].filter(function (z, i, l) { return z !== f(T) && l.indexOf(z) === i; }).slice(0, 3);
    return { q: fig(300, 126, 'A clock face without numbers, as seen in a mirror', o).replace('<svg', '<svg data-s="' + f(S) + '"') + 'You see this clock in a mirror. The short, thick hand is the hour hand. What is the real time?', a: f(T), w: w, s: ['In the mirror, the clock seems to show ' + f(S) + '.', 'The real time and the mirror time add up to 12 hours: 12:00 − ' + f(S) + ' = <b>' + f(T) + '</b>'] };
  }, function (x) { // net of a cube
    var n = x.sh([1, 2, 3, 4, 5, 6]), at = [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]], op = { 0: 5, 5: 0, 1: 3, 3: 1, 2: 4, 4: 2 }, k = x.i(0, 5), o = ''; at.forEach(function (p, i) { o += '<rect x="' + (80 + p[0] * 36) + '" y="' + (8 + p[1] * 36) + '" width="36" height="36"/>' + tx(98 + p[0] * 36, 31 + p[1] * 36, n[i]); });
    return out(fig(300, 124, 'The six faces of a cube laid flat in a cross, with a number on each', o) + 'This sheet is folded to make a cube. Which number is on the face opposite ' + n[k] + '?', { a: String(n[op[k]]), w: x.sh(n.filter(function (z) { return z !== n[k] && z !== n[op[k]]; })).slice(0, 3).map(String) }, ['In a straight row, faces that are two apart end up opposite each other.', 'So the face opposite ' + n[k] + ' is <b>' + n[op[k]] + '</b>']);
  }];

  /* ---------- several right answers: each statement is worked out, so the test can check every one of them ---------- */
  function several(x, q, l, why) { // l: [statement, true or false]; four of them, at least one right
    var T = l.filter(function (z) { return z[1]; }).map(function (z) { return z[0]; }), F = l.filter(function (z) { return !z[1]; }).map(function (z) { return z[0]; }), n = x.p([1, 2, 2, 3, 3, 4]); n = Math.min(n, T.length); n = Math.max(n, 4 - F.length, 1);
    return { q: q, r: x.sh(T).slice(0, n), w: x.sh(F).slice(0, 4 - n), s: why };
  }
  G.msmath = [function (x) { // quadratic
    var a = x.i(-6, 9) || 2, b = x.i(-6, 9) || 3; while (a === b) b = x.i(-6, 9) || 5; var s = a + b, p = a * b, d = (a - b) * (a - b);
    return several(x, 'The equation x²' + (s ? pl(-s, 'x') : '') + (p > 0 ? ' + ' + p : ' − ' + -p) + ' = 0 has the roots p and q. Which statements are true?', [['Both roots are positive', a > 0 && b > 0], ['The roots have opposite signs', a * b < 0], ['p² + q² = ' + (s * s - 2 * p), true], ['p² + q² = ' + (s * s + 2 * p), false], ['The discriminant is ' + d, true], ['The discriminant is ' + (d + 4), false], ['The larger root is ' + sg(Math.max(a, b)), true], ['1/p + 1/q = ' + (s < 0 !== p < 0 && s ? '−' : '') + fr(Math.abs(s), Math.abs(p)), s !== 0], ['The two roots differ by ' + (Math.abs(a - b) + 1), false]].filter(function (z) { return s || z[0].slice(0, 3) !== '1/p'; }), ['The roots are ' + sg(a) + ' and ' + sg(b) + '. Their sum is ' + sg(s) + ' and their product is ' + sg(p) + '.', 'Test each statement with these two numbers.']);
  }, function (x) { // cubic
    var a = x.i(1, 4), b = x.i(-40, 40) || 7; if (Math.abs(b) === 2 * a * a * a) b++; var M = b + 2 * a * a * a, m = b - 2 * a * a * a;
    return several(x, 'Take f(x) = x³ − ' + 3 * a * a + 'x' + (b > 0 ? ' + ' + b : ' − ' + -b) + '. Which statements are true?', [['f has a local maximum at x = −' + a, true], ['f has a local maximum at x = ' + a, false], ['The local minimum value is ' + sg(m), true], ['The local minimum value is ' + sg(M), false], ['f is decreasing between x = −' + a + ' and x = ' + a, true], ['f is increasing for all x', false], ['f(x) = 0 has three different real roots', M > 0 && m < 0], ['f(x) = 0 has only one real root', M < 0 || m > 0], ['f″(0) = 0', true]], ['f′(x) = 3x² − ' + 3 * a * a + ', which is 0 at x = ±' + a + '.', 'f(−' + a + ') = ' + sg(M) + ' is the local maximum and f(' + a + ') = ' + sg(m) + ' is the local minimum. Compare their signs to count the roots.']);
  }, function (x) { // matrix
    var a = x.i(-4, 6), b = x.i(-4, 6), c = x.p([b, x.i(-4, 6)]), d = x.i(-4, 6), D = a * d - b * c, t = a + d;
    return several(x, 'A is the matrix with rows (' + sg(a) + ', ' + sg(b) + ') and (' + sg(c) + ', ' + sg(d) + '). Which statements are true?', [['A has an inverse', D !== 0], ['A has no inverse', D === 0], ['A is symmetric', b === c], ['det (2A) = ' + sg(4 * D), true], ['det (2A) = ' + sg(2 * D), D === 0], ['The trace of A² is ' + sg(t * t - 2 * D), true], ['The trace of A² is ' + sg(t * t - 2 * D + 3), false], ['det (A²) = ' + sg(D * D), true], ['det (A²) = ' + sg(D * D + 1), false]].filter(function (z, i, l) { return !l.some(function (y, j) { return j < i && y[0] === z[0]; }); }), ['det A = ' + sg(a) + ' × ' + sg(d) + ' − ' + sg(b) + ' × ' + sg(c) + ' = ' + sg(D) + ' and the trace is ' + sg(t) + '.', 'For a 2 × 2 matrix, det (kA) = k² det A, and the trace of A² is (trace)² − 2 det A.']);
  }, function (x) { // vectors
    var u = [x.i(-3, 4), x.i(-3, 4), x.i(1, 4)], v = [x.i(-3, 4), x.i(-3, 4), x.i(-4, 4)]; if (x.b()) { v = [u[1], -u[0], 0]; if (!u[0] && !u[1]) v = [1, 2, 0]; } if (!v[0] && !v[1] && !v[2]) v = [2, 1, 0]; var dt = u[0] * v[0] + u[1] * v[1] + u[2] * v[2], U = u[0] * u[0] + u[1] * u[1] + u[2] * u[2], V = v[0] * v[0] + v[1] * v[1] + v[2] * v[2], X = U * V - dt * dt, f = function (l) { return '(' + l.map(sg).join(', ') + ')'; };
    return several(x, 'Take the vectors a = ' + f(u) + ' and b = ' + f(v) + '. Which statements are true?', [['a and b are at right angles', dt === 0], ['a · b = ' + sg(dt), true], ['a · b = ' + sg(dt + 2), false], ['The angle between a and b is acute', dt > 0 && X > 0], ['The angle between a and b is more than 90°', dt < 0 && X > 0], ['|a|² = ' + U, true], ['|a|² = ' + (U + 1), false], ['|a × b|² = ' + N(X), true], ['a and b are parallel', X === 0]], ['a · b = ' + sg(dt) + ', |a|² = ' + U + ' and |b|² = ' + V + '.', 'The sign of a · b tells the kind of angle, and |a × b|² = |a|²|b|² − (a · b)².']);
  }, function (x) { // circle
    var g = x.i(-5, 5), f = x.i(-5, 5), r = x.i(1, 7); if (x.b()) r = Math.abs(x.p([g, f])) || r; var c = g * g + f * f - r * r;
    return several(x, 'A circle has the equation x² + y²' + (g ? pl(-2 * g, 'x') : '') + (f ? pl(-2 * f, 'y') : '') + (c ? (c > 0 ? ' + ' + c : ' − ' + -c) : '') + ' = 0. Which statements are true?', [['Its radius is ' + r, true], ['Its radius is ' + r * 2, false], ['Its centre is (' + sg(g) + ', ' + sg(f) + ')', true], ['Its centre is (' + sg(-g) + ', ' + sg(-f) + ')', g === 0 && f === 0], ['It touches the x-axis', Math.abs(f) === r], ['It touches the y-axis', Math.abs(g) === r], ['It passes through the origin', c === 0], ['The origin is inside the circle', c < 0], ['The origin is outside the circle', c > 0]].filter(function (z, i, l) { return !l.some(function (y, j) { return j < i && y[0] === z[0]; }); }), ['Complete the squares: the centre is (' + sg(g) + ', ' + sg(f) + ') and the radius is ' + r + '.', 'It touches an axis when the distance of the centre from that axis equals the radius. The constant ' + sg(c) + ' shows where the origin is.']);
  }, function (x) { // independent events
    var a = x.i(2, 8) * 10, b = x.i(2, 8) * 10, n = a * b / 100, u = a + b - n, D = function (v) { return String(Math.round(v) / 100); };
    return several(x, 'A and B are independent events with P(A) = ' + D(a) + ' and P(B) = ' + D(b) + '. Which statements are true?', [['P(A and B) = ' + D(n), true], ['P(A and B) = ' + D(Math.min(a, b)), false], ['P(A or B) = ' + D(u), true], ['P(A or B) = ' + D(Math.min(a + b, 100)), false], ['P(A given B) = ' + D(a), true], ['A and B cannot happen together', false], ['P(neither A nor B) = ' + D(100 - u), true], ['Not A and not B are also independent', true]], ['For independent events P(A and B) = ' + D(a) + ' × ' + D(b) + ' = ' + D(n) + '.', 'P(A or B) = ' + D(a) + ' + ' + D(b) + ' − ' + D(n) + ' = ' + D(u) + '.']);
  }, function (x) { // ellipse
    var t = x.p([[5, 4, 3], [5, 3, 4], [13, 12, 5], [13, 5, 12], [10, 8, 6], [10, 6, 8], [17, 15, 8], [25, 24, 7]]), a = t[0], b = t[1], c = t[2];
    return several(x, 'Take the ellipse x²/' + a * a + ' + y²/' + b * b + ' = 1. Which statements are true?', [['Its foci are (±' + c + ', 0)', true], ['Its foci are (0, ±' + c + ')', false], ['Its eccentricity is ' + fr(c, a), true], ['Its eccentricity is ' + fr(b, a), false], ['The distances of any point on it from the two foci add up to ' + 2 * a, true], ['The distances of any point on it from the two foci add up to ' + 2 * b, false], ['Its area is ' + a * b + 'π', true], ['Its latus rectum is ' + fr(2 * b * b, a), true], ['Its longer axis is along the y-axis', false]], ['a = ' + a + ' and b = ' + b + ', so c = √(' + a * a + ' − ' + b * b + ') = ' + c + '.', 'Eccentricity = c/a, latus rectum = 2b²/a, and the two distances add up to 2a.']);
  }, function (x) { // arithmetic progression by its nth term
    var p = x.p([-5, -4, -3, -2, 2, 3, 4, 5, 6]), q = x.i(-9, 20), n = x.i(8, 20), S = p * n * (n + 1) / 2 + q * n;
    return several(x, 'The nth term of a sequence is ' + co(p, 'n') + (q ? (q > 0 ? ' + ' + q : ' − ' + -q) : '') + '. Which statements are true?', [['It is an arithmetic progression', true], ['It is a geometric progression', false], ['The common difference is ' + sg(p), true], ['The first term is ' + sg(p + q), true], ['The first term is ' + sg(q), false], ['The sum of the first ' + n + ' terms is ' + sg(S), true], ['The sum of the first ' + n + ' terms is ' + sg(S + n), false], ['The terms keep growing', p > 0], ['The terms keep falling', p < 0]], ['Put n = 1, 2, 3: the terms are ' + [1, 2, 3].map(function (i) { return sg(p * i + q); }).join(', ') + '.', 'The step is always ' + sg(p) + '. The sum of n terms is n × (first + last) ÷ 2.']);
  }, function (x) { // complex number
    var t = x.p([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [6, 8, 10], [8, 6, 10], [8, 15, 17]]), a = t[0] * x.p([1, -1]), b = t[1] * x.p([1, -1]), m = t[2], z2 = function (u, v) { return sg(u) + (v < 0 ? ' − ' : ' + ') + Math.abs(v) + 'i'; }, Q = a > 0 ? (b > 0 ? 'first' : 'fourth') : b > 0 ? 'second' : 'third', O = x.p(['first', 'second', 'third', 'fourth'].filter(function (w) { return w !== Q; }));
    return several(x, 'Take the complex number z = ' + z2(a, b) + '. Which statements are true?', [['|z| = ' + m, true], ['|z| = ' + (t[0] + t[1]), false], ['z times its conjugate is ' + m * m, true], ['z² = ' + z2(a * a - b * b, 2 * a * b), true], ['z² = ' + z2(a * a + b * b, 2 * a * b), false], ['z lies in the ' + Q + ' quadrant', true], ['z lies in the ' + O + ' quadrant', false], ['z plus its conjugate is ' + sg(2 * a), true]], ['|z|² = ' + t[0] + '² + ' + t[1] + '² = ' + m * m + ', whatever the signs.', 'z² has the real part a² − b² = ' + sg(a * a - b * b) + ' and the imaginary part 2ab = ' + sg(2 * a * b) + '.']);
  }];
  G.msjam = [function (x) { // cyclic groups
    var n = x.p([6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 24]), D = [], f = 0, i; for (i = 1; i <= n; i++) { if (n % i === 0) D.push(i); if (gcd(i, n) === 1) f++; } var y = x.p(D.slice(1, -1)), no = x.i(2, n - 1); while (n % no === 0) no = x.i(2, n - 1);
    return several(x, 'Take the group Z<sub>' + n + '</sub> of whole numbers modulo ' + n + ' under addition. Which statements are true?', [['Every subgroup of it is cyclic', true], ['It has exactly ' + D.length + ' subgroups', true], ['It has exactly ' + (D.length + 1) + ' subgroups', false], ['It has ' + f + ' generators', true], ['It has ' + (f + 2) + ' generators', false], ['It has an element of order ' + y, true], ['It has an element of order ' + no, false], ['It is a field under addition and multiplication modulo ' + n, false]], ['The orders of elements and of subgroups divide ' + n + ', and there is one subgroup for each divisor: ' + D.join(', ') + '.', 'The generators are the numbers with no common factor with ' + n + '. Since ' + n + ' is not a prime, it is not a field.']);
  }, function (x) { // convergence
    var a = x.i(2, 9), C0 = [['Σ 1/n²', 1], ['Σ 1/(n√n)', 1], ['Σ (−1)^n/n', 1], ['Σ (−1)^n/√n', 1], ['Σ n/2^n', 1], ['Σ ' + a + '^n/n!', 1], ['Σ 1/(n² + ' + a + ')', 1], ['Σ (' + a + '/' + (a + 1) + ')^n', 1]], D = [['Σ 1/n', 0], ['Σ 1/√n', 0], ['Σ n/(n + ' + a + ')', 0], ['Σ ' + (a + 1) + '^n/' + a + '^n', 0], ['Σ 1/(' + a + 'n + 1)', 0], ['Σ (−1)^n', 0], ['Σ n!/' + a + '^n', 0]];
    return several(x, 'Each series starts at n = 1. Which of them converge?', C0.concat(D).map(function (z) { return [z[0], !!z[1]]; }), ['The series Σ 1/n^p converges only for p > 1. If the terms do not go to 0, the series cannot converge.', 'An alternating series converges when its terms get smaller and go to 0. The ratio test settles powers and factorials.']);
  }, function (x) { // eigenvalues of a triangular matrix
    var a = x.i(-3, 5), b = x.i(-3, 5), c = x.i(-3, 5), D = a * b * c, S = a + b + c, Q = a * a + b * b + c * c, r = [a, b, c].filter(function (z) { return z !== 0; }).length, dif = a !== b && b !== c && a !== c;
    return several(x, 'A 3 × 3 upper triangular matrix M has ' + sg(a) + ', ' + sg(b) + ' and ' + sg(c) + ' on its diagonal. Which statements are certainly true?', [['det M = ' + sg(D), true], ['det M = ' + sg(S), D === S], ['The eigenvalues of M are the numbers on its diagonal', true], ['The trace of M² is ' + Q, true], ['The trace of M² is ' + S * S, Q === S * S], ['M has an inverse', D !== 0], ['M can be made diagonal, whatever the other entries are', dif], ['det (M − I) = ' + sg((a - 1) * (b - 1) * (c - 1)), true]].filter(function (z, i, l) { return !l.some(function (y, j) { return j < i && y[0] === z[0]; }); }), ['For a triangular matrix the eigenvalues are the diagonal numbers. Their product is ' + sg(D) + ' and their sum is ' + sg(S) + '.', 'Three different eigenvalues always allow a diagonal form. With a repeated one it depends on the other entries.']);
  }, function (x) { // continuity / differentiability
    var a = x.i(1, 5), l = [['|x|', 1, 0], ['x|x|', 1, 1], ['sin |x|', 1, 0], ['cos |x|', 1, 1], ['|x|³', 1, 1], ['|sin x|', 1, 0], ['x² sin (1/x), with f(0) = 0', 1, 1], ['x sin (1/x), with f(0) = 0', 1, 0], ['e^|x|', 1, 0], ['|x| + ' + a + 'x', 1, 0], ['|x|² + ' + a, 1, 1]];
    return several(x, 'Which of these functions can be differentiated at x = 0?', l.map(function (z) { return [z[0], !!z[2]]; }), ['Look at (f(h) − f(0)) ÷ h as h goes to 0 from the left and from the right.', 'If the two limits agree, the function can be differentiated there. |x| gives −1 and 1, so it cannot.']);
  }];

  /* ---------- One graph or one table with five questions, as in UPSSSC PET, bank and railway papers.
     dgraph:N and dtable:N come in fives: 5m to 5m + 4 share one picture. y = the random stream of the picture, x = of the question ---------- */
  function rat(a, b) { var z = gcd(a, b); return a / z + ' : ' + b / z; }
  function ratq(a, b, u) { var v = rat(a, b), s = {}, w = []; s[v] = 1; [[b, a], [a + u, b], [a, b + u], [a + u, b + u], [a, b + 2 * u], [a + 2 * u, b], [a + 3 * u, b], [a, b + 3 * u]].forEach(function (z) { var t = rat(z[0], z[1]); if (w.length < 3 && !s[t]) { s[t] = 1; w.push(t); } }); return { a: v, w: w }; }
  function sum(l) { return l.reduce(function (p, c) { return p + c; }, 0); }
  function pc(z) { return N(z) + '%'; }
  function ratS(a, b) { return [N(a) + ' : ' + N(b) + '. Divide both by ' + N(gcd(a, b)) + '.', '= <b>' + rat(a, b) + '</b>. Keep the order asked in the question.']; }
  function grid(st, cats, inner, t, more) { // 10 units high, 14 px each
    var o = tx(166, 14, t), i; for (i = 0; i <= 10; i++) { o += '<path class="gl" d="M44 ' + (178 - i * 14) + 'H322"/>'; if (i % 2 === 0) o += '<text class="ra" x="38" y="' + (182 - i * 14) + '">' + N(i * st) + '</text>'; }
    cats.forEach(function (c, j) { o += tx(74 + j * 56, 194, c); }); return o + inner + '<path d="M44 178H322"/>' + (more || '');
  }
  function tl(s) { return s.replace('class="fg"', 'class="fg tl"'); } // words inside this drawing are translated too
  function pict(y) {
    var k = y.i(0, 3), Y = [2021, 2022, 2023, 2024, 2025], st = y.p([10, 20, 50, 100]), P = { k: k }, v, i, ok, five = [0, 1, 2, 3, 4];
    if (k < 2) {
      do { v = five.map(function () { return y.i(2, 10); }); ok = [0, 1, 2, 3].filter(function (i) { return v[i + 1] > v[i] && (v[i + 1] - v[i]) * 100 % v[i] === 0; }); } while (!ok.length || new Set(v).size < 5);
      P.v = v.map(function (z) { return z * st; }); P.g = y.p(ok); P.st = st; P.Y = Y; var t = y.p(['Trees planted in a town', 'Books sold by a shop', 'Visitors to a museum', 'Cars made by a factory', 'Students in a school']);
      var d = k ? '<path class="b" d="' + v.map(function (z, j) { return (j ? 'L' : 'M') + (74 + j * 56) + ' ' + (178 - z * 14); }).join('') + '"/>' + v.map(function (z, j) { return '<circle class="g1" cx="' + (74 + j * 56) + '" cy="' + (178 - z * 14) + '" r="4.5"/>'; }).join('') : v.map(function (z, j) { return '<rect class="g1" x="' + (58 + j * 56) + '" y="' + (178 - z * 14) + '" width="32" height="' + z * 14 + '"/>'; }).join('');
      P.d = tl(fig(332, 200, (k ? 'Line graph' : 'Bar graph') + ', ' + t + ': ' + Y.map(function (z, j) { return z + ' ' + P.v[j]; }).join(', '), grid(st, Y, d, t))); return P;
    }
    if (k === 2) {
      var C = ['A', 'B', 'C', 'D', 'E'], T = y.p([['Boys and girls in five classes', 'boys', 'girls', 'Boys', 'Girls'], ['Men and women in five offices', 'men', 'women', 'Men', 'Women']]), a, b, gap;
      do { a = five.map(function () { return y.i(2, 10); }); b = five.map(function () { return y.i(2, 10); }); gap = five.map(function (i) { return Math.abs(a[i] - b[i]); }); ok = five.filter(function (i) { return b[i] * 100 % (a[i] + b[i]) === 0 && a[i] !== b[i]; }); i = gap.slice().sort(function (p, q) { return q - p; }); } while (!ok.length || i[0] === i[1] || sum(a) === sum(b));
      P.a = a.map(function (z) { return z * st; }); P.b = b.map(function (z) { return z * st; }); P.C = C; P.T = T; P.st = st; P.pc = y.p(ok); P.gap = gap.indexOf(i[0]);
      var e = five.map(function (j) { return '<rect class="g1" x="' + (54 + j * 56) + '" y="' + (178 - a[j] * 14) + '" width="19" height="' + a[j] * 14 + '"/><rect class="g2" x="' + (75 + j * 56) + '" y="' + (178 - b[j] * 14) + '" width="19" height="' + b[j] * 14 + '"/>'; }).join('');
      P.d = tl(fig(332, 220, 'Bar graph, ' + T[0] + ': ' + C.map(function (c, j) { return c + ' ' + P.a[j] + ' ' + T[1] + ', ' + P.b[j] + ' ' + T[2]; }).join('; '), grid(st, C, e, T[0], '<path class="g1" d="M84 206h11v11h-11z"/><text class="la" x="101" y="216">' + T[3] + '</text><path class="g2" d="M190 206h11v11h-11z"/><text class="la" x="207" y="216">' + T[4] + '</text>'))); return P;
    }
    var I = ['Food', 'Rent', 'Study', 'Travel', 'Other'], p = y.sh(y.p([[10, 15, 20, 25, 30], [5, 15, 20, 25, 35], [5, 10, 20, 25, 40]])), at = -90, D = ''; P.p = p; P.I = I; P.t = y.p([20000, 24000, 30000, 36000, 40000, 48000, 60000]);
    var pt = function (g, r) { return [Math.round((166 + r * Math.cos(g * Math.PI / 180)) * 10) / 10, Math.round((106 + r * Math.sin(g * Math.PI / 180)) * 10) / 10]; };
    p.forEach(function (z, j) { var q = at + z * 3.6, A = pt(at, 66), B = pt(q, 66), m = pt((at + q) / 2, 80), an = m[0] > 176 ? 'la' : m[0] < 156 ? 'ra' : ''; D += '<path class="p' + (j + 1) + '" d="M166 106L' + A.join(' ') + 'A66 66 0 0 1 ' + B.join(' ') + 'z"/><text' + (an ? ' class="' + an + '"' : '') + ' x="' + m[0] + '" y="' + (m[1] + (m[1] > 106 ? 8 : 0)) + '">' + I[j] + '</text><text class="' + (an + ' pn').trim() + '" x="' + m[0] + '" y="' + (m[1] + (m[1] > 106 ? 22 : 14)) + '">' + z + '%</text>'; at = q; });
    P.d = tl(fig(332, 206, 'Pie chart of a family’s spending: ' + I.map(function (z, j) { return z + ' ' + p[j] + '%'; }).join(', '), D)); return P;
  }
  G.dgraph = [0, 1, 2, 3, 4].map(function (n) { return function (y, x) {
    var P = pict(y), v, w, i, j, m, s, a, b;
    if (P.k < 2) { v = P.v; s = sum(v); m = s / 5;
      if (n === 0) return out(P.d + 'What is the average for one year?', num(x, m, [s / 4, v[2], (v[0] + v[4]) / 2], N, P.st), ['Add all five years: ' + N(s) + '.', N(s) + ' ÷ 5 = <b>' + N(m) + '</b>']);
      if (n === 1) { i = P.g; a = v[i + 1] - v[i]; b = a / v[i] * 100; return out(P.d + 'By what percentage did the number grow from ' + P.Y[i] + ' to ' + P.Y[i + 1] + '?', num(x, b, [Math.round(a / v[i + 1] * 100), Math.round(v[i + 1] / v[i] * 100), b + 10], pc, 5), ['Growth = ' + N(v[i + 1]) + ' − ' + N(v[i]) + ' = ' + N(a) + '.', 'Divide by the number in the earlier year: ' + N(a) + ' ÷ ' + N(v[i]) + ' × 100 = <b>' + b + '%</b>']); }
      if (n === 2) { a = Math.max.apply(null, v); b = Math.min.apply(null, v); return out(P.d + 'What is the difference between the highest and the lowest number?', num(x, a - b, [Math.abs(v[4] - v[0]), a, a - v[2]], N, P.st), ['Highest: ' + N(a) + '. Lowest: ' + N(b) + '.', 'Difference = <b>' + N(a - b) + '</b>']); }
      if (n === 3) { i = x.i(0, 3); j = x.i(i + 1, 4); return out(P.d + 'What is the ratio of the number in ' + P.Y[i] + ' to the number in ' + P.Y[j] + '?', ratq(v[i], v[j], P.st), ratS(v[i], v[j])); }
      a = v.filter(function (z) { return z > m; }).length; return { q: P.d + 'In how many years was the number above the average of the five years?', a: String(a), w: [1, 2, 3, 4].filter(function (z) { return z !== a; }).map(String), s: ['The average is ' + N(s) + ' ÷ 5 = ' + N(m) + '.', 'Count the years above it: <b>' + a + '</b>'] }; }
    if (P.k === 2) { a = P.a; b = P.b; var T = P.T, sa = sum(a), sb = sum(b);
      if (n === 0) { i = x.i(0, 1); w = i ? b : a; s = sum(w); return out(P.d + 'How many ' + T[1 + i] + ' are there in all five together?', num(x, s, [i ? sa : sb, sa + sb, s - w[4]], N, P.st), [w.map(N).join(' + ') + ' = <b>' + N(s) + '</b>']); }
      if (n === 1) { i = P.gap; return { q: P.d + 'In which one is the gap between ' + T[1] + ' and ' + T[2] + ' the largest?', a: P.C[i], w: x.sh(P.C.filter(function (c) { return c !== P.C[i]; })).slice(0, 3), s: ['Look for the pair of bars whose heights differ the most.', 'In ' + P.C[i] + ' the gap is ' + N(Math.max(a[i], b[i])) + ' − ' + N(Math.min(a[i], b[i])) + ' = ' + N(Math.abs(a[i] - b[i])) + ', so the answer is <b>' + P.C[i] + '</b>'] }; }
      if (n === 2) return out(P.d + 'What is the ratio of all ' + T[1] + ' to all ' + T[2] + '?', ratq(sa, sb, P.st), ['All ' + T[1] + ': ' + N(sa) + '. All ' + T[2] + ': ' + N(sb) + '.'].concat(ratS(sa, sb)));
      if (n === 3) { i = P.pc; s = a[i] + b[i]; m = b[i] / s * 100; return out(P.d + 'What percentage of the people in ' + P.C[i] + ' are ' + T[2] + '?', num(x, m, [100 - m, Math.round(b[i] / a[i] * 100), m + 10], pc, 5), ['People in ' + P.C[i] + ': ' + N(a[i]) + ' + ' + N(b[i]) + ' = ' + N(s) + '.', N(b[i]) + ' ÷ ' + N(s) + ' × 100 = <b>' + N(m) + '%</b>']); }
      w = [0, 1, 2, 3, 4].filter(function (z) { return a[z] !== b[z]; }); i = x.p(w); j = a[i] > b[i] ? 1 : 2; m = Math.abs(a[i] - b[i]); return out(P.d + 'How many more ' + T[j] + ' than ' + T[3 - j] + ' are there in ' + P.C[i] + '?', num(x, m, [m + P.st, a[i], b[i]], N, P.st), [N(Math.max(a[i], b[i])) + ' − ' + N(Math.min(a[i], b[i])) + ' = <b>' + N(m) + '</b>']); }
    var p = P.p, I = ['food', 'rent', 'study', 'travel', 'other things'], t = P.t, hd = P.d + 'The family spends ' + rup(t) + ' a month. '; i = x.i(0, 4); m = t * p[i] / 100;
    if (n === 0) return out(hd + 'How much of it is for ' + I[i] + '?', num(x, m, [t * (p[i] + 5) / 100, t / 5, p[i] * 100], rup, t / 20), ['Its share is ' + p[i] + '%.', p[i] + '/100 × ' + rup(t) + ' = <b>' + rup(m) + '</b>']);
    if (n === 1) { m = p[i] * 3.6; m = Math.round(m); return out(hd + 'What is the angle at the centre for ' + I[i] + '?', num(x, m, [p[i], p[i] * 2, m + 18], function (z) { return N(z) + '°'; }, 18), ['The whole circle is 360° and stands for 100%, so 1% is 3.6°.', p[i] + ' × 3.6° = <b>' + m + '°</b>']); }
    do { j = x.i(0, 4); } while (j === i); if (n !== 3 && p[j] > p[i]) { a = i; i = j; j = a; }
    if (n === 2) { m = t * (p[i] - p[j]) / 100; return out(hd + 'How much more is spent on ' + I[i] + ' than on ' + I[j] + '?', num(x, m, [t * p[i] / 100, t * p[j] / 100, t * (p[i] + p[j]) / 100], rup, t / 20), ['The shares differ by ' + p[i] + ' − ' + p[j] + ' = ' + (p[i] - p[j]) + '%.', (p[i] - p[j]) + '/100 × ' + rup(t) + ' = <b>' + rup(m) + '</b>']); }
    if (n === 3) return out(hd + 'What is the ratio of spending on ' + I[i] + ' to spending on ' + I[j] + '?', ratq(p[i], p[j], 5), ['The shares are enough. You do not need the amount in rupees.'].concat(ratS(p[i], p[j])));
    b = t * x.p([1.1, 1.2, 1.5]); b = Math.round(b); m = b * p[i] / 100; return out(hd + 'If it spends ' + rup(b) + ' a month with the same shares, how much will be for ' + I[i] + '?', num(x, m, [t * p[i] / 100, b * (p[i] - 5) / 100, b / 5], rup, b / 20), ['The share stays ' + p[i] + '%.', p[i] + '/100 × ' + rup(b) + ' = <b>' + rup(m) + '</b>']);
  }; });
  function tabl(y) {
    var m = y.b(), P = { c: m ? ['Hindi', 'English', 'Maths', 'Science'] : ['Pens', 'Books', 'Bags', 'Caps'], r: m ? y.sh(NAMES).slice(0, 4) : ['Shop A', 'Shop B', 'Shop C', 'Shop D'], m: m }, v, t, s, ok, l, I = [0, 1, 2, 3];
    do { v = I.map(function () { return I.map(function () { return y.i(m ? 8 : 4, 19) * 5; }); }); t = v.map(sum); s = I.map(function (j) { return sum(v.map(function (z) { return z[j]; })); }); l = t.slice().sort(function (a, b) { return b - a; }); ok = [];
      I.forEach(function (c) { I.forEach(function (a) { I.forEach(function (b) { if (v[a][c] > v[b][c] && (v[a][c] - v[b][c]) * 100 % v[b][c] === 0) ok.push([c, a, b]); }); }); }); P.av = I.filter(function (j) { return s[j] % 4 === 0; });
    } while (l[0] === l[1] || !ok.length || !P.av.length || new Set(s).size < 4);
    P.v = v; P.t = t; P.s = s; P.p = y.p(ok); P.d = '<table class="qt"><tr><th></th>' + P.c.map(function (z) { return '<th>' + z + '</th>'; }).join('') + '</tr>' + P.r.map(function (z, i) { return '<tr><th>' + z + '</th>' + v[i].map(function (q) { return '<td>' + q + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>' + (m ? 'Marks out of 100 in four subjects. ' : 'Things sold by four shops in one day. '); return P;
  }
  G.dtable = [0, 1, 2, 3, 4].map(function (n) { return function (y, x) {
    var P = tabl(y), i = x.i(0, 3), j, l, m, a, b;
    if (n === 0) { m = P.t[i]; return out(P.d + 'What is the total for ' + P.r[i] + '?', num(x, m, [P.t[(i + 1) % 4], P.s[i], m - P.v[i][3]], N, 5), [P.v[i].join(' + ') + ' = <b>' + N(m) + '</b>']); }
    if (n === 1) { j = x.p(P.av); l = P.v.map(function (z) { return z[j]; }); m = P.s[j] / 4; return out(P.d + 'What is the average of the ' + P.c[j] + ' column?', num(x, m, [l[1], (Math.max.apply(null, l) + Math.min.apply(null, l)) / 2, P.s[j] / 5], N, 5), ['Add the column: ' + l.join(' + ') + ' = ' + N(P.s[j]) + '.', N(P.s[j]) + ' ÷ 4 = <b>' + N(m) + '</b>']); }
    if (n === 2) { j = P.t.indexOf(Math.max.apply(null, P.t)); return { q: P.d + 'Which row has the highest total?', a: P.r[j], w: P.r.filter(function (z, k) { return k !== j; }), s: ['The four totals are ' + P.t.map(N).join(', ') + '.', 'The highest is ' + N(P.t[j]) + ', so the answer is <b>' + P.r[j] + '</b>'] }; }
    if (n === 3) { do { j = x.i(0, 3); } while (j === i); if (P.s[j] > P.s[i]) { a = i; i = j; j = a; } m = P.s[i] - P.s[j]; return out(P.d + 'By how much is the ' + P.c[i] + ' total more than the ' + P.c[j] + ' total?', num(x, m, [m + 10, m + 5, m + 20], N, 5), [P.c[i] + ' total: ' + N(P.s[i]) + '. ' + P.c[j] + ' total: ' + N(P.s[j]) + '.', 'Difference = <b>' + N(m) + '</b>']); }
    j = P.p[0]; a = P.v[P.p[1]][j]; b = P.v[P.p[2]][j]; m = (a - b) / b * 100; return out(P.d + 'In the ' + P.c[j] + ' column, by what percentage is ' + P.r[P.p[1]] + ' ahead of ' + P.r[P.p[2]] + '?', num(x, m, [a - b, Math.round((a - b) / a * 100), m + 10], pc, 5), ['Gap: ' + a + ' − ' + b + ' = ' + (a - b) + '.', 'Divide by the smaller number: ' + (a - b) + ' ÷ ' + b + ' × 100 = <b>' + N(m) + '%</b>']);
  }; });

  var TOPICS = [
    ['percent', 'maths', 'Percentage', ['x% of n = x × n ÷ 100. To do it fast: 10% is the number with one zero less, 5% is half of that.', '% change = change ÷ <b>old value</b> × 100.', 'A rise of a% and then b% is a + b + ab/100 (use minus for a fall).']],
    ['profit', 'maths', 'Profit, loss and discount', ['Profit % and loss % are always on the <b>cost price</b>. Discount % is on the <b>marked price</b>.', 'Selling price = cost × (100 + profit%) ÷ 100.', 'Cost = selling price × 100 ÷ (100 + profit%).']],
    ['ratio', 'maths', 'Ratio and ages', ['Add the parts, find one part, then multiply.', 'For ages, write them as ak and bk. The gap between two ages never changes.']],
    ['average', 'maths', 'Average', ['Average × number = total. Most questions are solved by comparing two totals.', 'For evenly spaced numbers the average is the middle one, or (first + last) ÷ 2.']],
    ['interest', 'maths', 'Simple and compound interest', ['SI = P × R × T ÷ 100.', 'Compound interest earns interest on interest. For 2 years, CI − SI = P × (R/100)².']],
    ['work', 'maths', 'Time and work', ['If a job takes a days, one day’s work is 1/a. Add the one-day works.', 'Two people together: ab ÷ (a + b).', 'Workers × days stays the same for the same job.']],
    ['speed', 'maths', 'Speed, time and trains', ['Distance = speed × time. km/h to m/s: × 5/18.', 'To cross a platform, a train covers its own length + the platform.', 'Same distance at two speeds: average = 2ab ÷ (a + b).']],
    ['numbers', 'maths', 'Number system, HCF and LCM', ['HCF × LCM = product of the two numbers.', 'Divisible by 3 or 9: add the digits. By 4: last two digits. By 8: last three.', 'Last digits of powers repeat every 4 steps.']],
    ['simplify', 'maths', 'Simplification and fractions', ['Order: brackets, powers and roots, × and ÷ (left to right), + and −.', 'To add fractions, make the bottoms equal first.']],
    ['algebra', 'maths', 'Basic algebra', ['(a + b)² = a² + b² + 2ab.', 'If x + 1/x = k, then x² + 1/x² = k² − 2.', 'Do the same thing to both sides of an equation.']],
    ['area', 'maths', 'Area, volume and triangles', ['Rectangle: l × b. Circle: πr², around it 2πr. Cylinder: πr²h.', 'Right triangle: a² + b² = c². Know 3-4-5, 5-12-13, 8-15-17, 7-24-25.']],
    ['data', 'maths', 'Reading tables (data interpretation)', ['Read the question first, then only the numbers you need.', 'Growth % = change ÷ earlier value × 100.', 'Keep the order asked in a ratio.']],
    ['dgraph', 'maths', 'Graphs and pie charts', ['Read the title, the two axes and the size of one step before the first question.', 'In a pie chart, 1% is 3.6° and 25% is a quarter turn.', 'One picture has five questions, so write its numbers down once.']],
    ['dtable', 'maths', 'Tables with five questions', ['Write the total of each row and each column at the edge first. Many questions need only those.', '% more = gap ÷ the number after “than” or “ahead of” × 100.']],
    ['series', 'reasoning', 'Number and letter series', ['Write the gaps between the numbers. If they are not equal, look at the gaps of the gaps.', 'Then try × 2 + something, squares and cubes.']],
    ['coding', 'reasoning', 'Coding and decoding', ['Write each letter’s place: A = 1 … Z = 26. EJOTY = 5, 10, 15, 20, 25 helps.', 'Check for a shift, then a shift with the word reversed.']],
    ['odd', 'reasoning', 'Odd one out', ['Count the jumps between the letters in every group.', 'Do not pick by looks; test one rule on all four.']],
    ['relations', 'reasoning', 'Blood relations', ['Draw it: one line for brother and sister, one line down for a child, = for a couple.', 'Start from “my” in pointing questions.']],
    ['direction', 'reasoning', 'Directions', ['Draw every step on paper with north at the top.', 'Facing south, your right hand is west.', 'Distance from the start is usually a right triangle.']],
    ['ranking', 'reasoning', 'Order and ranking', ['Total = left rank + right rank − 1.', 'Rank from the other side = total − rank + 1.']],
    ['syllogism', 'reasoning', 'Syllogisms', ['A conclusion follows only if it is true in <b>every</b> diagram you can draw.', '“All A are B” does not mean “All B are A”, but it does mean “Some B are A”.', 'Go by the statements, not by real life.']],
    ['inequality', 'reasoning', 'Inequalities', ['Join signs only when they point the same way: A > B ≥ C gives A > C.', 'If the signs point both ways, no relation is certain.', 'One strict sign (> or <) in the chain makes the result strict.']],
    ['seating', 'reasoning', 'Seating arrangement', ['Draw five blanks. Put the fixed clues first (middle, ends).', 'Then place pairs that sit together, and test what is left.']],
    ['clock', 'reasoning', 'Clocks and calendars', ['Angle = difference of 30 × hour and 5.5 × minutes.', 'Days repeat every 7, so only the remainder matters.', 'A leap year has 29 days in February.']],
    ['npmech', 'sci', 'Physics problems: motion and force', ['v = u + at; s = ut + ½at²; v² = u² + 2as.', 'Range = u² sin 2θ ÷ g. Greatest height = u² sin²θ ÷ 2g.', 'Write the units first. They often tell you the formula.']],
    ['npheat', 'sci', 'Physics problems: heat, SHM and waves', ['Gas laws and engines need kelvin: add 273 to °C.', 'For x = A sin ωt: greatest speed Aω, greatest acceleration Aω².', 'Open pipe: f = v ÷ 2L. Closed at one end: f = v ÷ 4L.']],
    ['npelec', 'sci', 'Physics problems: electricity and magnetism', ['Capacitors add in parallel. Resistors add in series.', 'Energy in a capacitor = ½CV².', 'Z = √(R² + (X<sub>L</sub> − X<sub>C</sub>)²).']],
    ['npmod', 'sci', 'Physics problems: light, atoms and nuclei', ['Lens: 1/v − 1/u = 1/f, with signs.', 'Photon energy in eV = 1240 ÷ wavelength in nm.', 'After n half-lives, 1/2ⁿ of the sample is left.']],
    ['nchem', 'sci', 'Chemistry problems', ['Change everything to moles first.', 'pH + pOH = 14 at 25 °C.', 'E° of a cell = cathode − anode.']],
    ['hmalg', 'sci', 'Higher maths: algebra', ['For x² − px + q = 0, the roots add up to p and multiply to q.', 'Order matters: permutations. Order does not matter: combinations.', 'det(kA) = kⁿ det A for an n × n matrix.']],
    ['hmcalc', 'sci', 'Higher maths: calculus', ['The derivative is the slope. It is 0 at a maximum or a minimum.', 'Area between two curves = integral of (upper − lower).', 'sin θ ÷ θ goes to 1 as θ goes to 0.']],
    ['hmcoord', 'sci', 'Higher maths: coordinates and vectors', ['Distance of a point from a line = |ax + by + c| ÷ √(a² + b²).', 'a · b = |a||b| cos θ and |a × b| = |a||b| sin θ.', 'Ellipse: c² = a² − b². Hyperbola: c² = a² + b².']],
    ['hmtrig', 'sci', 'Higher maths: trigonometry and probability', ['sin²θ + cos²θ = 1, and sec²θ − tan²θ = 1.', 'For independent events, P(A and B) = P(A) × P(B).', 'Bayes: take 10,000 cases and count. It is quicker than the formula.']],
    ['jphy', 'sci', 'JEE level: physics', ['Split the problem into steps: first momentum or force, then energy.', 'Momentum is conserved while things stick together. Energy is conserved after that.', 'Draw the forces before you write any equation.']],
    ['jche', 'sci', 'JEE level: chemistry', ['Nernst: E = E° − (0.06/n) log (products ÷ reactants) at 25 °C.', 'Weak acid: [H⁺] = √(K<sub>a</sub> × c).', 'For salts, multiply by i, the number of ions.']],
    ['jmat', 'sci', 'JEE level: maths', ['A² − (trace)A + (determinant)I = 0 for every 2 × 2 matrix.', 'y = mx + c touches y² = 4ax when c = a/m.', 'a sin x + b cos x lies between −√(a² + b²) and √(a² + b²).']],
    ['jfig', 'sci', 'Questions with diagrams and graphs', ['Area under a speed-time graph = distance.', 'Area under a force-displacement graph = work.', 'In a circuit, find the pairs that are plainly in series or in parallel first.']],
    ['catq', 'mba', 'MBA entrance: quant', ['Two changes of a% and b% multiply. They do not add.', 'For remainders of big powers, find how often the remainders repeat.', 'If one option fits the condition, checking it is often faster than solving.']],
    ['absfig', 'mba', 'Figure series (abstract reasoning)', ['Follow one thing at a time: turning, counting, shading or place.', 'Say the rule aloud, then use it once more.', 'Use one rule to drop two options, and the other rule to choose.']],
    ['jamm', 'pg', 'IIT JAM: maths', ['The sum of the eigenvalues is the trace, and their product is the determinant.', 'A cyclic group of order n has φ(n) generators.', 'Green’s theorem turns a closed line integral into an area.']],
    ['jamn', 'pg', 'IIT JAM: physics problems', ['At 0.6c, √(1 − v²/c²) is 0.8. At 0.8c it is 0.6.', 'Box levels go as n², hydrogen levels as 1/n².', 'When heat goes from hot to cold, the total entropy always rises.']],
    ['jamk', 'pg', 'IIT JAM: chemistry problems', ['Spin-only moment = √(n(n + 2)) BM.', 'Beer–Lambert: A = εcl.', 'When [S] = K<sub>m</sub>, the rate is half of V<sub>max</sub>.']],
    ['vizfig', 'pg', 'Seeing shapes in space', ['Count in layers or columns, not one by one.', 'Each fold doubles the number of layers.', 'In a row of a cube’s net, faces two apart are opposite.']],
    ['msmath', 'multi', 'Several right answers: maths', ['Test every statement by itself. Do not stop at the first right one.', 'A wrong choice can cost you all the marks, so leave out what you cannot check.', 'Try to break a statement with a small number.']],
    ['msjam', 'multi', 'Several right answers: university maths', ['“Certainly true” means true in every such case.', 'One counterexample is enough to throw out a statement.', 'For series, check first whether the terms go to 0.']]
  ].map(function (t) { return { k: t[0], sec: t[1], n: t[2], tips: t[3] }; });

  // ids: "<topic>:<seed>" for made questions, "b:<n>" for the written bank (set with VVGen.bank)
  // "c:<id>" for current affairs (set with VVGen.current); a question past its last day is no longer made
  var BANK = [], CUR = {};
  function numeric(z) { return !!z && !z.r && /^(₹ ?)?\d[\d,]*(\.\d+)?(%|°| [^\d⁰-⁹]*)?$/.test(z.o[z.a]) && !/^which|which of (these|the)/i.test(z.q.replace(/<svg.*<\/svg>/, '')); }
  function make(id, lang) { // "n:" in front of any id = the same question with a typed answer
    if (id.slice(0, 2) !== 'n:') return make1(id, lang); var z = make1(id.slice(2), lang); if (!z) return null; z.id = id; if (numeric(z)) z.nat = +z.o[z.a].replace(/,/g, '').match(/\d+(\.\d+)?/)[0]; return z;
  }
  var SET5 = { dgraph: 1, dtable: 1 };
  function pidx(id) { var p = id.split(':'); return SET5[p[0]] ? +p[1] % 5 : hash(id + 'v') % G[p[0]].length; } // which question pattern
  function make1(id, lang) {
    var p = id.split(':'), x = R(rng(hash(id))), o, d;
    if (p[0] === 'b') { var b = BANK[+p[1]]; if (!b) return null; d = { q: b.q, a: b.o[0], w: b.o.slice(1), s: [b.e] }; o = x.sh(b.o); return many({ id: id, topic: b.t, sec: b.s, q: d.q, o: o, a: o.indexOf(d.a), s: d.s }, b.r && b.o.slice(0, b.r)); }
    if (p[0] === 'c') { var c = CUR[p[1]]; if (!c) return null; var l = c[lang] || c.en, ix = x.sh([0, 1, 2, 3]); return { id: id, topic: c.t || 'current', sec: c.t ? 'state' : 'gk', q: l[0], o: ix.map(function (j) { return l[1 + j]; }), a: ix.indexOf(0), s: [l[5]], m: c.m }; }
    var g = G[p[0]]; if (!g) return null; d = g[pidx(id)](SET5[p[0]] ? R(rng(hash(p[0] + '/' + Math.floor(p[1] / 5)))) : x, x);
    if (d.r) d.a = d.r[0]; o = d.keep || x.sh((d.r || [d.a]).concat(d.w)); var T = TOPICS.filter(function (t) { return t.k === p[0]; })[0];
    return many({ id: id, topic: p[0], sec: T.sec, q: d.q, o: o, a: o.indexOf(d.a), s: d.s, v: pidx(id), meta: d.meta }, d.r);
  }
  // "same kind, new numbers": the next seed that uses the same question pattern
  function many(z, r) { if (r) { z.r = r.map(function (t) { return z.o.indexOf(t); }).sort(); z.a = z.r[0]; } return z; } // z.r: every right option
  function similar(id) { if (id.slice(0, 2) === 'n:') return 'n:' + similar(id.slice(2)); var p = id.split(':'); if (p[0] === 'b' || p[0] === 'c') return id; var v = pidx(id), s = +p[1] + 1; while (pidx(p[0] + ':' + s) !== v) s++; return p[0] + ':' + s; }
  var api = { make: make, numeric: numeric, sets: SET5, similar: similar, topics: TOPICS, rng: rng, hash: hash, patterns: function (t) { return G[t].length; }, bank: function (b) { BANK = b; }, current: function (l) { CUR = {}; l.forEach(function (c) { CUR[c.i] = c; }); }, src: function (i) { return BANK[i]; }, holds: holds };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.VVGen = api;
})(typeof window !== 'undefined' ? window : this);

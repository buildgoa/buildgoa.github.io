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
    ['series', 'reasoning', 'Number and letter series', ['Write the gaps between the numbers. If they are not equal, look at the gaps of the gaps.', 'Then try × 2 + something, squares and cubes.']],
    ['coding', 'reasoning', 'Coding and decoding', ['Write each letter’s place: A = 1 … Z = 26. EJOTY = 5, 10, 15, 20, 25 helps.', 'Check for a shift, then a shift with the word reversed.']],
    ['odd', 'reasoning', 'Odd one out', ['Count the jumps between the letters in every group.', 'Do not pick by looks; test one rule on all four.']],
    ['relations', 'reasoning', 'Blood relations', ['Draw it: one line for brother and sister, one line down for a child, = for a couple.', 'Start from “my” in pointing questions.']],
    ['direction', 'reasoning', 'Directions', ['Draw every step on paper with north at the top.', 'Facing south, your right hand is west.', 'Distance from the start is usually a right triangle.']],
    ['ranking', 'reasoning', 'Order and ranking', ['Total = left rank + right rank − 1.', 'Rank from the other side = total − rank + 1.']],
    ['syllogism', 'reasoning', 'Syllogisms', ['A conclusion follows only if it is true in <b>every</b> diagram you can draw.', '“All A are B” does not mean “All B are A”, but it does mean “Some B are A”.', 'Go by the statements, not by real life.']],
    ['inequality', 'reasoning', 'Inequalities', ['Join signs only when they point the same way: A > B ≥ C gives A > C.', 'If the signs point both ways, no relation is certain.', 'One strict sign (> or <) in the chain makes the result strict.']],
    ['seating', 'reasoning', 'Seating arrangement', ['Draw five blanks. Put the fixed clues first (middle, ends).', 'Then place pairs that sit together, and test what is left.']],
    ['clock', 'reasoning', 'Clocks and calendars', ['Angle = difference of 30 × hour and 5.5 × minutes.', 'Days repeat every 7, so only the remainder matters.', 'A leap year has 29 days in February.']]
  ].map(function (t) { return { k: t[0], sec: t[1], n: t[2], tips: t[3] }; });

  // ids: "<topic>:<seed>" for made questions, "b:<n>" for the written bank (set with VVGen.bank)
  // "c:<id>" for current affairs (set with VVGen.current); a question past its last day is no longer made
  var BANK = [], CUR = {};
  function make(id, lang) {
    var p = id.split(':'), x = R(rng(hash(id))), o, d;
    if (p[0] === 'b') { var b = BANK[+p[1]]; if (!b) return null; d = { q: b.q, a: b.o[0], w: b.o.slice(1), s: [b.e] }; o = x.sh(b.o); return { id: id, topic: b.t, sec: b.s, q: d.q, o: o, a: o.indexOf(d.a), s: d.s }; }
    if (p[0] === 'c') { var c = CUR[p[1]]; if (!c) return null; var l = c[lang] || c.en, ix = x.sh([0, 1, 2, 3]); return { id: id, topic: c.t || 'current', sec: c.t ? 'state' : 'gk', q: l[0], o: ix.map(function (j) { return l[1 + j]; }), a: ix.indexOf(0), s: [l[5]], m: c.m }; }
    var g = G[p[0]]; if (!g) return null; d = g[hash(id + 'v') % g.length](x);
    o = d.keep || x.sh([d.a].concat(d.w)); var T = TOPICS.filter(function (t) { return t.k === p[0]; })[0];
    return { id: id, topic: p[0], sec: T.sec, q: d.q, o: o, a: o.indexOf(d.a), s: d.s, v: hash(id + 'v') % g.length, meta: d.meta };
  }
  // "same kind, new numbers": the next seed that uses the same question pattern
  function similar(id) { var p = id.split(':'); if (p[0] === 'b' || p[0] === 'c') return id; var v = hash(id + 'v') % G[p[0]].length, s = +p[1] + 1; while (hash(p[0] + ':' + s + 'v') % G[p[0]].length !== v) s++; return p[0] + ':' + s; }
  var api = { make: make, similar: similar, topics: TOPICS, rng: rng, hash: hash, patterns: function (t) { return G[t].length; }, bank: function (b) { BANK = b; }, current: function (l) { CUR = {}; l.forEach(function (c) { CUR[c.i] = c; }); }, src: function (i) { return BANK[i]; }, holds: holds };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.VVGen = api;
})(typeof window !== 'undefined' ? window : this);

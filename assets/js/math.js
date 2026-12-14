/* Math worksheet generator: addition, subtraction, multiplication facts, division facts.
   Written by an AI (Claude). Answers are computed by the program, and each problem is checked against the
   chosen rules (no negative answers, regrouping on/off, exact division) before it is used.
   Works in the browser (window.PZ_MATH) and in Node (require). */
(function (root, factory) {
  var RNG = (typeof module === 'object' && module.exports) ? require('./rng.js') : root.PZ_RNG;
  var m = factory(RNG);
  if (typeof module === 'object' && module.exports) module.exports = m;
  else root.PZ_MATH = m;
})(typeof self !== 'undefined' ? self : this, function (RNG) {
  'use strict';

  function digitsOf(n) { return String(n).split('').reverse().map(Number); }

  /* Does a + b need carrying in any column? */
  function hasCarry(a, b) {
    var x = digitsOf(a), y = digitsOf(b), carry = 0;
    for (var i = 0; i < Math.max(x.length, y.length); i++) {
      var s = (x[i] || 0) + (y[i] || 0) + carry;
      if (s >= 10) return true;
      carry = 0;
    }
    return false;
  }

  /* Does a - b need borrowing in any column? (a >= b) */
  function hasBorrow(a, b) {
    var x = digitsOf(a), y = digitsOf(b);
    for (var i = 0; i < y.length; i++) if ((x[i] || 0) < y[i]) return true;
    return false;
  }

  function randDigits(rnd, digits) {
    if (digits === 1) return rnd.int(0, 9);
    return rnd.int(Math.pow(10, digits - 1), Math.pow(10, digits) - 1);
  }

  function regroupOk(mode, has) { return mode === 'any' || (mode === 'none' && !has) || (mode === 'always' && has); }

  /* opts: {op:'add'|'sub'|'mixed'|'mul'|'div', digitsA, digitsB, regroup:'any'|'none'|'always',
           tables:[2,3,...], maxFactor:10|12, count, seed} */
  function makeProblem(rnd, op, o) {
    var a, b, t;
    for (t = 0; t < 500; t++) {
      if (op === 'add') {
        a = randDigits(rnd, o.digitsA); b = randDigits(rnd, o.digitsB);
        if (regroupOk(o.regroup, hasCarry(a, b))) return { a: a, b: b, op: '+', answer: a + b };
      } else if (op === 'sub') {
        a = randDigits(rnd, o.digitsA); b = randDigits(rnd, o.digitsB);
        if (b > a) { var s = a; a = b; b = s; }
        if (regroupOk(o.regroup, hasBorrow(a, b))) return { a: a, b: b, op: '−', answer: a - b };
      } else if (op === 'mul') {
        a = rnd.choice(o.tables); b = rnd.int(0, o.maxFactor);
        if (rnd.random() < 0.5) return { a: b, b: a, op: '×', answer: a * b };
        return { a: a, b: b, op: '×', answer: a * b };
      } else if (op === 'div') {
        var d = rnd.choice(o.tables.filter(function (x) { return x > 0; }));
        var q = rnd.int(0, o.maxFactor);
        return { a: d * q, b: d, op: '÷', answer: q };
      }
    }
    return null;
  }

  function generate(opts) {
    var rnd = RNG.make('math-' + opts.seed + '-' + opts.op);
    var o = {
      digitsA: opts.digitsA || 2, digitsB: opts.digitsB || 2, regroup: opts.regroup || 'any',
      tables: (opts.tables && opts.tables.length) ? opts.tables : [2, 3, 4, 5],
      maxFactor: opts.maxFactor || 10
    };
    if (o.digitsB > o.digitsA && (opts.op === 'sub' || opts.op === 'mixed')) o.digitsB = o.digitsA;
    if (opts.op === 'div' && !o.tables.some(function (x) { return x > 0; })) o.tables = [1];
    var problems = [], seen = {}, count = opts.count || 20;
    for (var i = 0; problems.length < count && i < count * 60; i++) {
      var op = opts.op === 'mixed' ? (rnd.random() < 0.5 ? 'add' : 'sub') : opts.op;
      var p = makeProblem(rnd, op, o);
      if (!p) continue;
      var key = p.a + p.op + p.b;
      // Avoid repeats while there are enough different problems; allow them once the pool runs dry.
      if (seen[key] && i < count * 30) continue;
      seen[key] = 1;
      problems.push(p);
    }
    if (problems.length < count) return { ok: false, reason: 'rules' };
    return { ok: true, problems: problems, seed: String(opts.seed), opts: opts };
  }

  return { generate: generate, hasCarry: hasCarry, hasBorrow: hasBorrow };
});

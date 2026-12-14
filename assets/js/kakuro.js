/* Kakuro (Cross Sums) generator and solver.
   Written by an AI (Claude). Rules: put 1-9 in the white cells; each run of white cells adds up to its clue;
   a digit is not repeated inside one run. A puzzle is returned only after the solver has counted
   exactly one solution and it equals the stored answer.
   Works in the browser (window.PZ_KAKURO) and in Node (require). */
(function (root, factory) {
  var RNG = (typeof module === 'object' && module.exports) ? require('./rng.js') : root.PZ_RNG;
  var m = factory(RNG);
  if (typeof module === 'object' && module.exports) module.exports = m;
  else root.PZ_KAKURO = m;
})(typeof self !== 'undefined' ? self : this, function (RNG) {
  'use strict';

  // combos[len][total] = list of bitmasks (bit d-1 set = digit d used)
  var COMBOS = [];
  (function () {
    for (var len = 0; len <= 9; len++) { COMBOS.push([]); for (var t = 0; t <= 45; t++) COMBOS[len].push([]); }
    for (var mask = 1; mask < 512; mask++) {
      var n = 0, s = 0;
      for (var d = 1; d <= 9; d++) if (mask & (1 << (d - 1))) { n++; s += d; }
      COMBOS[n][s].push(mask);
    }
  })();

  function combos(total, len) { return (len <= 9 && total <= 45 && total >= 0) ? COMBOS[len][total] : []; }
  function maskDigits(mask) { var o = []; for (var d = 1; d <= 9; d++) if (mask & (1 << (d - 1))) o.push(d); return o; }

  /* white: boolean grid R x C (row 0 and column 0 are always clue/black cells) */
  function runs(white) {
    var R = white.length, C = white[0].length, out = [], r, c, s;
    for (r = 0; r < R; r++) {
      c = 0;
      while (c < C) {
        if (white[r][c]) {
          s = c; while (c < C && white[r][c]) c++;
          var cells = []; for (var k = s; k < c; k++) cells.push([r, k]);
          out.push({ kind: 'h', clue: [r, s - 1], cells: cells });
        } else c++;
      }
    }
    for (c = 0; c < C; c++) {
      r = 0;
      while (r < R) {
        if (white[r][c]) {
          s = r; while (r < R && white[r][c]) r++;
          var cells2 = []; for (var k2 = s; k2 < r; k2++) cells2.push([k2, c]);
          out.push({ kind: 'v', clue: [s - 1, c], cells: cells2 });
        } else r++;
      }
    }
    return out;
  }

  function validPattern(g, maxrun) {
    var R = g.length, C = g[0].length, whites = [], r, c;
    for (r = 0; r < R; r++) for (c = 0; c < C; c++) if (g[r][c]) whites.push([r, c]);
    if (whites.length < (R - 1) * (C - 1) * 0.55) return false;
    var rs = runs(g);
    for (var i = 0; i < rs.length; i++) if (rs[i].cells.length < 2 || rs[i].cells.length > maxrun) return false;
    var seen = {}, st = [whites[0]], cnt = 1;
    seen[whites[0][0] + ',' + whites[0][1]] = 1;
    while (st.length) {
      var p = st.pop();
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var nr = p[0] + d[0], nc = p[1] + d[1], k = nr + ',' + nc;
        if (nr >= 0 && nr < R && nc >= 0 && nc < C && g[nr][nc] && !seen[k]) { seen[k] = 1; cnt++; st.push([nr, nc]); }
      });
    }
    return cnt === whites.length;
  }

  function makePattern(R, C, rnd, density, maxrun) {
    for (var t = 0; t < 5000; t++) {
      var g = [], r, c;
      for (r = 0; r < R; r++) { g.push([]); for (c = 0; c < C; c++) g[r].push(false); }
      for (r = 1; r < R; r++) for (c = 1; c < C; c++) g[r][c] = rnd.random() > density;
      for (r = 1; r < R; r++) for (c = 1; c < C; c++) {   // point symmetry, for a tidy look
        var rr = R - r, cc = C - c;
        if (rr >= 1 && rr < R && cc >= 1 && cc < C) g[rr][cc] = g[r][c];
      }
      if (validPattern(g, maxrun)) return g;
    }
    return null;
  }

  function cellIndex(white) {
    var idx = {}, list = [], R = white.length, C = white[0].length;
    for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) if (white[r][c]) { idx[r + ',' + c] = list.length; list.push([r, c]); }
    return { idx: idx, list: list };
  }

  /* Fill white cells with digits so no run repeats a digit. */
  function fill(white, rnd) {
    var rs = runs(white), ci = cellIndex(white), n = ci.list.length;
    var cellRuns = []; for (var i = 0; i < n; i++) cellRuns.push([]);
    var runCells = rs.map(function (run, ri) {
      return run.cells.map(function (x) { var k = ci.idx[x[0] + ',' + x[1]]; cellRuns[k].push(ri); return k; });
    });
    var val = new Array(n).fill(0), steps = 0;
    function rec(i) {
      if (i === n) return true;
      if (++steps > 200000) return false;
      var used = 0;
      cellRuns[i].forEach(function (ri) { runCells[ri].forEach(function (k) { if (val[k]) used |= 1 << (val[k] - 1); }); });
      var opts = []; for (var d = 1; d <= 9; d++) if (!(used & (1 << (d - 1)))) opts.push(d);
      rnd.shuffle(opts);
      for (var j = 0; j < opts.length; j++) { val[i] = opts[j]; if (rec(i + 1)) return true; val[i] = 0; }
      return false;
    }
    return rec(0) ? { ci: ci, val: val } : null;
  }

  /* Count solutions up to `limit`. totals[ri] = clue of run ri. forbid = {k, d} optional (cell k must not be d). */
  function solve(white, totals, limit, forbid) {
    var rs = runs(white), ci = cellIndex(white), n = ci.list.length;
    var cellRuns = []; for (var i = 0; i < n; i++) cellRuns.push([]);
    var info = [];
    for (var ri = 0; ri < rs.length; ri++) {
      var cs = combos(totals[ri], rs[ri].cells.length);
      if (!cs.length) return { count: 0, first: null };
      var cells = rs[ri].cells.map(function (x) { var k = ci.idx[x[0] + ',' + x[1]]; cellRuns[k].push(ri); return k; });
      info.push({ total: totals[ri], cells: cells, cs: cs });
    }
    var val = new Array(n).fill(0), count = 0, first = null;
    function cand(k) {
      var s = 511;
      if (forbid && forbid.k === k) s &= ~(1 << (forbid.d - 1));
      for (var a = 0; a < cellRuns[k].length; a++) {
        var inf = info[cellRuns[k][a]], used = 0, ok = 0;
        for (var b = 0; b < inf.cells.length; b++) { var v = val[inf.cells[b]]; if (v) used |= 1 << (v - 1); }
        for (var q = 0; q < inf.cs.length; q++) if ((inf.cs[q] & used) === used) ok |= inf.cs[q] & ~used;
        s &= ok;
      }
      return s;
    }
    function popcount(x) { var c = 0; while (x) { x &= x - 1; c++; } return c; }
    function rec() {
      if (count >= limit) return;
      var best = -1, bc = 0, bn = 99;
      for (var k = 0; k < n; k++) {
        if (val[k]) continue;
        var cs = cand(k), pc = popcount(cs);
        if (pc < bn) { best = k; bc = cs; bn = pc; if (pc <= 1) break; }
      }
      if (best < 0) {
        for (var a = 0; a < info.length; a++) {
          var s = 0; for (var b = 0; b < info[a].cells.length; b++) s += val[info[a].cells[b]];
          if (s !== info[a].total) return;
        }
        count++; if (!first) first = val.slice();
        return;
      }
      for (var d = 1; d <= 9; d++) {
        if (!(bc & (1 << (d - 1)))) continue;
        val[best] = d; rec(); val[best] = 0;
        if (count >= limit) return;
      }
    }
    rec();
    return { count: count, first: first, cells: ci.list };
  }

  function totalsFrom(white, val, ci) {
    return runs(white).map(function (run) {
      return run.cells.reduce(function (s, x) { return s + val[ci.idx[x[0] + ',' + x[1]]]; }, 0);
    });
  }

  function toPuzzle(white, totals, val, ci, seed, size) {
    var rs = runs(white), sol = [];
    for (var r = 0; r < white.length; r++) { sol.push([]); for (var c = 0; c < white[0].length; c++) sol[r].push(0); }
    ci.list.forEach(function (x, k) { sol[x[0]][x[1]] = val[k]; });
    return {
      size: size, seed: String(seed),
      white: white.map(function (row) { return row.map(function (x) { return x ? 1 : 0; }); }),
      runs: rs.map(function (run, i) { return { kind: run.kind, clue: run.clue, cells: run.cells, total: totals[i] }; }),
      solution: sol
    };
  }

  /* size = full grid incl. the clue row/column (5 = 4x4 play area). */
  function generate(size, seed, opts) {
    opts = opts || {};
    var rnd = RNG.make('kakuro-' + size + '-' + seed);
    var maxrun = opts.maxrun || (size <= 6 ? 4 : 5), density = opts.density || 0.25;
    for (var t = 0; t < (opts.tries || 200); t++) {
      var white = makePattern(size, size, rnd, density, maxrun);
      if (!white) continue;
      var f = fill(white, rnd);
      if (!f) continue;
      var ci = f.ci, val = f.val;
      for (var rep = 0; rep < (opts.repairs || 60); rep++) {
        var totals = totalsFrom(white, val, ci);
        var res = solve(white, totals, 2);
        if (res.count === 1) {
          var p = toPuzzle(white, totals, res.first, ci, seed, size);
          if (verify(p)) return p;
          break;
        }
        // Find a second solution and change one cell where the two differ (keeping runs repeat-free).
        var diff = [];
        if (res.count >= 2) {
          var first = res.first;
          for (var k = 0; k < first.length; k++) {
            var other = solve(white, totals, 1, { k: k, d: first[k] });
            if (other.count) {
              for (var j = 0; j < first.length; j++) if (other.first[j] !== first[j]) diff.push(j);
              break;
            }
          }
        }
        if (!diff.length) for (var j2 = 0; j2 < val.length; j2++) diff.push(j2);
        var cell = rnd.choice(diff), used = 0, here = ci.list[cell];
        runs(white).forEach(function (run) {
          var inRun = run.cells.some(function (x) { return x[0] === here[0] && x[1] === here[1]; });
          if (inRun) run.cells.forEach(function (x) { var kk = ci.idx[x[0] + ',' + x[1]]; if (kk !== cell) used |= 1 << (val[kk] - 1); });
        });
        var cands = [];
        for (var d = 1; d <= 9; d++) if (!(used & (1 << (d - 1))) && d !== val[cell]) cands.push({ d: d, w: -Math.abs(d - 5) + rnd.random() * 2 });
        cands.sort(function (a, b) { return a.w - b.w; });
        if (cands.length) val[cell] = cands[0].d;
      }
    }
    return null;
  }

  /* Re-check a stored puzzle from its clues only: exactly one solution, equal to the stored one,
     every run sums to its clue with no repeated digit. */
  function verify(p) {
    var white = p.white.map(function (row) { return row.map(function (x) { return !!x; }); });
    var rs = runs(white);
    if (rs.length !== p.runs.length) return false;
    var totals = p.runs.map(function (r) { return r.total; });
    var res = solve(white, totals, 2);
    if (res.count !== 1) return false;
    for (var k = 0; k < res.cells.length; k++) {
      var x = res.cells[k];
      if (p.solution[x[0]][x[1]] !== res.first[k]) return false;
    }
    for (var i = 0; i < p.runs.length; i++) {
      var ds = p.runs[i].cells.map(function (x) { return p.solution[x[0]][x[1]]; });
      var sum = ds.reduce(function (a, b) { return a + b; }, 0);
      if (sum !== p.runs[i].total) return false;
      if (new Set(ds).size !== ds.length) return false;
    }
    return true;
  }

  return { combos: combos, maskDigits: maskDigits, runs: runs, solve: solve, generate: generate, verify: verify };
});

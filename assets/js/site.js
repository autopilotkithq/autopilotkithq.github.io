/* Shared page code: paper size (A4 / Letter), printing, and drawing of puzzle grids as SVG.
   Written by an AI (Claude). No tracking, no cookies; the chosen paper size is kept in this browser only. */
(function () {
  'use strict';
  var SITE = window.SITE_CONFIG || {};

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---- paper size ---- */
  function defaultPaper() {
    var l = (navigator.language || '').toLowerCase();
    return /^(en-us|en-ca|es-mx|fr-ca)$/.test(l) || l === 'en' ? 'letter' : 'a4';
  }
  function getPaper() {
    var q = /[?&]paper=(a4|letter)\b/.exec(location.search);
    if (q) return q[1];
    try { return localStorage.getItem('paper') || defaultPaper(); } catch (e) { return defaultPaper(); }
  }
  function setPaper(p) {
    try { localStorage.setItem('paper', p); } catch (e) { /* private mode */ }
    var st = document.getElementById('page-size');
    if (!st) { st = document.createElement('style'); st.id = 'page-size'; document.head.appendChild(st); }
    st.textContent = '@page { size: ' + (p === 'letter' ? 'letter' : 'A4') + ' portrait; margin: 13mm 14mm; }';
    document.querySelectorAll('[data-paper-label]').forEach(function (el) { el.textContent = p === 'letter' ? 'US Letter' : 'A4'; });
    document.querySelectorAll('input[name="paper"]').forEach(function (r) { r.checked = r.value === p; });
  }
  function initPaper() {
    setPaper(getPaper());
    document.querySelectorAll('input[name="paper"]').forEach(function (r) {
      r.addEventListener('change', function () { if (r.checked) setPaper(r.value); });
    });
  }

  /* ---- word search grid ---- */
  function wordSearchSVG(p, opt) {
    opt = opt || {};
    var n = p.size, cs = 10, W = n * cs, out = [];
    var fs = opt.large ? 7.2 : 6.2;
    var ff = p.lang === 'ja' ? 'Hiragino Sans, Noto Sans JP, Yu Gothic, Meiryo, sans-serif' : 'Arial, Helvetica, sans-serif';
    out.push('<svg class="gridsvg" viewBox="-1 -1 ' + (W + 2) + ' ' + (W + 2) + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' +
      esc(opt.label || 'Word search grid') + '">');
    out.push('<rect x="-0.5" y="-0.5" width="' + (W + 1) + '" height="' + (W + 1) + '" fill="#fff" stroke="#111" stroke-width="0.6" rx="1.5"/>');
    if (opt.answers) {
      p.words.forEach(function (w) {
        var a = p.place[w][0], b = p.place[w][p.place[w].length - 1];
        out.push('<line x1="' + (a[1] * cs + 5) + '" y1="' + (a[0] * cs + 5) + '" x2="' + (b[1] * cs + 5) + '" y2="' + (b[0] * cs + 5) +
          '" stroke="#f59e0b" stroke-opacity="0.45" stroke-width="7.4" stroke-linecap="round"/>');
      });
    }
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
      out.push('<text x="' + (c * cs + 5) + '" y="' + (r * cs + 5) + '" font-size="' + fs + '" font-family="' + ff +
        '" font-weight="600" text-anchor="middle" dominant-baseline="central" fill="#111">' + esc(p.grid[r][c]) + '</text>');
    }
    out.push('</svg>');
    return out.join('');
  }

  /* ---- Kakuro grid ---- */
  function kakuroSVG(p, opt) {
    opt = opt || {};
    var n = p.size, cs = 10, W = n * cs, out = [], clue = {};
    p.runs.forEach(function (run) {
      var k = run.clue[0] + ',' + run.clue[1];
      clue[k] = clue[k] || {};
      clue[k][run.kind] = run.total;
    });
    out.push('<svg class="gridsvg" viewBox="-0.6 -0.6 ' + (W + 1.2) + ' ' + (W + 1.2) + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' +
      esc(opt.label || 'Kakuro grid') + '">');
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
      var x = c * cs, y = r * cs;
      if (p.white[r][c]) {
        out.push('<rect x="' + x + '" y="' + y + '" width="' + cs + '" height="' + cs + '" fill="#fff" stroke="#333" stroke-width="0.35"/>');
        if (opt.answers) {
          out.push('<text x="' + (x + 5) + '" y="' + (y + 5.3) + '" font-size="6.4" font-family="Arial, Helvetica, sans-serif" font-weight="700" text-anchor="middle" dominant-baseline="central" fill="#1d4ed8">' + p.solution[r][c] + '</text>');
        }
      } else {
        out.push('<rect x="' + x + '" y="' + y + '" width="' + cs + '" height="' + cs + '" fill="#cfcfcf" stroke="#333" stroke-width="0.35"/>');
        var k2 = clue[r + ',' + c];
        if (k2) {
          out.push('<line x1="' + x + '" y1="' + y + '" x2="' + (x + cs) + '" y2="' + (y + cs) + '" stroke="#333" stroke-width="0.35"/>');
          if (k2.h !== undefined) out.push('<text x="' + (x + 7.1) + '" y="' + (y + 3.6) + '" font-size="3.6" font-family="Arial, Helvetica, sans-serif" font-weight="700" text-anchor="middle" dominant-baseline="central" fill="#111">' + k2.h + '</text>');
          if (k2.v !== undefined) out.push('<text x="' + (x + 2.9) + '" y="' + (y + 7.0) + '" font-size="3.6" font-family="Arial, Helvetica, sans-serif" font-weight="700" text-anchor="middle" dominant-baseline="central" fill="#111">' + k2.v + '</text>');
        }
      }
    }
    out.push('<rect x="0" y="0" width="' + W + '" height="' + W + '" fill="none" stroke="#111" stroke-width="0.9"/>');
    out.push('</svg>');
    return out.join('');
  }

  function footer(code) {
    var url = SITE.url || '';
    var note = document.documentElement.lang === 'ja'
      ? 'コード ' + esc(code) + '・AI（Claude）が作り、プログラムで確かめました'
      : 'Code ' + esc(code) + ' · made by AI (Claude), checked by a program';
    return '<div class="sheet-foot"><span>' + esc(url.replace(/^https?:\/\//, '')) + '</span><span>' + note + '</span></div>';
  }

  function setStatus(el, msg, kind) {
    if (!el) return;
    el.textContent = msg || '';
    el.className = 'status' + (kind ? ' ' + kind : '');
  }

  document.addEventListener('DOMContentLoaded', function () {
    initPaper();
    document.querySelectorAll('[data-print]').forEach(function (b) { b.addEventListener('click', function () { window.print(); }); });
  });

  window.PZ_SITE = { esc: esc, wordSearchSVG: wordSearchSVG, kakuroSVG: kakuroSVG, footer: footer, setStatus: setStatus, getPaper: getPaper };
})();

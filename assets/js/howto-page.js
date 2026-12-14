/* Kakuro how-to page: worked example, combination finder, practice boards. Written by an AI (Claude). */
(function () {
  'use strict';
  var S = window.PZ_SITE, K = window.PZ_KAKURO, BOARDS = window.PZ_KAKURO_PRACTICE;
  var $ = function (id) { return document.getElementById(id); };

  /* ---- combination finder ---- */
  function combosText(total, len) {
    return K.combos(total, len).map(function (m) { return K.maskDigits(m).join(' + '); });
  }
  function findCombos() {
    var total = +$('c-total').value, len = +$('c-len').value, out = $('c-out');
    var list = combosText(total, len);
    if (!list.length) { out.innerHTML = '<p>No way: ' + len + ' different digits from 1–9 cannot add up to ' + total + '.</p>'; return; }
    out.innerHTML = '<p><b>' + total + ' in ' + len + ' squares</b> — ' + list.length + ' way' + (list.length > 1 ? 's' : '') + ':</p><p class="code" style="display:inline-block">' +
      list.map(S.esc).join('<br>') + '</p>';
  }
  function uniqueTable() {
    var rows = [];
    for (var len = 2; len <= 9; len++) for (var t = 1; t <= 45; t++) {
      var c = K.combos(t, len);
      if (c.length === 1) rows.push('<tr><td>' + t + '</td><td>' + len + '</td><td>' + K.maskDigits(c[0]).join(' + ') + '</td></tr>');
    }
    $('unique-body').innerHTML = rows.join('');
  }

  /* ---- practice boards ---- */
  function clueSVG(h, v) {
    var s = '<svg viewBox="0 0 10 10" aria-hidden="true"><line x1="0" y1="0" x2="10" y2="10" stroke="#555" stroke-width="0.4"/>';
    if (h !== undefined) s += '<text x="7.1" y="3.6" font-size="3.6" font-weight="700" text-anchor="middle" dominant-baseline="central" font-family="Arial">' + h + '</text>';
    if (v !== undefined) s += '<text x="2.9" y="7" font-size="3.6" font-weight="700" text-anchor="middle" dominant-baseline="central" font-family="Arial">' + v + '</text>';
    return s + '</svg>';
  }
  function renderBoard(idx) {
    var p = BOARDS[idx], n = p.size, clue = {};
    p.runs.forEach(function (r) { var k = r.clue.join(','); clue[k] = clue[k] || {}; clue[k][r.kind] = r.total; });
    var b = $('board');
    b.style.gridTemplateColumns = 'repeat(' + n + ', auto)';
    var html = '';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
      if (p.white[r][c]) {
        html += '<div class="wc" data-r="' + r + '" data-c="' + c + '"><input inputmode="numeric" maxlength="1" aria-label="Row ' + r + ', column ' + c + '"></div>';
      } else {
        var k = clue[r + ',' + c];
        html += '<div class="bc">' + (k ? clueSVG(k.h, k.v) : '') + '</div>';
      }
    }
    b.innerHTML = html;
    b.querySelectorAll('input').forEach(function (inp) {
      inp.addEventListener('input', function () {
        inp.value = inp.value.replace(/[^1-9]/g, '').slice(-1);
        inp.parentNode.classList.remove('wrong', 'right');
        if (allFilled()) check(true);
      });
    });
    $('p-status').textContent = '';
    document.querySelectorAll('[data-board]').forEach(function (btn) { btn.setAttribute('aria-pressed', String(+btn.dataset.board === idx)); });
    current = idx;
  }
  var current = 1;
  function cells() { return [].slice.call($('board').querySelectorAll('.wc')); }
  function allFilled() { return cells().every(function (d) { return d.querySelector('input').value; }); }
  function answer(d) { return BOARDS[current].solution[+d.dataset.r][+d.dataset.c]; }
  function check(quiet) {
    var wrong = 0, empty = 0;
    cells().forEach(function (d) {
      var v = d.querySelector('input').value;
      d.classList.remove('wrong', 'right');
      if (!v) { empty++; return; }
      if (+v === answer(d)) d.classList.add('right'); else { d.classList.add('wrong'); wrong++; }
    });
    var msg = wrong ? wrong + ' square' + (wrong > 1 ? 's are' : ' is') + ' not right yet (red).' : (empty ? 'So far so good. ' + empty + ' to go.' : 'Solved! Well done.');
    if (!quiet || !wrong) $('p-status').textContent = msg;
    else $('p-status').textContent = msg;
  }
  function hint() {
    var target = cells().filter(function (d) { var v = d.querySelector('input').value; return !v || +v !== answer(d); });
    if (!target.length) { check(); return; }
    var d = target[0];
    d.querySelector('input').value = answer(d);
    d.classList.remove('wrong'); d.classList.add('right', 'given');
    if (allFilled()) check(true); else $('p-status').textContent = 'One square filled in for you.';
  }
  function reveal() {
    cells().forEach(function (d) { d.querySelector('input').value = answer(d); d.classList.remove('wrong'); d.classList.add('right'); });
    $('p-status').textContent = 'Here is the solution. Try the next board!';
  }

  document.addEventListener('DOMContentLoaded', function () {
    $('example').innerHTML = S.kakuroSVG(BOARDS[0], { label: 'Worked example, a 2 by 2 Kakuro' });
    $('example-ans').innerHTML = S.kakuroSVG(BOARDS[0], { answers: true, label: 'Worked example solved' });
    uniqueTable();
    $('c-total').addEventListener('input', findCombos);
    $('c-len').addEventListener('change', findCombos);
    findCombos();
    document.querySelectorAll('[data-board]').forEach(function (btn) { btn.addEventListener('click', function () { renderBoard(+btn.dataset.board); }); });
    $('p-check').addEventListener('click', function () { check(false); });
    $('p-hint').addEventListener('click', hint);
    $('p-reveal').addEventListener('click', reveal);
    renderBoard(1);
  });
})();

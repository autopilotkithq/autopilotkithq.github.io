/* Math worksheet page. Written by an AI (Claude). */
(function () {
  'use strict';
  var S = window.PZ_SITE, M = window.PZ_MATH, RNG = window.PZ_RNG;
  var $ = function (id) { return document.getElementById(id); };
  var code = RNG.newCode();
  var NAMES = { add: 'Addition', sub: 'Subtraction', mixed: 'Addition and Subtraction', mul: 'Multiplication Facts', div: 'Division Facts' };

  function radio(name) { var r = document.querySelector('input[name="' + name + '"]:checked'); return r ? r.value : null; }

  function settings() {
    var op = $('m-op').value;
    var tables = [].slice.call(document.querySelectorAll('input[name="m-table"]:checked')).map(function (x) { return +x.value; });
    return {
      op: op, digitsA: +$('m-da').value, digitsB: +$('m-db').value, regroup: radio('m-regroup'),
      tables: tables, maxFactor: +radio('m-max'), count: +$('m-count').value, seed: code,
      format: radio('m-format'), large: $('m-large').checked, answers: $('m-answers').checked
    };
  }

  function syncControls() {
    var op = $('m-op').value, facts = op === 'mul' || op === 'div';
    $('m-addsub').hidden = facts;
    $('m-facts').hidden = !facts;
    var fmt = radio('m-format'), cnt = $('m-count'), keep = cnt.value;
    var large = $('m-large').checked;
    var opts = fmt === 'vertical' ? (large ? [12, 20] : [12, 20, 30]) : (large ? [12, 20] : [20, 30, 40]);
    cnt.innerHTML = opts.map(function (n) { return '<option>' + n + '</option>'; }).join('');
    cnt.value = opts.indexOf(+keep) >= 0 ? keep : '20';
  }

  function describe(o) {
    if (o.op === 'mul' || o.op === 'div') {
      return (o.tables.length ? o.tables.join(', ') : '') + (o.op === 'mul' ? ' times tables' : ' as divisors') + ', up to ' + o.maxFactor;
    }
    var rg = { any: '', none: ', no regrouping', always: ', with regrouping' }[o.regroup];
    return o.digitsA + '-digit and ' + o.digitsB + '-digit numbers' + rg;
  }

  function problemHTML(p, i, o, showAns) {
    var num = '<span class="mp-n">' + (i + 1) + '.</span>';
    if (o.format === 'vertical') {
      return '<div class="mp vert">' + num + '<div class="mp-body"><div>' + p.a + '</div><div><span class="mp-op">' + p.op + '</span>' + p.b +
        '</div><div class="mp-ans">' + (showAns ? p.answer : '&nbsp;') + '</div></div></div>';
    }
    return '<div class="mp horiz">' + num + '<span>' + p.a + ' ' + p.op + ' ' + p.b + ' = </span><span class="mp-blank">' + (showAns ? p.answer : '') + '</span></div>';
  }

  function build() {
    var o = settings();
    if ((o.op === 'mul' || o.op === 'div') && !o.tables.length) { $('sheets').innerHTML = ''; S.setStatus($('m-status'), 'Tick at least one times table.', 'err'); return; }
    if (o.op === 'div' && o.tables.length === 1 && o.tables[0] === 0) { $('sheets').innerHTML = ''; S.setStatus($('m-status'), 'Division needs a table other than 0.', 'err'); return; }
    if ((o.op === 'sub' || o.op === 'mixed') && o.digitsB > o.digitsA) o.digitsB = o.digitsA; // the bottom number is never longer than the top
    if ((o.op === 'sub' || o.op === 'mixed') && o.regroup === 'always' && o.digitsA === 1) {
      $('sheets').innerHTML = ''; S.setStatus($('m-status'), 'One-digit subtraction never needs borrowing. Choose 2 digits or another regrouping setting.', 'err'); return;
    }
    var r = M.generate(o);
    if (!r.ok) {
      $('sheets').innerHTML = ''; S.setStatus($('m-status'), 'These rules give too few different problems (for example one-digit subtraction always without regrouping). Change a setting.', 'err');
      return;
    }
    var cols = o.format === 'vertical' ? (o.large ? 4 : 5) : (o.large ? 2 : 3);
    var title = NAMES[o.op];
    var sheet = function (ans) {
      return '<section class="sheet math' + (o.large ? ' large' : '') + '"><div class="sheet-head"><h2 class="sheet-title">' + title + (ans ? ' — Answers' : '') +
        '</h2><span class="sheet-meta">' + r.problems.length + ' problems</span></div>' +
        (ans ? '' : '<div class="sheet-name"><span>Name</span><span>Date</span><span>Score &nbsp; &nbsp; / ' + r.problems.length + '</span></div>') +
        '<p class="directions">' + S.esc(describe(o)) + '</p>' +
        '<div class="math-grid ' + o.format + '" style="grid-template-columns:repeat(' + cols + ',1fr)">' +
        r.problems.map(function (p, i) { return problemHTML(p, i, o, ans); }).join('') + '</div>' +
        S.footer('M-' + o.op + '-' + code) + '</section>';
    };
    $('sheets').innerHTML = sheet(false) + (o.answers ? sheet(true) : '');
    S.setStatus($('m-status'), 'Answers computed and checked by the program.', 'ok');
  }

  document.addEventListener('DOMContentLoaded', function () {
    var box = $('m-tables');
    for (var t = 0; t <= 12; t++) {
      box.insertAdjacentHTML('beforeend', '<label><input type="checkbox" name="m-table" value="' + t + '"' + ([2, 3, 4, 5].indexOf(t) >= 0 ? ' checked' : '') + '> ' + t + '</label>');
    }
    syncControls();
    document.querySelectorAll('#m-form select, #m-form input').forEach(function (el) {
      el.addEventListener('change', function () {
        if (el.id === 'm-op' || el.name === 'm-format' || el.id === 'm-large') syncControls();
        if (el.name !== 'paper') build();
      });
    });
    $('m-new').addEventListener('click', function () { code = RNG.newCode(); build(); });
    build();
  });
})();

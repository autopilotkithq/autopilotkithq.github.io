/* Printable puzzles page (English word search + Kakuro) and the Japanese word search page.
   Written by an AI (Claude). */
(function () {
  'use strict';
  var S = window.PZ_SITE, WS = window.PZ_WS, K = window.PZ_KAKURO, TH = window.PZ_THEMES, RNG = window.PZ_RNG;
  var LANG = document.documentElement.lang === 'ja' ? 'ja' : 'en';
  var $ = function (id) { return document.getElementById(id); };

  var TXT = LANG === 'ja' ? {
    title: 'ことば探し', answers: 'こたえ', name: 'なまえ', date: 'ひづけ',
    dirs: { easy: 'ことばは → と ↓ の向きに入っています。', normal: 'ことばは → ↓ ↘ ↗ の向きに入っています。', hard: 'ことばは 8つの向き（さかさまも）に入っています。' },
    made: function (n) { return n + 'こ の ことばが、どれも ちょうど1回だけ 入っていることを プログラムで たしかめました。'; },
    problems: {
      'ja-chars': function (p) { return '「' + p.word + '」：ひらがな・カタカナだけ使えます。'; },
      duplicate: function (p) { return '「' + p.word + '」が2回あります。'; },
      short: function (p) { return '「' + p.word + '」：' + p.min + '文字以上にしてください。'; },
      long: function (p) { return '「' + p.word + '」：盤のマスの数（' + p.max + '）より長いです。'; },
      inside: function (p) { return '「' + p.word + '」は「' + p.other + '」の中に入っているので、1回だけにできません。'; },
      none: function () { return 'ことばを入れてください。'; },
      'too-many': function () { return 'ことばが多すぎます。減らすか、盤を大きくしてください。'; },
      'no-grid': function () { return 'この組み合わせでは盤が作れませんでした。ことばを減らすか、盤を大きくしてください。'; }
    },
    custom: '自分のことば'
  } : {
    title: 'Word Search', answers: 'Answers', name: 'Name', date: 'Date',
    dirs: { easy: 'Words go left to right (→) and top to bottom (↓).', normal: 'Words go →, ↓ and diagonally (↘ ↗).', hard: 'Words go in all 8 directions, also backwards.' },
    made: function (n) { return 'Checked by a program: each of the ' + n + ' words appears exactly once.'; },
    problems: {
      'en-chars': function (p) { return '"' + p.word + '": use letters A–Z only.'; },
      duplicate: function (p) { return '"' + p.word + '" is in the list twice.'; },
      short: function (p) { return '"' + p.word + '": use at least ' + p.min + ' letters.'; },
      long: function (p) { return '"' + p.word + '" is longer than the grid (' + p.max + ').'; },
      inside: function (p) { return '"' + p.word + '" is inside "' + p.other + '", so it could not appear only once.'; },
      none: function () { return 'Add some words first.'; },
      'too-many': function () { return 'Too many letters for this grid. Remove words or choose a bigger grid.'; },
      'no-grid': function () { return 'Could not fit these words. Remove a few or choose a bigger grid.'; }
    },
    custom: 'My own words'
  };

  /* ---------------- word search ---------------- */
  var themes = TH[LANG];
  var wsCode = RNG.newCode();

  function wordCountFor(size) { return LANG === 'ja' ? ({ 7: 6, 8: 8, 10: 10 }[size] || 8) : Math.min(size, 14); }

  function fillThemeWords() {
    var t = $('ws-theme').value;
    if (t === '__custom') return;
    var size = +$('ws-size').value;
    var list = themes[t].filter(function (w) { return w.length <= size; });
    var rnd = RNG.make(t + wsCode);
    list = rnd.shuffle(list.slice());
    // Keep the letters to about half the grid, so a theme with long words still fits.
    var pick = [], letters = 0, want = wordCountFor(size), room = Math.floor(size * size * 0.55);
    for (var i = 0; i < list.length && pick.length < want; i++) {
      if (letters + list[i].length <= room) { pick.push(list[i]); letters += list[i].length; }
    }
    $('ws-words').value = pick.join('\n');
  }

  function buildWordSearch() {
    var size = +$('ws-size').value, level = document.querySelector('input[name="ws-level"]:checked').value;
    var large = $('ws-large').checked, withAns = $('ws-answers').checked;
    var words = $('ws-words').value.split(/[\n,、]+/);
    var t0 = Date.now();
    var p = WS.generate({ words: words, lang: LANG, size: size, level: level, seed: wsCode });
    if (!p.ok) {
      S.setStatus($('ws-status'), p.problems.slice(0, 3).map(function (x) { return (TXT.problems[x.type] || String)(x); }).join(' '), 'err');
      return;
    }
    // Belt and braces: re-check before showing.
    if (!WS.verify(p.grid, p.words, p.place) || WS.blockedHits(p.grid, p.words, p.place, LANG).length) {
      $('sheets').innerHTML = ''; S.setStatus($('ws-status'), 'Internal check failed. Please press "New puzzle".', 'err');
      return;
    }
    var theme = $('ws-theme').value === '__custom' ? '' : $('ws-theme').value;
    var head = function (sub) {
      return '<div class="sheet-head"><h2 class="sheet-title">' + S.esc(TXT.title + (theme ? (LANG === 'ja' ? '　' : ': ') + theme : '') + (sub ? ' — ' + sub : '')) +
        '</h2><span class="sheet-meta">' + size + '×' + size + '</span></div>';
    };
    var cls = 'sheet' + (large ? ' large' : '');
    var html = '<section class="' + cls + '">' + head('') +
      '<div class="sheet-name"><span>' + TXT.name + '</span><span>' + TXT.date + '</span></div>' +
      '<p class="directions">' + TXT.dirs[level] + '</p>' +
      S.wordSearchSVG(p, { large: large, label: TXT.title }) +
      '<ul class="wordlist">' + p.words.map(function (w) { return '<li>' + S.esc(w) + '</li>'; }).join('') + '</ul>' +
      S.footer('WS-' + wsCode) + '</section>';
    if (withAns) {
      html += '<section class="' + cls + '">' + head(TXT.answers) + S.wordSearchSVG(p, { large: large, answers: true, label: TXT.answers }) +
        S.footer('WS-' + wsCode) + '</section>';
    }
    $('sheets').innerHTML = html;
    S.setStatus($('ws-status'), TXT.made(p.words.length) + ' (' + (Date.now() - t0) + ' ms)', 'ok');
  }

  function initWordSearch() {
    var sel = $('ws-theme');
    Object.keys(themes).forEach(function (t) { var o = document.createElement('option'); o.value = t; o.textContent = t; sel.appendChild(o); });
    var o2 = document.createElement('option'); o2.value = '__custom'; o2.textContent = TXT.custom; sel.appendChild(o2);
    sel.addEventListener('change', function () { fillThemeWords(); buildWordSearch(); });
    $('ws-size').addEventListener('change', function () { fillThemeWords(); buildWordSearch(); });
    document.querySelectorAll('input[name="ws-level"]').forEach(function (r) { r.addEventListener('change', buildWordSearch); });
    $('ws-large').addEventListener('change', buildWordSearch);
    $('ws-answers').addEventListener('change', buildWordSearch);
    $('ws-words').addEventListener('input', function () { sel.value = '__custom'; });
    $('ws-make').addEventListener('click', buildWordSearch);
    $('ws-new').addEventListener('click', function () { wsCode = RNG.newCode(); fillThemeWords(); buildWordSearch(); });
    fillThemeWords();
    buildWordSearch();
  }

  /* ---------------- Kakuro ---------------- */
  var kCode = RNG.newCode();
  function buildKakuro() {
    var size = +$('k-size').value, count = +$('k-count').value, withAns = $('k-answers').checked;
    S.setStatus($('k-status'), 'Making ' + count + ' puzzle' + (count > 1 ? 's' : '') + '…', '');
    $('k-make').disabled = $('k-new').disabled = true;
    setTimeout(function () {
      var t0 = Date.now(), puzzles = [];
      for (var i = 0; i < count; i++) {
        var p = K.generate(size, kCode + '-' + (i + 1));
        if (!p || !K.verify(p)) { $('sheets').innerHTML = ''; S.setStatus($('k-status'), 'Could not make a puzzle this time. Please press "New puzzles".', 'err'); $('k-make').disabled = $('k-new').disabled = false; return; }
        puzzles.push(p);
      }
      var label = { 5: 'Easy', 6: 'Medium', 7: 'Hard', 8: 'Expert' }[size];
      var html = puzzles.map(function (p, i) {
        return '<section class="sheet kakuro"><div class="sheet-head"><h2 class="sheet-title">Kakuro (Cross Sums) ' + (count > 1 ? (i + 1) + ' of ' + count : '') +
          '</h2><span class="sheet-meta">' + label + ' · ' + (size - 1) + '×' + (size - 1) + '</span></div>' +
          '<p class="directions">Fill each white square with 1–9. Each run of white squares adds up to the clue on its left (across) or above it (down). No digit repeats inside a run.</p>' +
          S.kakuroSVG(p, { label: 'Kakuro puzzle' }) + S.footer('K' + size + '-' + kCode + '-' + (i + 1)) + '</section>';
      }).join('');
      if (withAns) {
        html += puzzles.map(function (p, i) {
          return '<section class="sheet kakuro"><div class="sheet-head"><h2 class="sheet-title">Answer' + (count > 1 ? ' ' + (i + 1) : '') +
            '</h2><span class="sheet-meta">' + label + '</span></div>' + S.kakuroSVG(p, { answers: true, label: 'Kakuro answer' }) +
            S.footer('K' + size + '-' + kCode + '-' + (i + 1)) + '</section>';
        }).join('');
      }
      $('sheets').innerHTML = html;
      S.setStatus($('k-status'), 'Checked by a program: each puzzle has exactly one solution. (' + (Date.now() - t0) + ' ms)', 'ok');
      $('k-make').disabled = $('k-new').disabled = false;
    }, 30);
  }
  function initKakuro() {
    $('k-size').addEventListener('change', buildKakuro);
    $('k-count').addEventListener('change', buildKakuro);
    $('k-answers').addEventListener('change', buildKakuro);
    $('k-make').addEventListener('click', buildKakuro);
    $('k-new').addEventListener('click', function () { kCode = RNG.newCode(); buildKakuro(); });
  }

  /* ---------------- switch between the two puzzle types ---------------- */
  function show(type) {
    var isK = type === 'kakuro';
    if ($('ws-controls')) $('ws-controls').hidden = isK;
    if ($('k-controls')) $('k-controls').hidden = !isK;
    document.querySelectorAll('input[name="ptype"]').forEach(function (r) { r.checked = r.value === type; });
    if (isK) buildKakuro(); else buildWordSearch();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initWordSearch();
    if ($('k-controls')) {
      initKakuro();
      document.querySelectorAll('input[name="ptype"]').forEach(function (r) {
        r.addEventListener('change', function () { if (r.checked) { history.replaceState(null, '', r.value === 'kakuro' ? '#kakuro' : '#word-search'); show(r.value); } });
      });
      if (location.hash === '#kakuro') show('kakuro');
    }
  });
})();

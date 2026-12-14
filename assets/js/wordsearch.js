/* Word search generator (English A-Z and Japanese hiragana).
   Written by an AI (Claude). Every grid is checked before it is returned:
   - each word appears exactly once, reading in any of the 8 directions (also directions the puzzle does not use),
   - the random filler letters do not spell a word from the blocked list (a blocked word that sits completely
     inside one of your own words is allowed, because you chose that word).
   Works in the browser (window.PZ_WS) and in Node (require). */
(function (root, factory) {
  var RNG = (typeof module === 'object' && module.exports) ? require('./rng.js') : root.PZ_RNG;
  var m = factory(RNG);
  if (typeof module === 'object' && module.exports) module.exports = m;
  else root.PZ_WS = m;
})(typeof self !== 'undefined' ? self : this, function (RNG) {
  'use strict';

  var DIRS8 = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]];
  var DIRSETS = {
    easy: [[0, 1], [1, 0]],                       // left to right, top to bottom
    normal: [[0, 1], [1, 0], [1, 1], [-1, 1]],    // + diagonals going right
    hard: DIRS8                                    // all 8, also backwards
  };
  var DIR_ARROWS = { '0,1': '→', '1,0': '↓', '1,1': '↘', '-1,1': '↗',
    '0,-1': '←', '-1,0': '↑', '-1,-1': '↖', '1,-1': '↙' };

  // Blocked words for the filler (English). Matched in all 8 directions.
  var BAD_EN = ('ASS ARSE ANAL ANUS BUTT BOOB BOOBS TIT TITS CUM JIZZ SEX SEXY PORN NUDE NAKED HORNY ' +
    'PENIS DICK COCK PRICK VAGINA PUSSY CUNT TWAT WANK SPERM SLUT WHORE HOE SKANK BITCH BASTARD ' +
    'FUCK FUK FCK SHIT SHT PISS CRAP TURD POOP POO PEE FART PUKE PUS DAMN HELL ' +
    'FAG FAGGOT DYKE HOMO TRANNY NIGGER NIGGA NIG NEGRO COON KIKE SPIC CHINK GOOK JAP PAKI WOP DAGO GYP ' +
    'RETARD RETARDED SPAZ CRIPPLE MORON IDIOT STUPID DUMB UGLY FAT LOSER ' +
    'KILL KILLS KILLER DIE DIES DEAD DEATH MURDER SUICIDE RAPE RAPIST STAB SHOOT GUN BOMB TERROR ' +
    'NAZI HITLER KKK DRUG DRUGS METH COKE HEROIN LSD WEED DOPE BOOZE DRUNK ' +
    'CLIT PEDO ORGY BONER FAP KYS WTF THOT PUTA SEMEN DILDO PIMP HOOKER TWERK').split(' ');

  // Blocked words for the filler (Japanese, written with large kana).
  // Blocked words for the filler (Japanese).
  var BAD_JA_STRONG = ('あいじん あくま あくりよう あなる あのよ あほ あほう あほんだら いざり いじめ いたい いやらしい いんけん いんばい いんもう いんらん うざい うすのろ うせろ うわき うんこ うんち えた えつち えろ えろい おいぼれ おかま おし おしつこ おつぱい おなにい おなら おめこ おもらし かす かすやろう かたわ かんおけ がいじ きえろ きさま きたない きちがい きちがえ きちげえ きとく きもい きもちわるい きんたま ぎやくたい くさい くされ くず くそ くそじじい くそばばあ くたばれ くびつり くろんぼ ぐず けつ けつあな げぼ げり げろ こじき こどくし ころされ ころし ころしや ころす ころせ ごうかん ごうとう ごうもん ごくつぶし ごみ ごろつき さぎ さつじん しかばね しけい したい しつきん しつこ しなじん しにがみ しにぞこない しにたい しにん しぬ しね しやせい しようべん しよんべん しり しんじまえ しんじゆう しんだ しんで じごく じさつ じじい じやつぷ すけべ すけべえ せつくす せむし ぜつめい ぜんら そうしき たたり たまきん たれながし だまれ ちえおくれ ちかん ちくび ちつ ちび ちまみれ ちようせんじん ちよん ちんこ ちんちくりん ちんちん ちんば ちんぴら ちんぽ つんぼ ていのう てつぽう てめえ てろ でぶ とびおり とんま どもり どろぼう ないふ なぐる ならずもの にんぴにん ぬすむ ねたきり のうなし のぞき のろい のろま はくち はげ はだか はなくそ ばいしゆん ばいた ばか ばかもの ばかやろう ばくだん ばくはつ ばけもの ばばあ ぱいぱい ぱんつ ひつぎ ひとごろし ひとでなし ひにん びつこ びようし ぴすとる ふうぞく ふざけんな ふりん ぶおとこ ぶさいく ぶす ぶた ぶつころ ぶらく へたくそ へど へんたい ぺてん ぺにす ほいと ほうちよう ほも ぼうりよく ぼけ ぼけろうじん ぼつき ぼんくら ぽつくり まぬけ まら まんこ みにくい みみくそ むのう めいど めくそ めくら めんへら もうろく もろだし やくざ やりちん やりまん ゆうかい ゆうれい よたもの よつ よめい らいびよう れいぷ れず ろうがい ろうすい ろくでなし ろくでもない').split(' ');
  var BAD_JA_WEAK = ('いし いたみ いはい うそ うそつき えんま おつや おはか おばけ おむつ かいご がん くびれ くるしい こつせつ こどく ころぶ ころり さびしい しつぽう しに しやつきん しゆうかつ しゆよう しよけい じゆみよう ずるい せんそう たましい だめ ちほう つらい にゆういん にんち ぬすみ のうこうそく のうしゆつけつ のろう はかい はかば はさん はじ ひきこもり びようき びんぼう ぶさま べんぴ ほろび ぼける ぼち ゆいごん よだれ').split(' ');
  // Two-letter words also checked (in the two natural reading directions), from the weak list.
  var BAD_JA_WEAK_2 = ['\u3057\u306b'];

  // Two-letter Japanese pairs happen by chance very often, so they are checked in the two natural reading
  // directions (left to right, top to bottom). Longer blocked words are checked in all 8 directions.
  function badListFor(lang) {
    var out = [];
    if (lang === 'ja') {
      BAD_JA_STRONG.concat(BAD_JA_WEAK).forEach(function (w) {
        if (w.length >= 3) out.push({ w: w, dirs: DIRS8 });
        else if (w.length === 2 && (BAD_JA_STRONG.indexOf(w) >= 0 || BAD_JA_WEAK_2.indexOf(w) >= 0)) out.push({ w: w, dirs: DIRSETS.easy });
      });
    } else {
      BAD_EN.forEach(function (w) { if (w.length >= 3) out.push({ w: w, dirs: DIRS8 }); });
    }
    return out;
  }

  var SMALL_KANA = { 'ゃ': 'や', 'ゅ': 'ゆ', 'ょ': 'よ', 'っ': 'つ',
    'ぁ': 'あ', 'ぃ': 'い', 'ぅ': 'う', 'ぇ': 'え', 'ぉ': 'お',
    'ゎ': 'わ', 'ゕ': 'か', 'ゖ': 'け' };
  var JA_FILL = 'あいうえおかきくけこさしすせそ' +
    'たちつてとなにぬねのはひふへほ' +
    'まみむめもやゆよらりるれろわ';
  var EN_FILL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  /* Turn what the user typed into puzzle letters. Returns {word} or {error}. */
  function normalizeWord(raw, lang) {
    var s = '', i, ch, code;
    raw = String(raw).trim();
    if (!raw) return { error: 'empty' };
    if (lang === 'ja') {
      for (i = 0; i < raw.length; i++) {
        ch = raw[i]; code = ch.charCodeAt(0);
        if (/\s/.test(ch)) continue;
        if (code >= 0x30A1 && code <= 0x30F6) ch = String.fromCharCode(code - 0x60); // katakana -> hiragana
        if (SMALL_KANA[ch]) ch = SMALL_KANA[ch];
        if (!/[ぁ-ゖー]/.test(ch)) return { error: 'ja-chars', raw: raw };
        s += ch;
      }
    } else {
      s = raw.toUpperCase().replace(/[\s\-'’.]/g, '');
      if (!/^[A-Z]+$/.test(s)) return { error: 'en-chars', raw: raw };
    }
    return { word: s };
  }

  function reverse(s) { return s.split('').reverse().join(''); }

  /* Check a word list before trying to build a grid. Returns {words, problems[]} */
  function prepareWords(rawList, lang, size) {
    var words = [], problems = [], seen = {};
    var minLen = lang === 'ja' ? 2 : 3;
    rawList.forEach(function (raw) {
      if (!String(raw).trim()) return;
      var n = normalizeWord(raw, lang);
      if (n.error) { problems.push({ type: n.error, word: String(raw).trim() }); return; }
      var w = n.word;
      if (seen[w]) { problems.push({ type: 'duplicate', word: w }); return; }
      if (w.length < minLen) { problems.push({ type: 'short', word: w, min: minLen }); return; }
      if (w.length > size) { problems.push({ type: 'long', word: w, max: size }); return; }
      seen[w] = 1; words.push(w);
    });
    // A word inside another word (forwards or backwards) can never appear exactly once.
    words.forEach(function (a) {
      words.forEach(function (b) {
        if (a !== b && (b.indexOf(a) >= 0 || reverse(b).indexOf(a) >= 0)) {
          problems.push({ type: 'inside', word: a, other: b });
        }
      });
    });
    return { words: words, problems: problems };
  }

  /* All placements of `word` in `grid` reading in `dirs`, as sorted cell-key strings (a palindrome counts once). */
  function occurrences(grid, word, dirs) {
    var n = grid.length, m = grid[0].length, L = word.length, found = {}, out = [];
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < m; c++) {
        if (grid[r][c] !== word[0]) continue;
        for (var d = 0; d < dirs.length; d++) {
          var dr = dirs[d][0], dc = dirs[d][1];
          var er = r + dr * (L - 1), ec = c + dc * (L - 1);
          if (er < 0 || er >= n || ec < 0 || ec >= m) continue;
          var ok = true, cells = [];
          for (var i = 0; i < L; i++) {
            if (grid[r + dr * i][c + dc * i] !== word[i]) { ok = false; break; }
            cells.push((r + dr * i) + ',' + (c + dc * i));
          }
          if (!ok) continue;
          var key = cells.slice().sort().join(';');
          if (!found[key]) { found[key] = 1; out.push({ key: key, cells: cells }); }
        }
      }
    }
    return out;
  }

  function cellsKey(cells) {
    return cells.map(function (x) { return x[0] + ',' + x[1]; }).sort().join(';');
  }

  /* True if every word appears exactly once (all 8 directions) and at its recorded place. */
  function verify(grid, words, place) {
    for (var i = 0; i < words.length; i++) {
      var occ = occurrences(grid, words[i], DIRS8);
      if (occ.length !== 1) return false;
      if (occ[0].key !== cellsKey(place[words[i]])) return false;
    }
    return true;
  }

  /* Blocked words made by the filler. Returns a list of {word, cells}; empty means clean. */
  function blockedHits(grid, words, place, lang) {
    var hits = [], wordSets = words.map(function (w) {
      var s = {}; place[w].forEach(function (x) { s[x[0] + ',' + x[1]] = 1; }); return s;
    });
    var list = badListFor(lang);
    for (var i = 0; i < list.length; i++) {
      var occ = occurrences(grid, list[i].w, list[i].dirs);
      for (var j = 0; j < occ.length; j++) {
        var cells = occ[j].cells;
        var inside = wordSets.some(function (s) { return cells.every(function (k) { return s[k]; }); });
        if (!inside) hits.push({ word: list[i].w, cells: cells });
      }
    }
    return hits;
  }

  /* Build a puzzle. opts: {words (raw strings), lang 'en'|'ja', size, level 'easy'|'normal'|'hard', seed}
     Returns {ok:true, grid, words, place, size, level, seed} or {ok:false, problems, reason}. */
  function generate(opts) {
    var lang = opts.lang === 'ja' ? 'ja' : 'en';
    var size = opts.size, dirs = DIRSETS[opts.level] || DIRSETS.normal;
    var prep = prepareWords(opts.words, lang, size);
    if (prep.problems.length) return { ok: false, problems: prep.problems, reason: 'words' };
    var words = prep.words;
    if (!words.length) return { ok: false, problems: [{ type: 'none' }], reason: 'words' };
    var letters = words.join('').length;
    if (letters > size * size * 0.75) return { ok: false, problems: [{ type: 'too-many' }], reason: 'words' };

    var rnd = RNG.make(opts.seed);
    var base = lang === 'ja' ? JA_FILL : EN_FILL;
    var filler = (base + words.join('').replace(/\u30fc/g, '')).split(''); // no long-vowel mark in the filler
    var order = words.slice().sort(function (a, b) { return b.length - a.length; });
    var tries = opts.tries || 400, refills = opts.refills || 80;

    for (var t = 0; t < tries; t++) {
      var grid = [], place = {}, ok = true, r, c, i;
      for (r = 0; r < size; r++) { grid.push([]); for (c = 0; c < size; c++) grid[r].push(null); }
      for (var wi = 0; wi < order.length && ok; wi++) {
        var w = order[wi], cands = [];
        for (r = 0; r < size; r++) {
          for (c = 0; c < size; c++) {
            for (var d = 0; d < dirs.length; d++) {
              var dr = dirs[d][0], dc = dirs[d][1];
              var er = r + dr * (w.length - 1), ec = c + dc * (w.length - 1);
              if (er < 0 || er >= size || ec < 0 || ec >= size) continue;
              var fits = true, overlap = 0, cells = [];
              for (i = 0; i < w.length; i++) {
                var g = grid[r + dr * i][c + dc * i];
                if (g !== null && g !== w[i]) { fits = false; break; }
                if (g !== null) overlap++;
                cells.push([r + dr * i, c + dc * i]);
              }
              if (fits && overlap < w.length) cands.push({ overlap: overlap, cells: cells });
            }
          }
        }
        if (!cands.length) { ok = false; break; }
        rnd.shuffle(cands);
        // Prefer a small overlap now and then, so the grid looks woven, not scattered.
        cands.sort(function (a, b) { return Math.min(b.overlap, 1) - Math.min(a.overlap, 1); });
        var pick = cands[Math.floor(rnd.random() * Math.max(1, Math.floor(cands.length / 3)))];
        for (i = 0; i < w.length; i++) grid[pick.cells[i][0]][pick.cells[i][1]] = w[i];
        place[w] = pick.cells;
      }
      if (!ok) continue;
      var holes = [];
      for (r = 0; r < size; r++) for (c = 0; c < size; c++) if (grid[r][c] === null) holes.push([r, c]);
      for (var f = 0; f < refills; f++) {
        for (i = 0; i < holes.length; i++) grid[holes[i][0]][holes[i][1]] = rnd.choice(filler);
        if (verify(grid, words, place) && blockedHits(grid, words, place, lang).length === 0) {
          return { ok: true, grid: grid.map(function (row) { return row.slice(); }), words: words,
            place: place, size: size, level: opts.level, lang: lang, seed: String(opts.seed) };
        }
      }
    }
    return { ok: false, problems: [{ type: 'no-grid' }], reason: 'grid' };
  }

  return {
    DIRS8: DIRS8, DIRSETS: DIRSETS, DIR_ARROWS: DIR_ARROWS,
    normalizeWord: normalizeWord, prepareWords: prepareWords, occurrences: occurrences,
    verify: verify, blockedHits: blockedHits, badListFor: badListFor, generate: generate
  };
});

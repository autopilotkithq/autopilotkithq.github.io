/* Tender search helper: CPV division finder and a filter builder. Written by an AI (Claude).
   Nothing is sent anywhere; the page only builds text you can copy. */
(function () {
  'use strict';
  var S = window.PZ_SITE;
  var $ = function (id) { return document.getElementById(id); };

  // CPV divisions (first two digits). Short descriptions written for this page, not the official titles.
  var CPV = [
    ['03', 'Farming, fishing, forestry products'], ['09', 'Fuel, oil, electricity, energy sources'],
    ['14', 'Mining products, metals, minerals'], ['15', 'Food, drinks, tobacco'],
    ['16', 'Agricultural machinery'], ['18', 'Clothing, footwear, bags'],
    ['19', 'Leather, textiles, plastic and rubber materials'], ['22', 'Printed matter, books'],
    ['24', 'Chemical products'], ['30', 'Office and computing machines, IT hardware'],
    ['31', 'Electrical machinery, lighting, cables'], ['32', 'Radio, TV, telecom equipment'],
    ['33', 'Medical equipment, medicines, personal care'], ['34', 'Vehicles and transport equipment'],
    ['35', 'Security, fire-fighting, police and defence equipment'], ['37', 'Musical instruments, sports goods, toys'],
    ['38', 'Laboratory, optical and precision equipment'], ['39', 'Furniture, furnishings, cleaning products'],
    ['41', 'Collected and purified water'], ['42', 'Industrial machinery'],
    ['43', 'Mining and construction machinery'], ['44', 'Construction materials and structures'],
    ['45', 'Construction work'], ['48', 'Software packages and information systems'],
    ['50', 'Repair and maintenance services'], ['51', 'Installation services'],
    ['55', 'Hotel, catering, restaurant services'], ['60', 'Transport services'],
    ['63', 'Transport support services, travel agencies'], ['64', 'Postal and telecom services'],
    ['65', 'Public utilities (water, gas, electricity supply)'], ['66', 'Financial and insurance services'],
    ['70', 'Real estate services'], ['71', 'Architecture, engineering, inspection services'],
    ['72', 'IT services: consulting, software development, support'], ['73', 'Research and development'],
    ['75', 'Public administration, defence, social security services'], ['76', 'Oil and gas industry services'],
    ['77', 'Agricultural, forestry, horticultural services'], ['79', 'Business services: legal, marketing, consulting, recruitment, printing, security'],
    ['80', 'Education and training'], ['85', 'Health and social work'],
    ['90', 'Sewage, waste, cleaning, environmental services'], ['92', 'Recreation, culture, sport'],
    ['98', 'Other community, social and personal services']
  ];
  var chosen = {};

  function renderList() {
    var q = $('cpv-q').value.trim().toLowerCase();
    $('cpv-list').innerHTML = CPV.filter(function (x) {
      return !q || x[0].indexOf(q) === 0 || x[1].toLowerCase().indexOf(q) >= 0;
    }).map(function (x) {
      return '<button type="button" data-code="' + x[0] + '" aria-pressed="' + (!!chosen[x[0]]) + '"><b>' + x[0] + '</b><span>' + S.esc(x[1]) + '</span></button>';
    }).join('') || '<p style="padding:8px 10px;margin:0">No division matches. Try a broader word.</p>';
  }

  function list(id) {
    return $(id).value.split(/[\n,]+/).map(function (s) { return s.trim(); }).filter(Boolean);
  }
  function upperCodes(id, len) {
    var bad = [], ok = [];
    list(id).forEach(function (c) { var u = c.toUpperCase(); if (new RegExp('^[A-Z]{' + len + '}$').test(u)) ok.push(u); else bad.push(c); });
    return { ok: ok, bad: bad };
  }

  var tab = 'eu';
  function build() {
    var kw = list('t-kw'), days = Math.max(1, Math.min(90, +$('t-days').value || 7));
    var cpv = Object.keys(chosen).sort();
    var msgs = [];
    var out;
    if (tab === 'eu') {
      var c3 = upperCodes('t-c3', 3);
      if (c3.bad.length) msgs.push('Use three-letter country codes here (DEU, FRA, IRL, GBR): ' + c3.bad.join(', '));
      var d = Math.min(days, 30); if (days > 30) msgs.push('UK & EU Public Tenders Tracker looks back at most 30 days.');
      out = { keywords: kw, cpvCodes: cpv, sources: ['uk', 'eu'], countries: c3.ok, publishedWithinDays: d, openOnly: true, onlyNew: true, maxResults: 200 };
      if (c3.ok.length && c3.ok.indexOf('GBR') < 0) msgs.push('No GBR in the countries, so the UK source will be skipped.');
      if (!kw.length && !cpv.length) msgs.push('No keyword and no CPV division: you would get every notice.');
    } else {
      var c2 = upperCodes('t-c2', 2);
      if (c2.bad.length) msgs.push('Use two-letter country codes here (KE, IN, UZ): ' + c2.bad.join(', '));
      out = { keywords: kw, countries: c2.ok, publishedWithinDays: days, openOnly: true, onlyNew: true, maxResults: 200 };
      if (cpv.length) msgs.push('World Bank notices do not use CPV codes; use keywords instead.');
    }
    $('t-json').textContent = JSON.stringify(out, null, 2);
    $('t-msgs').innerHTML = msgs.map(function (m) { return '<li>' + S.esc(m) + '</li>'; }).join('');
    $('t-chosen').textContent = cpv.length ? cpv.join(', ') : 'none';
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderList();
    $('cpv-q').addEventListener('input', renderList);
    $('cpv-list').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-code]'); if (!b) return;
      var c = b.dataset.code;
      if (chosen[c]) delete chosen[c]; else chosen[c] = 1;
      b.setAttribute('aria-pressed', String(!!chosen[c]));
      build();
    });
    ['t-kw', 't-c3', 't-c2', 't-days'].forEach(function (id) { $(id).addEventListener('input', build); });
    document.querySelectorAll('[data-tab]').forEach(function (b) {
      b.addEventListener('click', function () {
        tab = b.dataset.tab;
        document.querySelectorAll('[data-tab]').forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); });
        $('t-eu-only').hidden = tab !== 'eu';
        $('t-wb-only').hidden = tab !== 'wb';
        build();
      });
    });
    $('t-copy').addEventListener('click', function () {
      var txt = $('t-json').textContent;
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () {
        S.setStatus($('t-status'), 'Copied.', 'ok');
      }, function () { S.setStatus($('t-status'), 'Select the text and copy it by hand.', 'err'); });
    });
    build();
  });
})();

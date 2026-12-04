/* Interactive tools for the parenting guide. Each tool registers itself on
   NaperGuide.TOOLS[id] and is drawn into any <div data-tool="id"> in an
   article. Every number here comes from a source cited in the article that
   hosts the tool (named next to each data block); update both together. */
(function(){
'use strict';
var G = window.NaperGuide;
if (!G) return;
var T = G.TOOLS, esc = G.esc, $ = G.$, $$ = G.$$;
var SVGNS = 'http://www.w3.org/2000/svg';
var DAY = 86400000;
var URL_STAGE = '';
try { URL_STAGE = new URLSearchParams(location.search).get('stage') || ''; } catch (e) {}

function pad(n){ return (n < 10 ? '0' : '') + n; }
function isoDate(d){ return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function parseIso(s){ var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
function addDays(d, n){ var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
function niceDate(d){ return d.toLocaleDateString(undefined, { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' }); }
function shortDate(d){ return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); }
function today(){ var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
function daysBetween(a, b){ return Math.round((b - a) / DAY); }
function svg(w, hgt, inner, label){
  return '<svg viewBox="0 0 ' + w + ' ' + hgt + '" role="img" aria-label="' + esc(label || '') + '" xmlns="' + SVGNS + '">' + inner + '</svg>';
}
/* ---- Charts are drawn at the width they get (up to CHART_MAX), so their
   text shows at its real size instead of being shrunk to fit a phone. A chart
   that needs more room than that (min) keeps it and scrolls sideways. On a
   resize each chart is redrawn at its new width. */
var CHART_MAX = 820, charts = [];
function chartInto(host, min, draw){
  if (!host) return;
  var avail = host.clientWidth || 760;
  var W = Math.round(Math.min(CHART_MAX, Math.max(min, avail)));
  host.innerHTML = draw(W);
  var sv = host.querySelector('svg');
  if (sv) sv.style.minWidth = W > avail + 1 ? W + 'px' : '';
  host.classList.toggle('scrolls', W > avail + 1);
  var next = host.nextElementSibling;
  if (!next || !next.classList.contains('scroll-hint')){
    host.insertAdjacentHTML('afterend', '<p class="scroll-hint">Swipe sideways to see the whole chart.</p>');
  }
  if (!host._chart) charts.push(host);
  host._chart = { min: min, draw: draw, avail: avail };
}
// Phones fire resize when the address bar slides on scroll; only a change of
// width redraws, so the page never jumps.
var resizeTimer, lastWinW = window.innerWidth;
window.addEventListener('resize', function(){
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(function(){
    if (window.innerWidth === lastWinW) return;
    lastWinW = window.innerWidth;
    charts.forEach(function(host){
      var c = host._chart;
      if (c && host.isConnected && host.clientWidth !== c.avail) chartInto(host, c.min, c.draw);
    });
  }, 150);
});
function textW(str, size){ return String(str).length * size * 0.56 + 4; }   // rough width of Inter text

/* Horizontal range bars (weight gain, sleep, formula). Wide: labels in a left
   column. Narrow (or o.stacked): each label sits on its own line above its bar.
   rows: { label, sub, lo, hi, on, dim, text }; o: { min, max, unit, colors, label }. */
function rangeBars(W, o){
  var stacked = o.stacked || W < 560;
  var rows = o.rows, min = o.min || 0, max = o.max;
  var col = o.colors;
  var x0 = stacked ? 8 : 182, x1 = W - 18;
  function X(v){ return x0 + (x1 - x0) * (v - min) / (max - min); }
  var rowH = stacked ? (rows.some(function(r){ return r.sub; }) ? 74 : 56) : 42;
  var top = 30, s = '';
  // tick labels: as many as fit without crowding
  var step = o.step || 1;
  while ((x1 - x0) / ((max - min) / step) < textW(max + ' ' + o.unit, 11) + 10) step *= 2;
  var gridBottom = top + rows.length * rowH - (stacked ? 8 : 0);
  for (var v = min; v <= max + 1e-9; v += step){
    s += '<line x1="' + X(v) + '" x2="' + X(v) + '" y1="' + (top - 6) + '" y2="' + gridBottom + '" stroke="#E4E8DE"/>';
    s += '<text x="' + X(v) + '" y="' + (top - 12) + '" font-size="11" text-anchor="' + (v === min && stacked ? 'start' : v >= max && stacked ? 'end' : 'middle') + '" fill="#55635A">' + v + ' ' + o.unit + '</text>';
  }
  rows.forEach(function(r, i){
    var y = top + i * rowH, barY, ink = r.dim ? '#8B968E' : '#223028', weight = r.on ? ' font-weight="700"' : ' font-weight="600"';
    if (stacked){
      s += '<text x="' + x0 + '" y="' + (y + 16) + '" font-size="13.5" fill="' + ink + '"' + weight + '>' + esc(r.label) + '</text>';
      if (r.sub) s += '<text x="' + x0 + '" y="' + (y + 34) + '" font-size="12.5" fill="#55635A">' + esc(r.sub) + '</text>';
      barY = y + (r.sub ? 42 : 24);
    } else {
      s += '<text x="' + (x0 - 14) + '" y="' + (y + 25) + '" font-size="13.5" text-anchor="end" fill="' + ink + '"' + (r.on ? ' font-weight="700"' : '') + '>' + esc(r.label) + '</text>';
      barY = y + 8;
    }
    if (r.lo == null){
      s += '<text x="' + X(min) + '" y="' + (barY + 16) + '" font-size="12.5" fill="#55635A">' + esc(r.text || 'no range given') + '</text>';
      return;
    }
    var a = X(r.lo), b = X(r.hi), wBar = Math.max(10, b - a);
    var fill = r.on ? col.on : r.dim ? col.dim : col.base;
    s += '<rect x="' + a + '" y="' + barY + '" width="' + wBar + '" height="24" rx="12" fill="' + fill + '"/>';
    var label = r.text || (r.lo + '-' + r.hi + ' ' + o.unit), lw = textW(label, 12.5);
    if (lw + 12 <= wBar){
      s += '<text x="' + (a + wBar / 2) + '" y="' + (barY + 16.5) + '" font-size="12.5" text-anchor="middle" font-weight="600" fill="' + (r.on ? col.inkOn : col.ink) + '">' + esc(label) + '</text>';
    } else if (a + wBar + 8 + lw <= W){
      s += '<text x="' + (a + wBar + 8) + '" y="' + (barY + 16.5) + '" font-size="12.5" font-weight="600" fill="' + col.ink + '">' + esc(label) + '</text>';
    } else {
      s += '<text x="' + (a - 8) + '" y="' + (barY + 16.5) + '" font-size="12.5" text-anchor="end" font-weight="600" fill="' + col.ink + '">' + esc(label) + '</text>';
    }
  });
  return svg(W, top + rows.length * rowH + (stacked ? 0 : 6), s, o.label);
}

function seg(name, options, current){
  return '<div class="seg" role="group" aria-label="' + esc(name) + '">' + options.map(function(o){
    return '<button type="button" data-v="' + esc(o[0]) + '" aria-pressed="' + (o[0] === current) + '">' + esc(o[1]) + '</button>';
  }).join('') + '</div>';
}
function bindSeg(root, fn){
  $$('.seg button', root).forEach(function(b){
    b.addEventListener('click', function(){
      $$('button', b.parentNode).forEach(function(x){ x.setAttribute('aria-pressed', String(x === b)); });
      fn(b.dataset.v, b);
    });
  });
}

/* ================================================= due date calculator
   ACOG: due date = first day of last menstrual period + 280 days; adjusted
   for longer/shorter cycles; first-trimester ultrasound refines it.
   Trimesters and term categories are ACOG's (see pregnancy-week-by-week). */
// MedlinePlus "Fetal development" and womenshealth.gov "Stages of pregnancy".
var LANDMARKS = [
  { w: 6.5, short: 'heartbeat on ultrasound' },
  { w: 10, short: 'now called a fetus' },
  { w: 20, short: 'first kicks felt (19-21 w)' },
  { w: 26, short: 'eyes developed' },
  { w: 32, short: 'bones formed, still soft' },
  { w: 39, short: 'full term' }
];
T['due-date'] = function(el){
  var body = G.toolShell(el, 'due-date', 'Due date calculator', 'Estimate');
  var saved = G.store('naperguide_lmp') || {};
  body.innerHTML =
    '<div class="field-row">' +
      '<label class="field">First day of your last period<input type="date" id="dd-lmp" value="' + esc(saved.lmp || '') + '"></label>' +
      '<label class="field">Usual cycle length<span class="hint">days, most often 28</span><input type="number" id="dd-cycle" min="20" max="45" value="' + esc(saved.cycle || 28) + '"></label>' +
    '</div>' +
    '<div id="dd-out" aria-live="polite"></div>' +
    '<div class="chart" id="dd-chart"></div>' +
    '<p class="tool-src">This is the standard date-based estimate. A first-trimester ultrasound is more accurate, and if your clinician sets a different due date, use theirs. Your dates stay in this browser.</p>';
  var lmpIn = $('#dd-lmp', body), cycIn = $('#dd-cycle', body);
  function draw(){
    var lmp = parseIso(lmpIn.value);
    var cyc = Math.min(45, Math.max(20, parseInt(cycIn.value, 10) || 28));
    G.store('naperguide_lmp', { lmp: lmpIn.value, cycle: cyc });
    var out = $('#dd-out', body);
    if (!lmp){
      out.innerHTML = '<div class="result"><div class="result-sub">Pick a date to see your estimated due date and how far along you are.</div></div>';
      chartInto($('#dd-chart', body), 640, function(W){ return chart(null, W); });
      return;
    }
    var start = addDays(lmp, cyc - 28);        // "adjusted" start of pregnancy dating
    var due = addDays(start, 280);
    var ga = daysBetween(start, today());
    var w = Math.floor(ga / 7), d = ga % 7;
    var where;
    if (ga < 0) where = 'That date is in the future.';
    else if (ga > 44 * 7) where = 'That date is more than 44 weeks ago, so the due date has passed.';
    else {
      var tri = w < 14 ? 'first trimester' : w < 28 ? 'second trimester' : 'third trimester';
      where = 'Today you are about <strong>' + w + ' weeks ' + d + (d === 1 ? ' day' : ' days') + '</strong>, in the ' + tri +
        '. ' + (ga <= 280 ? daysBetween(today(), due) + ' days to go.' : 'You are past the estimated due date.');
    }
    out.innerHTML = '<div class="result"><div class="result-sub">Estimated due date</div><div class="result-big">' + niceDate(due) +
      '</div><div class="result-sub">' + where + '</div></div>' +
      '<div class="table-wrap"><table><thead><tr><th>Stretch</th><th>Weeks</th><th>Your dates</th></tr></thead><tbody>' +
      row('First trimester', 'about 0 to 13 w', start, 0, 13 * 7 + 6) +
      row('Second trimester', 'about 14 to 27 w', start, 14 * 7, 27 * 7 + 6) +
      row('Third trimester', 'about 28 w to birth', start, 28 * 7, 280) +
      row('Early term', '37w 0d to 38w 6d', start, 37 * 7, 38 * 7 + 6) +
      row('Full term', '39w 0d to 40w 6d', start, 39 * 7, 40 * 7 + 6) +
      row('Late term', '41w 0d to 41w 6d', start, 41 * 7, 41 * 7 + 6) +
      '</tbody></table></div>';
    chartInto($('#dd-chart', body), 640, function(W){ return chart(ga, W); });
  }
  function row(name, weeks, start, a, b){
    return '<tr><td>' + name + '</td><td>' + weeks + '</td><td>' + shortDate(addDays(start, a)) + ' to ' + shortDate(addDays(start, b)) + '</td></tr>';
  }
  function chart(ga, W){
    var H = 146, x0 = 20, x1 = W - 20;
    function X(week){ return x0 + (x1 - x0) * week / 42; }
    var s = '';
    s += '<rect x="' + X(0) + '" y="40" width="' + (X(14) - X(0)) + '" height="26" fill="#F3D6E3"/>';
    s += '<rect x="' + X(14) + '" y="40" width="' + (X(28) - X(14)) + '" height="26" fill="#E6BCD0"/>';
    s += '<rect x="' + X(28) + '" y="40" width="' + (X(42) - X(28)) + '" height="26" fill="#D49AB6"/>';
    s += '<rect x="' + X(37) + '" y="70" width="' + (X(42) - X(37)) + '" height="8" rx="4" fill="#3F6B4F"/>';
    s += '<text x="' + (X(37) - 6) + '" y="78" font-size="12" text-anchor="end" fill="#3F6B4F">term (37-42 w)</text>';
    s += '<text x="' + X(7) + '" y="58" font-size="13" text-anchor="middle" fill="#5A1F3B" font-weight="600">1st trimester</text>';
    s += '<text x="' + X(21) + '" y="58" font-size="13" text-anchor="middle" fill="#5A1F3B" font-weight="600">2nd trimester</text>';
    s += '<text x="' + X(35) + '" y="58" font-size="13" text-anchor="middle" fill="#fff" font-weight="600">3rd trimester</text>';
    for (var wk = 0; wk <= 42; wk += 2){
      s += '<line x1="' + X(wk) + '" x2="' + X(wk) + '" y1="84" y2="' + (wk % 10 === 0 ? 94 : 89) + '" stroke="#8a7a82"/>';
      if (wk % 4 === 0) s += '<text x="' + X(wk) + '" y="106" font-size="11" text-anchor="middle" fill="#55635A">' + wk + 'w</text>';
    }
    LANDMARKS.forEach(function(l, i){
      var y = i % 2 ? 128 : 142;
      s += '<line x1="' + X(l.w) + '" x2="' + X(l.w) + '" y1="110" y2="' + (y - 10) + '" stroke="#c9b5bf"/>';
      var lx = Math.min(Math.max(X(l.w), textW(l.short, 11) / 2 + 2), W - textW(l.short, 11) / 2 - 2);
      s += '<text x="' + lx + '" y="' + y + '" font-size="11" text-anchor="middle" fill="#55635A">' + esc(l.short) + '</text>';
    });
    if (ga != null && ga >= 0 && ga <= 42 * 7){
      var xx = X(ga / 7);
      s += '<line x1="' + xx + '" x2="' + xx + '" y1="22" y2="80" stroke="#223028" stroke-width="2"/>';
      s += '<circle cx="' + xx + '" cy="22" r="5" fill="#223028"/>';
      s += '<text x="' + Math.min(Math.max(xx, 60), W - 60) + '" y="13" font-size="12.5" text-anchor="middle" fill="#223028" font-weight="600">You are here</text>';
    }
    return svg(W, H + 8, s, 'Timeline of pregnancy weeks 0 to 42 with trimesters and the term window');
  }
  lmpIn.addEventListener('input', draw);
  cycIn.addEventListener('input', draw);
  draw();
};

/* ================================================= weight gain range
   IOM 2009 recommendations for total weight gain, as published by ACOG/CDC
   (see prenatal-care). BMI categories are the standard adult ones. */
var GAIN = {
  single: [
    { name: 'Underweight', max: 18.5, lo: 28, hi: 40 },
    { name: 'Healthy weight', max: 25, lo: 25, hi: 35 },
    { name: 'Overweight', max: 30, lo: 15, hi: 25 },
    { name: 'Obesity', max: 999, lo: 11, hi: 20 }
  ],
  twins: [
    { name: 'Underweight', max: 18.5, lo: null, hi: null },
    { name: 'Healthy weight', max: 25, lo: 37, hi: 54 },
    { name: 'Overweight', max: 30, lo: 31, hi: 50 },
    { name: 'Obesity', max: 999, lo: 25, hi: 42 }
  ]
};
T['weight-gain'] = function(el){
  var body = G.toolShell(el, 'weight-gain', 'Pregnancy weight gain range', 'Calculator');
  var unit = 'us', kind = 'single';
  body.innerHTML =
    '<div class="field-row">' + seg('Units', [['us', 'ft / lb'], ['metric', 'cm / kg']], unit) +
      seg('Babies', [['single', 'One baby'], ['twins', 'Twins']], kind) + '</div>' +
    '<div class="field-row" id="wg-fields"></div>' +
    '<div id="wg-out" aria-live="polite"></div><div class="chart" id="wg-chart"></div>' +
    '<p class="tool-src">Ranges are the Institute of Medicine (2009) guidelines that ACOG and the CDC use, for weight before pregnancy. Your clinician may suggest a different goal. Nothing you type leaves this page.</p>';
  function fields(){
    $('#wg-fields', body).innerHTML = unit === 'us'
      ? '<label class="field">Height<span class="hint">feet</span><input type="number" id="wg-ft" min="4" max="7" value="5"></label>' +
        '<label class="field">&nbsp;<span class="hint">inches</span><input type="number" id="wg-in" min="0" max="11" value="5"></label>' +
        '<label class="field">Weight before pregnancy<span class="hint">pounds</span><input type="number" id="wg-w" min="70" max="500" placeholder="e.g. 140"></label>'
      : '<label class="field">Height<span class="hint">cm</span><input type="number" id="wg-cm" min="120" max="220" value="165"></label>' +
        '<label class="field">Weight before pregnancy<span class="hint">kg</span><input type="number" id="wg-kg" min="30" max="230" placeholder="e.g. 63"></label>';
    $$('#wg-fields input', body).forEach(function(i){ i.addEventListener('input', draw); });
    draw();
  }
  function draw(){
    var m, kg;
    if (unit === 'us'){
      m = ((+($('#wg-ft', body).value) || 0) * 12 + (+($('#wg-in', body).value) || 0)) * 0.0254;
      kg = (+($('#wg-w', body).value) || 0) * 0.45359237;
    } else {
      m = (+($('#wg-cm', body).value) || 0) / 100;
      kg = +($('#wg-kg', body).value) || 0;
    }
    var out = $('#wg-out', body);
    var bmi = m > 1 && kg > 25 ? kg / (m * m) : null;
    var cat = bmi ? GAIN[kind].filter(function(c){ return bmi < c.max; })[0] : null;
    if (!bmi){ out.innerHTML = '<div class="result"><div class="result-sub">Enter your height and your weight before pregnancy.</div></div>'; }
    else if (cat.lo == null){
      out.innerHTML = '<div class="result"><div class="result-sub">BMI ' + bmi.toFixed(1) + ' (' + cat.name + ')</div><div class="result-big">No set range</div>' +
        '<div class="result-sub">The guidelines don\'t give a twin range for this group. Ask your clinician for a goal.</div></div>';
    } else {
      var lb = cat.lo + ' to ' + cat.hi + ' lb', kgs = Math.round(cat.lo * 0.4536) + ' to ' + Math.round(cat.hi * 0.4536) + ' kg';
      out.innerHTML = '<div class="result"><div class="result-sub">BMI ' + bmi.toFixed(1) + ' (' + cat.name + ')' +
        (kind === 'twins' ? ', twins' : '') + '</div><div class="result-big">Gain about ' + (unit === 'us' ? lb : kgs) +
        '</div><div class="result-sub">over the whole pregnancy (' + (unit === 'us' ? kgs : lb) + '). Most of it comes in the second and third trimesters.</div></div>';
    }
    chartInto($('#wg-chart', body), 300, function(W){ return bars(cat, W); });
  }
  function bars(cat, W){
    return rangeBars(W, {
      min: 0, max: 60, step: 10, unit: 'lb', label: 'Recommended total pregnancy weight gain by BMI before pregnancy',
      colors: { on: '#B4467A', base: '#E6BCD0', dim: '#E6BCD0', inkOn: '#fff', ink: '#5A1F3B' },
      rows: GAIN[kind].map(function(r){ return { label: r.name, lo: r.lo, hi: r.hi, on: cat && r.name === cat.name }; })
    });
  }
  bindSeg(body, function(v){ if (v === 'us' || v === 'metric') { unit = v; fields(); } else { kind = v; draw(); } });
  fields();
};

/* ================================================= sleep needs by age
   CDC table (from the American Academy of Sleep Medicine consensus):
   hours per 24 hours including naps. Newborns: no AASM range (see article). */
var SLEEP = [
  { id: 'inf', label: 'Babies 4-12 months', lo: 12, hi: 16, from: 4, to: 12 },
  { id: 'tod', label: 'Toddlers 1-2 years', lo: 11, hi: 14, from: 12, to: 36 },
  { id: 'pre', label: 'Preschool 3-5 years', lo: 10, hi: 13, from: 36, to: 72 },
  { id: 'sch', label: 'School age 6-12', lo: 9, hi: 12, from: 72, to: 156 },
  { id: 'teen', label: 'Teens 13-17', lo: 8, hi: 10, from: 156, to: 216 }
];
T['sleep-needs'] = function(el){
  var body = G.toolShell(el, 'sleep-needs', 'Sleep needs by age', 'Chart');
  body.innerHTML = '<div class="field-row"><label class="field">Your child\'s age<select id="sl-age">' +
    '<option value="">Show all ages</option><option value="2">Under 4 months</option>' +
    SLEEP.map(function(r){ return '<option value="' + r.id + '">' + r.label + '</option>'; }).join('') +
    '</select></label><label class="field">Usual bedtime<input type="time" id="sl-bed" value="20:00"></label></div>' +
    '<div id="sl-out" aria-live="polite"></div><div class="chart" id="sl-chart"></div>' +
    '<p class="tool-src">Hours in 24 hours, from the CDC\'s table based on the American Academy of Sleep Medicine consensus. Hours include naps for babies, toddlers and preschoolers. Babies under 4 months have no official range.</p>';
  var sel = $('#sl-age', body), bed = $('#sl-bed', body);
  var SL_MAP = { newborn: '2', baby: 'inf', toddler: 'tod', preschool: 'pre', school: 'sch', teen: 'teen' };
  if (SL_MAP[URL_STAGE]) sel.value = SL_MAP[URL_STAGE];
  function draw(){
    var r = SLEEP.filter(function(x){ return x.id === sel.value; })[0];
    var out = $('#sl-out', body);
    if (sel.value === '2'){
      out.innerHTML = '<div class="result"><div class="result-big">No set range under 4 months</div><div class="result-sub">Newborns sleep on and off around the clock and wake to eat. Follow safe sleep rules for every sleep.</div></div>';
    } else if (r){
      var t = (bed.value || '20:00').split(':'), mins = (+t[0]) * 60 + (+t[1]);
      var wake = '';
      if (r.id === 'sch' || r.id === 'teen' || r.id === 'pre'){
        var a = (mins + r.lo * 60) % 1440, b = (mins + r.hi * 60) % 1440;
        wake = ' With no naps, a ' + fmtTime(mins) + ' bedtime means waking between <strong>' + fmtTime(a) + '</strong> and <strong>' + fmtTime(b) + '</strong>.';
      }
      out.innerHTML = '<div class="result"><div class="result-sub">' + r.label + '</div><div class="result-big">' + r.lo + ' to ' + r.hi +
        ' hours</div><div class="result-sub">per 24 hours' + (r.id === 'inf' || r.id === 'tod' || r.id === 'pre' ? ', including naps.' : '.') + wake + '</div></div>';
    } else out.innerHTML = '';
    chartInto($('#sl-chart', body), 300, function(W){ return chart(r, W); });
  }
  function fmtTime(m){ var hh = Math.floor(m / 60), mm = m % 60; var ap = hh >= 12 ? 'PM' : 'AM'; hh = hh % 12 || 12; return hh + ':' + pad(mm) + ' ' + ap; }
  function chart(on, W){
    return rangeBars(W, {
      min: 6, max: 18, step: 2, unit: 'h', label: 'Recommended hours of sleep per 24 hours by age group',
      colors: { on: '#2E5D8A', base: '#9FB8CF', dim: '#DCE4EC', inkOn: '#fff', ink: '#1D3954' },
      rows: SLEEP.map(function(r){ var hi = on && on.id === r.id; return { label: r.label, lo: r.lo, hi: r.hi, on: hi, dim: on && !hi }; })
    });
  }
  sel.addEventListener('change', draw); bed.addEventListener('input', draw);
  draw();
};

/* ================================================= car seat stage finder
   NHTSA's four stages and the AAP's advice (rear-facing as long as the seat
   allows; booster until the belt fits, usually 4'9" and 8-12 years; back seat
   until 13), plus the Illinois Child Passenger Protection Act (625 ILCS 25).
   See car-seats for the citations. */
var SEAT_ART = {
  rear: '<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M8 70h104" stroke="#9aa69d" stroke-width="2"/><path d="M96 12 l12 6-12 6" fill="none" stroke="#9aa69d" stroke-width="2"/><text x="60" y="10" font-size="8" text-anchor="middle" fill="#55635A">front of car &#8594;</text><path d="M34 66 Q22 40 34 22 L44 18 Q54 40 66 56 L86 58 Q90 66 82 68 Z" fill="#cfd8ea" stroke="#2E5D8A" stroke-width="2"/><circle cx="44" cy="30" r="7" fill="#F2C9A5"/><path d="M48 36 Q56 48 72 54" stroke="#E08A3C" stroke-width="7" stroke-linecap="round" fill="none"/></svg>',
  forward: '<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M8 70h104" stroke="#9aa69d" stroke-width="2"/><path d="M96 12 l12 6-12 6" fill="none" stroke="#9aa69d" stroke-width="2"/><text x="60" y="10" font-size="8" text-anchor="middle" fill="#55635A">front of car &#8594;</text><path d="M40 68 L36 18 Q36 12 44 12 L50 12 Q54 40 56 52 L84 52 Q88 66 80 68 Z" fill="#cfd8ea" stroke="#2E5D8A" stroke-width="2"/><circle cx="52" cy="22" r="7" fill="#F2C9A5"/><path d="M52 30 L54 48 L76 50" stroke="#E08A3C" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M47 31 L58 44" stroke="#2E5D8A" stroke-width="2"/></svg>',
  booster: '<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M8 70h104" stroke="#9aa69d" stroke-width="2"/><path d="M96 12 l12 6-12 6" fill="none" stroke="#9aa69d" stroke-width="2"/><text x="60" y="10" font-size="8" text-anchor="middle" fill="#55635A">front of car &#8594;</text><path d="M28 68 L26 14 L38 14 L40 54 L90 54 L92 68 Z" fill="#e6e9e2" stroke="#9aa69d" stroke-width="1.5"/><path d="M38 56 L86 56 L86 64 L40 64 Z" fill="#cfd8ea" stroke="#2E5D8A" stroke-width="2"/><circle cx="46" cy="20" r="7" fill="#F2C9A5"/><path d="M46 28 L48 50 L80 52" stroke="#E08A3C" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M40 30 L56 50" stroke="#3F6B4F" stroke-width="2.5"/></svg>',
  belt: '<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M8 70h104" stroke="#9aa69d" stroke-width="2"/><path d="M96 12 l12 6-12 6" fill="none" stroke="#9aa69d" stroke-width="2"/><text x="60" y="10" font-size="8" text-anchor="middle" fill="#55635A">front of car &#8594;</text><path d="M28 68 L26 12 L38 12 L40 54 L92 54 L94 68 Z" fill="#e6e9e2" stroke="#9aa69d" stroke-width="1.5"/><circle cx="46" cy="18" r="7.5" fill="#F2C9A5"/><path d="M46 27 L48 50 L84 52" stroke="#E08A3C" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M40 28 L56 50 M42 50 L64 50" stroke="#3F6B4F" stroke-width="2.5"/></svg>'
};
var SEAT_STAGES = [
  { id: 'rear', name: 'Rear-facing seat', when: 'Birth until the seat\'s rear-facing height or weight limit' },
  { id: 'forward', name: 'Forward-facing with harness', when: 'After outgrowing rear-facing, until the harness limit' },
  { id: 'booster', name: 'Booster seat', when: 'After outgrowing the harness, until the belt fits' },
  { id: 'belt', name: 'Seat belt', when: 'When the belt fits: usually 4 ft 9 in, age 8-12' }
];
T['car-seat'] = function(el){
  var body = G.toolShell(el, 'car-seat', 'Car seat stage finder', 'Guide');
  body.innerHTML =
    '<div class="field-row">' +
      '<label class="field">Age<span class="hint">years</span><input type="number" id="cs-y" min="0" max="17" value="1"></label>' +
      '<label class="field">&nbsp;<span class="hint">months</span><input type="number" id="cs-m" min="0" max="11" value="0"></label>' +
      '<label class="field">Weight<span class="hint">pounds</span><input type="number" id="cs-w" min="3" max="250" placeholder="optional"></label>' +
      '<label class="field">Height<span class="hint">inches</span><input type="number" id="cs-h" min="15" max="80" placeholder="optional"></label>' +
    '</div>' +
    '<div class="field-row"><label class="field">Has your child outgrown the current seat\'s limits (see its label)?' +
      '<select id="cs-out"><option value="no">No, still within the limits</option><option value="rear">Outgrown rear-facing limits</option><option value="harness">Outgrown the harness limits</option></select></label></div>' +
    '<div class="stage-cards" id="cs-cards"></div><div id="cs-out-box" aria-live="polite"></div>' +
    '<p class="tool-src">Based on NHTSA and American Academy of Pediatrics advice and the Illinois Child Passenger Protection Act. Always follow your seat\'s manual and labels. A certified technician can check your install for free.</p>';
  var ins = ['#cs-y', '#cs-m', '#cs-w', '#cs-h', '#cs-out'].map(function(s){ return $(s, body); });
  var CS_MAP = { newborn: [0, 1], baby: [0, 6], toddler: [2, 0], preschool: [4, 0], school: [8, 0], teen: [13, 0] };
  if (CS_MAP[URL_STAGE]){ ins[0].value = CS_MAP[URL_STAGE][0]; ins[1].value = CS_MAP[URL_STAGE][1]; }
  function draw(){
    var age = (+ins[0].value || 0) + (+ins[1].value || 0) / 12;
    var w = +ins[2].value || null, ht = +ins[3].value || null, outgrown = ins[4].value;
    var stage, why;
    if (outgrown === 'no'){
      if (age < 2) { stage = 'rear'; why = 'Keep your child rear-facing. Pediatricians advise staying rear-facing as long as the seat allows, and most convertible seats go well past age 2.'; }
      else if (age < 4) { stage = 'rear'; why = 'If the seat still fits rear-facing, keep it that way: it is the safest position. Switch to forward-facing with a harness only once your child outgrows the rear-facing limits.'; }
      else if (ht && ht >= 57 && age >= 8) { stage = 'belt'; why = 'At 4 ft 9 in and older than 8, your child may be ready for the seat belt alone if the seat belt passes the fit check in this article.'; }
      else { stage = 'forward'; why = 'Keep using the harness until your child reaches the seat\'s top harness height or weight limit.'; }
    } else if (outgrown === 'rear'){
      stage = 'forward'; why = 'Move to a forward-facing seat with a 5-point harness and always use the top tether.';
    } else {
      if (ht && ht >= 57 && age >= 8) { stage = 'belt'; why = 'Your child may be ready for the belt alone. Check the seat belt fit (see the article); if any part fails, stay in the booster.'; }
      else { stage = 'booster'; why = 'Use a belt-positioning booster with the lap and shoulder belt until the belt fits on its own, usually at 4 ft 9 in and between 8 and 12 years old.'; }
    }
    var order = SEAT_STAGES.map(function(s){ return s.id; });
    $('#cs-cards', body).innerHTML = SEAT_STAGES.map(function(s){
      return '<div class="stage-card' + (s.id === stage ? ' on' : '') + '" style="--stage:#2E5D8A">' + SEAT_ART[s.id] +
        '<strong>' + (order.indexOf(s.id) + 1) + '. ' + s.name + '</strong>' + s.when + '</div>';
    }).join('');
    var law = [];
    if (age < 8) law.push(['ok', 'Illinois law: children under 8 must ride in a car seat or booster that fits them.']);
    if (age < 2){
      var exempt = (w && w >= 40) || (ht && ht >= 40);
      law.push([exempt ? 'ok' : 'no', exempt
        ? 'Illinois law allows forward-facing before 2 only for children 40 lb or more, or 40 in or taller. Pediatricians still advise rear-facing as long as the seat allows.'
        : 'Illinois law: children under 2 must ride rear-facing (unless they weigh 40 lb or more, or are 40 in or taller).']);
      if (stage !== 'rear' && !exempt) law.push(['no', 'Forward-facing would not meet Illinois law at this age and size.']);
    }
    if (age < 13) law.push(['ok', 'Ride in the back seat until age 13. Never put a rear-facing seat in front of an active airbag.']);
    $('#cs-out-box', body).innerHTML = '<div class="result"><div class="result-sub">Suggested stage</div><div class="result-big">' +
      SEAT_STAGES[order.indexOf(stage)].name + '</div><div class="result-sub">' + why + '</div></div>' +
      '<ul class="checklist">' + law.map(function(l){ return '<li><span class="' + l[0] + '" aria-hidden="true">' + (l[0] === 'ok' ? '&#10003;' : '!') + '</span><span>' + l[1] + '</span></li>'; }).join('') + '</ul>';
  }
  ins.forEach(function(i){ i.addEventListener('input', draw); i.addEventListener('change', draw); });
  draw();
};

/* ================================================= kindergarten start year
   105 ILCS 5/10-20.12 (age 5 on or before Sept 1) and 105 ILCS 5/26-1
   (compulsory from age 6 on or before Sept 1). See preschool-and-kindergarten. */
T['k-start'] = function(el){
  var body = G.toolShell(el, 'k-start', 'When can my child start kindergarten?', 'Calculator');
  body.innerHTML = '<div class="field-row"><label class="field">Child\'s birthday<input type="date" id="ks-b"></label></div>' +
    '<div id="ks-out" aria-live="polite"></div>' +
    '<p class="tool-src">Uses Illinois\'s September 1 cutoff. Districts can admit a child earlier after a readiness assessment, and rules differ for full-year calendars. Your date stays in this browser.</p>';
  var inp = $('#ks-b', body);
  function fallWhenAge(b, age){
    // first fall (Sept 1 of year Y) on or before which the child has turned `age`
    var y = b.getFullYear() + age;
    var birthdayThatYear = new Date(y, b.getMonth(), b.getDate());
    return birthdayThatYear <= new Date(y, 8, 1) ? y : y + 1;
  }
  function draw(){
    var b = parseIso(inp.value);
    if (!b){ $('#ks-out', body).innerHTML = '<div class="result"><div class="result-sub">Enter a birthday to see the school years.</div></div>'; return; }
    var k = fallWhenAge(b, 5), must = fallWhenAge(b, 6), pk = fallWhenAge(b, 3);
    function yr(y){ return 'fall ' + y + ' (the ' + y + '-' + String(y + 1).slice(2) + ' school year)'; }
    $('#ks-out', body).innerHTML = '<div class="result"><div class="result-sub">Can start kindergarten</div><div class="result-big">' + yr(k) + '</div></div>' +
      '<ul class="checklist">' +
      '<li><span class="ok" aria-hidden="true">&#10003;</span><span>District preschool: Naperville 203\'s Ann Reid program takes children who are 3 or 4 by September 1, so from ' + yr(pk) + '.</span></li>' +
      '<li><span class="ok" aria-hidden="true">&#10003;</span><span>Register in the winter or spring before: District 203 opened kindergarten enrollment on February 1 and District 204 on May 1 last cycle.</span></li>' +
      '<li><span class="no" aria-hidden="true">!</span><span>School is required by law from ' + yr(must) + ', when your child is 6 by September 1. Kindergarten itself isn\'t mandatory in Illinois.</span></li>' +
      '</ul>';
  }
  inp.addEventListener('input', draw); inp.addEventListener('change', draw);
  draw();
};

/* ================================================= home safety walk-through
   CPSC childproofing guide, Anchor It!, CPSC window falls and scalds, CDC Up
   and Away, AAP drowning and gun storage, Illinois Safe Gun Storage Act.
   See home-safety for the citations. */
var HOME_ROOMS = [
  { id: 'all', label: 'Every room', items: [
    'TVs, dressers and bookcases anchored to the wall',
    'Smoke alarms on every level, in each bedroom and outside sleeping areas, tested monthly',
    'Carbon monoxide alarms outside sleeping areas',
    'Window stops or guards so windows open no more than 4 inches, with furniture kept away from windows',
    'Cordless window blinds and shades',
    'Outlet covers your child can\'t remove, or tamper-resistant outlets',
    'Gates at the top of stairs screwed into the wall' ] },
  { id: 'kitchen', label: 'Kitchen & laundry', items: [
    'Latches on cabinets with cleaners, knives, matches and lighters',
    'Laundry and dishwasher packets in their sealed package, locked up and out of sight',
    'Anti-tip bracket on a free-standing range',
    'No carrying hot drinks or food while holding your baby, and no cooking left unattended' ] },
  { id: 'bath', label: 'Bathroom', items: [
    'Water heater set to 120°F or lower',
    'Children never left alone in or near the bathtub, even briefly',
    'Medicines and vitamins up high and out of sight, with caps relocked every time' ] },
  { id: 'bed', label: 'Bedrooms & play', items: [
    'A bare crib: firm mattress, fitted sheet, nothing else',
    'Spare button batteries out of reach, and toy battery compartments taped shut if a child can open them',
    'Sets of small high-powered magnets thrown out' ] },
  { id: 'out', label: 'Pool & yard', items: [
    'Pool fenced on all four sides, at least 4 feet high',
    'Pool gate self-closing and self-latching, opening outward, with the latch at least 54 inches up',
    'An adult "water watcher" whenever children are in or near water',
    'Coast Guard-approved life jackets for young children and weak swimmers',
    'Car doors and trunk locked, with keys out of reach' ] },
  { id: 'guns', label: 'Firearms', items: [
    'Any gun stored locked and unloaded, with ammunition locked separately',
    'Keys and combinations kept away from children and teens',
    'Asking about unlocked guns before your child visits another home' ] }
];
T['home-check'] = function(el){
  var body = G.toolShell(el, 'home-check', 'Home safety walk-through', 'Checklist');
  var saved = G.store('naperguide_home') || {};
  var cur = saved.room || HOME_ROOMS[0].id;
  var checks = saved.checks || {};
  body.innerHTML = '<p style="margin:0 0 8px">Walk through your home room by room and tick what\'s done.</p>' +
    '<div class="age-scroller" role="group" aria-label="Room">' + HOME_ROOMS.map(function(r){
      return '<button type="button" data-room="' + r.id + '" aria-pressed="' + (r.id === cur) + '">' + r.label + '</button>';
    }).join('') + '</div><ul class="ms-list" id="hc-list"></ul><div id="hc-sum" aria-live="polite"></div>' +
    '<p class="tool-src">From CPSC, CDC and American Academy of Pediatrics guidance and Illinois law; see the sources below. Ticks are saved only in this browser.</p>';
  function save(){ G.store('naperguide_home', { room: cur, checks: checks }); }
  function sum(){
    var total = 0, done = 0;
    HOME_ROOMS.forEach(function(r){ r.items.forEach(function(t, i){ total++; if (checks[r.id + ':' + i]) done++; }); });
    var pct = Math.round(100 * done / total);
    $('#hc-sum', body).innerHTML = '<div class="result"><div class="result-sub">' + done + ' of ' + total + ' done across your home</div>' +
      '<div class="ms-progress"><span style="width:' + pct + '%"></span></div></div>';
  }
  function draw(){
    var r = HOME_ROOMS.filter(function(x){ return x.id === cur; })[0];
    $('#hc-list', body).innerHTML = r.items.map(function(text, i){
      var key = r.id + ':' + i;
      return '<li><label><input type="checkbox" data-k="' + key + '"' + (checks[key] ? ' checked' : '') + '><span>' + esc(text) + '</span></label></li>';
    }).join('');
    $$('#hc-list input', body).forEach(function(i){ i.addEventListener('change', function(){ checks[i.dataset.k] = i.checked; save(); sum(); }); });
    sum();
  }
  $$('.age-scroller button', body).forEach(function(b){
    b.addEventListener('click', function(){
      cur = b.dataset.room; save();
      $$('.age-scroller button', body).forEach(function(x){ x.setAttribute('aria-pressed', String(x === b)); });
      draw();
    });
  });
  draw();
};

/* ================================================= milestone checklist
   CDC "Learn the Signs. Act Early." checklists (2022 revision): things most
   children (75%) do by each age. Paraphrased; see milestones article. */
var MS_DOMAINS = [
  { id: 'social', label: 'Social & emotional', color: '#B4467A' },
  { id: 'language', label: 'Language & communication', color: '#2F7E98' },
  { id: 'cognitive', label: 'Learning, thinking, problem-solving', color: '#B26B12' },
  { id: 'movement', label: 'Movement & physical', color: '#3F6B4F' }
];
var MILESTONES = [
{
"id": "2m",
"label": "2 months",
"months": 2,
"social": [
"Calms down when spoken to or picked up",
"Looks at your face",
"Seems happy to see you when you walk up",
"Smiles when you talk to or smile at them"
],
"language": [
"Makes sounds other than crying",
"Reacts to loud sounds"
],
"cognitive": [
"Watches you as you move",
"Looks at a toy for several seconds"
],
"movement": [
"Holds head up when on tummy",
"Moves both arms and both legs",
"Opens hands briefly"
]
},
{
"id": "4m",
"label": "4 months",
"months": 4,
"social": [
"Smiles on their own to get your attention",
"Chuckles (not yet a full laugh) when you try to make them laugh",
"Looks at you, moves or makes sounds to get or keep your attention"
],
"language": [
"Makes cooing sounds like \"oooo\" or \"aahh\"",
"Makes sounds back when you talk",
"Turns head toward the sound of your voice"
],
"cognitive": [
"Opens mouth when hungry and sees the breast or bottle",
"Looks at their own hands with interest"
],
"movement": [
"Holds head steady without support when held",
"Holds a toy when you put it in their hand",
"Swings an arm at toys",
"Brings hands to mouth",
"Pushes up onto elbows or forearms on tummy"
]
},
{
"id": "6m",
"label": "6 months",
"months": 6,
"social": [
"Knows familiar people",
"Likes to look at themselves in a mirror",
"Laughs"
],
"language": [
"Takes turns making sounds with you",
"Blows \"raspberries\" (sticks tongue out and blows)",
"Makes squealing noises"
],
"cognitive": [
"Puts things in mouth to explore them",
"Reaches to grab a toy they want",
"Closes lips to show they don't want more food"
],
"movement": [
"Rolls from tummy to back",
"Pushes up with straight arms on tummy",
"Leans on hands to support themselves when sitting"
]
},
{
"id": "9m",
"label": "9 months",
"months": 9,
"social": [
"Is shy, clingy or fearful around strangers",
"Shows several facial expressions (happy, sad, angry, surprised)",
"Looks when you call their name",
"Reacts when you leave (looks, reaches for you or cries)",
"Smiles or laughs at peek-a-boo"
],
"language": [
"Makes lots of different sounds like \"mamamama\" and \"babababa\"",
"Lifts arms up to be picked up"
],
"cognitive": [
"Looks for objects when dropped out of sight",
"Bangs two things together"
],
"movement": [
"Gets to a sitting position by themselves",
"Moves things from one hand to the other",
"Uses fingers to \"rake\" food toward themselves",
"Sits without support"
]
},
{
"id": "12m",
"label": "1 year",
"months": 12,
"social": [
"Plays games with you, like pat-a-cake"
],
"language": [
"Waves \"bye-bye\"",
"Calls a parent \"mama\", \"dada\" or another special name",
"Understands \"no\" (pauses briefly or stops)"
],
"cognitive": [
"Puts something in a container, like a block in a cup",
"Looks for things they see you hide, like a toy under a blanket"
],
"movement": [
"Pulls up to stand",
"Walks holding on to furniture",
"Drinks from a cup without a lid, as you hold it",
"Picks things up between thumb and pointer finger"
]
},
{
"id": "15m",
"label": "15 months",
"months": 15,
"social": [
"Copies other children while playing",
"Shows you an object they like",
"Claps when excited",
"Hugs a stuffed doll or other toy",
"Shows you affection (hugs, cuddles or kisses)"
],
"language": [
"Tries to say one or two words besides \"mama\" or \"dada\", like \"ba\" for ball",
"Looks at a familiar object when you name it",
"Follows directions given with a gesture and words",
"Points to ask for something or to get help"
],
"cognitive": [
"Tries to use things the right way, like a phone, cup or book",
"Stacks at least two small objects, like blocks"
],
"movement": [
"Takes a few steps on their own",
"Uses fingers to feed themselves some food"
]
},
{
"id": "18m",
"label": "18 months",
"months": 18,
"social": [
"Moves away from you but looks to make sure you are close by",
"Points to show you something interesting",
"Puts hands out for you to wash them",
"Looks at a few pages in a book with you",
"Helps you dress them (pushes arm through a sleeve or lifts a foot)"
],
"language": [
"Tries to say three or more words besides \"mama\" or \"dada\"",
"Follows one-step directions without gestures, like \"Give it to me\""
],
"cognitive": [
"Copies you doing chores, like sweeping",
"Plays with toys in a simple way, like pushing a toy car"
],
"movement": [
"Walks without holding on",
"Scribbles",
"Drinks from a cup without a lid, may spill sometimes",
"Feeds themselves with their fingers",
"Tries to use a spoon",
"Climbs on and off a couch or chair without help"
]
},
{
"id": "24m",
"label": "2 years",
"months": 24,
"social": [
"Notices when others are hurt or upset",
"Looks at your face to see how to react in a new situation"
],
"language": [
"Points to things in a book when you ask, like \"Where is the bear?\"",
"Says at least two words together, like \"More milk\"",
"Points to at least two body parts when asked",
"Uses more gestures than waving and pointing, like blowing a kiss or nodding yes"
],
"cognitive": [
"Holds something in one hand while using the other, like holding a container and taking the lid off",
"Tries to use switches, knobs or buttons on a toy",
"Plays with more than one toy at once, like toy food on a toy plate"
],
"movement": [
"Kicks a ball",
"Runs",
"Walks (not climbs) up a few stairs, with or without help",
"Eats with a spoon"
]
},
{
"id": "30m",
"label": "30 months",
"months": 30,
"social": [
"Plays next to other children and sometimes plays with them",
"Shows you what they can do (\"Look at me!\")",
"Follows simple routines when told, like helping pick up toys at clean-up time"
],
"language": [
"Says about 50 words",
"Says two or more words together with an action word, like \"Doggie run\"",
"Names things in a book when you point and ask",
"Says words like \"I\", \"me\" or \"we\""
],
"cognitive": [
"Uses things to pretend, like feeding a block to a doll as if it were food",
"Shows simple problem-solving, like standing on a stool to reach something",
"Follows two-step instructions, like \"Put the toy down and close the door\"",
"Knows at least one color, like pointing to a red crayon when asked"
],
"movement": [
"Uses hands to twist things, like turning doorknobs or unscrewing lids",
"Takes off some clothes, like loose pants or an open jacket",
"Jumps off the ground with both feet",
"Turns book pages one at a time when you read together"
]
},
{
"id": "36m",
"label": "3 years",
"months": 36,
"social": [
"Calms down within 10 minutes after you leave, like at child care drop-off",
"Notices other children and joins them to play"
],
"language": [
"Talks with you in a conversation using at least two back-and-forth exchanges",
"Asks \"who\", \"what\", \"where\" or \"why\" questions",
"Says what action is happening in a picture or book when asked, like \"running\" or \"eating\"",
"Says their first name when asked",
"Talks well enough for others to understand most of the time"
],
"cognitive": [
"Draws a circle when you show them how",
"Avoids touching hot things, like a stove, when you warn them"
],
"movement": [
"Strings items together, like large beads or macaroni",
"Puts on some clothes by themselves, like loose pants or a jacket",
"Uses a fork"
]
},
{
"id": "48m",
"label": "4 years",
"months": 48,
"social": [
"Pretends to be something else during play (teacher, superhero, dog)",
"Asks to go play with children if none are around",
"Comforts others who are hurt or sad",
"Avoids danger, like not jumping from tall heights at the playground",
"Likes to be a \"helper\"",
"Changes behavior based on where they are (library, playground, place of worship)"
],
"language": [
"Says sentences with four or more words",
"Says some words from a song, story or nursery rhyme",
"Talks about at least one thing that happened during the day",
"Answers simple questions, like \"What is a coat for?\""
],
"cognitive": [
"Names a few colors of items",
"Tells what comes next in a well-known story",
"Draws a person with three or more body parts"
],
"movement": [
"Catches a large ball most of the time",
"Serves themselves food or pours water, with adult supervision",
"Unbuttons some buttons",
"Holds a crayon or pencil between fingers and thumb (not a fist)"
]
},
{
"id": "60m",
"label": "5 years",
"months": 60,
"social": [
"Follows rules or takes turns when playing games with other children",
"Sings, dances or acts for you",
"Does simple chores at home, like matching socks or clearing the table"
],
"language": [
"Tells a story they heard or made up with at least two events",
"Answers simple questions about a book or story after you read or tell it",
"Keeps a conversation going with more than three back-and-forth exchanges",
"Uses or recognizes simple rhymes (bat-cat, ball-tall)"
],
"cognitive": [
"Counts to 10",
"Names some numbers between 1 and 5 when you point to them",
"Uses words about time, like \"yesterday\", \"tomorrow\", \"morning\" or \"night\"",
"Pays attention for 5 to 10 minutes during activities like story time or crafts (screen time doesn't count)",
"Writes some letters in their name",
"Names some letters when you point to them"
],
"movement": [
"Buttons some buttons",
"Hops on one foot"
]
}
];
T['milestones'] = function(el){
  var body = G.toolShell(el, 'milestones', 'Milestone checklist', 'Checklist');
  var saved = G.store('naperguide_ms') || {};
  var MS_MAP = { newborn: '2m', baby: '6m', toddler: '18m', preschool: '48m' };
  var cur = MS_MAP[URL_STAGE] || saved.age || MILESTONES[0].id;
  var checks = saved.checks || {};
  body.innerHTML = '<p style="margin:0 0 8px">Pick an age, then tick what your child does. If your child was born early, ask your pediatrician which age to use.</p>' +
    '<div class="age-scroller" role="group" aria-label="Age">' + MILESTONES.map(function(m){
      return '<button type="button" data-age="' + m.id + '" aria-pressed="' + (m.id === cur) + '">' + m.label + '</button>';
    }).join('') + '</div><div id="ms-list"></div><div id="ms-sum" aria-live="polite"></div>' +
    '<p class="tool-src">Milestones paraphrased from the CDC\'s checklists, which list what at least 3 in 4 children do by each age. Ticks are saved only in this browser. This is not a screening test: your pediatrician does formal screening at checkups.</p>';
  function draw(){
    var m = MILESTONES.filter(function(x){ return x.id === cur; })[0];
    var html = '';
    MS_DOMAINS.forEach(function(d){
      if (!m[d.id] || !m[d.id].length) return;
      html += '<div class="ms-domain"><h4><i style="background:' + d.color + '"></i>' + d.label + '</h4><ul class="ms-list">' +
        m[d.id].map(function(text, i){
          var key = m.id + ':' + d.id + ':' + i;
          return '<li><label><input type="checkbox" data-k="' + key + '"' + (checks[key] ? ' checked' : '') + '><span>' + esc(text) + '</span></label></li>';
        }).join('') + '</ul></div>';
    });
    $('#ms-list', body).innerHTML = html;
    $$('#ms-list input', body).forEach(function(i){ i.addEventListener('change', function(){ checks[i.dataset.k] = i.checked; save(); sum(); }); });
    sum();
  }
  function sum(){
    var all = $$('#ms-list input', body), done = all.filter(function(i){ return i.checked; }).length;
    var pct = all.length ? Math.round(100 * done / all.length) : 0;
    $('#ms-sum', body).innerHTML = '<div class="result"><div class="result-sub">' + done + ' of ' + all.length + ' ticked</div>' +
      '<div class="ms-progress"><span style="width:' + pct + '%"></span></div><div class="result-sub">' +
      (done === all.length ? 'Lovely. Keep checking at the next age.' :
        'If your child isn\'t doing one or more of these, or has lost skills they once had, talk with your pediatrician now rather than waiting. In Illinois you can also ask for a free Early Intervention evaluation (birth to 3) or a school district screening (3 and up).') + '</div></div>';
  }
  function save(){ G.store('naperguide_ms', { age: cur, checks: checks }); }
  $$('.age-scroller button', body).forEach(function(b){
    b.addEventListener('click', function(){
      cur = b.dataset.age; save();
      $$('.age-scroller button', body).forEach(function(x){ x.setAttribute('aria-pressed', String(x === b)); });
      draw();
    });
  });
  draw();
};

/* ================================================= timeline helper
   A horizontal track with labeled segments (bands) and point/range markers,
   used by the prenatal, checkup and teen-driving timelines. */
function trackSvg(opts, W){
  W = W || 760;
  var x0 = opts.x0 || 24, x1 = W - 24, min = opts.min, max = opts.max;
  function X(v){ return x0 + (x1 - x0) * (v - min) / (max - min); }
  var s = '', y = 36;
  (opts.bands || []).forEach(function(b){
    s += '<rect x="' + X(b.from) + '" y="' + y + '" width="' + (X(b.to) - X(b.from)) + '" height="30" fill="' + b.color + '"/>';
    s += '<text x="' + ((X(b.from) + X(b.to)) / 2) + '" y="' + (y + 19) + '" font-size="12" text-anchor="middle" fill="' + (b.ink || '#223028') + '" font-weight="600">' + esc(b.label) + '</text>';
  });
  (opts.ticks || []).forEach(function(t){
    s += '<line x1="' + X(t.v) + '" x2="' + X(t.v) + '" y1="' + (y + 30) + '" y2="' + (y + 36) + '" stroke="#8b968e"/>';
    s += '<line x1="' + X(t.v) + '" x2="' + X(t.v) + '" y1="' + (y + 54) + '" y2="@GRID_END@" stroke="#E6EAE1"/>';
    s += '<text x="' + X(t.v) + '" y="' + (y + 48) + '" font-size="11" text-anchor="middle" fill="#55635A">' + esc(t.label) + '</text>';
  });
  var rowY = y + 64, lanes = [];
  (opts.items || []).forEach(function(it){
    var a = X(it.from), b = X(it.to != null ? it.to : it.from);
    var labelW = it.label.length * 6.3 + 10;
    var tx = it.to != null ? a : a + 8, anchor = 'start';
    if (tx + labelW > W - 4) { tx = Math.max(b, a + 8); anchor = 'end'; tx = Math.min(tx, W - 4); }
    var left = anchor === 'end' ? tx - labelW : (it.to != null ? a : a - 5);
    var right = anchor === 'end' ? Math.max(b, tx) : Math.max(b, left + labelW);
    var lane = 0;
    while (lanes[lane] != null && lanes[lane] > left - 6) lane++;
    lanes[lane] = right;
    var yy = rowY + lane * 26, col = it.color || '#3F6B4F';
    if (it.to != null) s += '<rect x="' + a + '" y="' + (yy - 6) + '" width="' + Math.max(4, b - a) + '" height="8" rx="4" fill="' + col + '"/>';
    else s += '<circle cx="' + a + '" cy="' + (yy - 2) + '" r="5" fill="' + col + '"/>';
    s += '<text x="' + tx + '" y="' + (yy + 13) + '" font-size="11.5" text-anchor="' + anchor + '" fill="#223028">' + esc(it.label) + '</text>';
  });
  var H = rowY + lanes.length * 26 + 10;
  return svg(W, H, s.split('@GRID_END@').join(String(H - 4)), opts.label);
}

/* ================================================= prenatal timeline
   ACOG visit schedule and test/vaccine timing; see prenatal-care. */
var PRENATAL = {
  bands: [
    { from: 4, to: 28, label: 'visits about every 4 weeks', color: '#F3D6E3' },
    { from: 28, to: 36, label: 'every 2 weeks', color: '#E6BCD0' },
    { from: 36, to: 41, label: 'weekly', color: '#D49AB6' }
  ],
  items: [
    { from: 8, label: 'first visit: blood and urine tests', color: '#B4467A' },
    { from: 6, to: 13.9, label: 'dating ultrasound (1st trimester)', color: '#3F6B4F' },
    { from: 10, to: 14, label: 'optional: cell-free DNA (from 10 w), first-trimester screen (11-14 w)', color: '#B4467A' },
    { from: 15, to: 20, label: 'optional: quad screen', color: '#B4467A' },
    { from: 18, to: 22, label: 'anatomy ultrasound', color: '#3F6B4F' },
    { from: 24, to: 28, label: 'glucose test (gestational diabetes)', color: '#B4467A' },
    { from: 27, to: 36, label: 'Tdap (whooping cough) vaccine', color: '#2F7E98' },
    { from: 28, label: 'Rh shot if Rh-negative', color: '#B4467A' },
    { from: 32, to: 36.9, label: 'RSV vaccine (in season)', color: '#2F7E98' },
    { from: 36, to: 37.9, label: 'group B strep swab', color: '#B4467A' }
  ]
};
T['prenatal-timeline'] = function(el){
  var body = G.toolShell(el, 'prenatal-timeline', 'Prenatal visit and test timeline', 'Timeline');
  var ticks = []; for (var w = 0; w <= 42; w += 4) ticks.push({ v: w, label: w + 'w' });
  body.innerHTML = '<div class="chart" id="pt-chart"></div>' +
    '<div class="legend"><span><i style="background:#B4467A"></i>Tests and screening</span><span><i style="background:#2F7E98"></i>Vaccines</span><span><i style="background:#3F6B4F"></i>Ultrasound</span></div>' +
    '<p class="tool-src">Typical timing for an uncomplicated pregnancy. Your clinician may add visits or tests.</p>';
  chartInto($('#pt-chart', body), 680, function(W){
    return trackSvg({ min: 0, max: 42, bands: PRENATAL.bands, ticks: ticks, items: PRENATAL.items,
      label: 'Typical prenatal visits, tests and vaccines by week of pregnancy' }, W);
  });
};

/* ================================================= vaccine timeline
   AAP 2026 schedule (endorsed by IDPH) vs the schedule CDC currently posts
   (2025, addendum July 2, 2025). Cited in the vaccines article. Columns are
   checkpoints, not a linear scale. Segments: [fromCol, toCol, kind, label]. */
var VX_COLS = ['Birth', '1 mo', '2 mo', '4 mo', '6 mo', '12 mo', '15 mo', '18 mo', '19-23 mo', '2-3 yr', '4-6 yr', '9-10 yr', '11-12 yr', '13-15 yr', '16 yr', '17-18 yr'];
var VX_KINDS = { routine: 'Recommended for all children', season: 'Every year', shared: 'Shared decision with your clinician', risk: 'Some children (risk-based or optional)', catch: 'Catch-up if missed' };
function vxRows(sched){
  var aap = sched === 'aap';
  return [
    ['Hepatitis B', [[0, 0, 'routine', '1'], [1, 2, 'routine', '2'], [4, 7, 'routine', '3']]],
    ['RSV antibody', [[0, 4, 'routine', '1 dose, if not protected by mom\'s vaccine'], [5, 7, 'risk', 'high risk']]],
    ['Rotavirus (by mouth)', [[2, 2, 'routine', '1'], [3, 3, 'routine', '2'], [4, 4, 'routine', '3*']]],
    ['DTaP (diphtheria, tetanus, whooping cough)', [[2, 2, 'routine', '1'], [3, 3, 'routine', '2'], [4, 4, 'routine', '3'], [6, 7, 'routine', '4'], [10, 10, 'routine', '5']]],
    ['Hib', [[2, 2, 'routine', '1'], [3, 3, 'routine', '2'], [4, 4, 'routine', '3*'], [5, 6, 'routine', '4']]],
    ['Pneumococcal (PCV)', [[2, 2, 'routine', '1'], [3, 3, 'routine', '2'], [4, 4, 'routine', '3'], [5, 6, 'routine', '4']]],
    ['Polio (IPV)', [[2, 2, 'routine', '1'], [3, 3, 'routine', '2'], [4, 7, 'routine', '3'], [10, 10, 'routine', '4']]],
    ['Flu', [[4, 15, 'season', 'every year from 6 months (2 doses the first time, under age 9)']]],
    ['COVID-19', aap ? [[4, 8, 'routine', '6-23 mo'], [9, 15, 'risk', 'if high risk, or if you want it']]
                     : [[4, 15, 'shared', 'shared decision, 6 months to 17 years (recommended if immunocompromised)']]],
    ['MMR (measles, mumps, rubella)', [[5, 6, 'routine', '1'], [10, 10, 'routine', '2']]],
    ['Chickenpox (varicella)', [[5, 6, 'routine', '1'], [10, 10, 'routine', '2']]],
    ['Hepatitis A', [[5, 8, 'routine', '2 doses, 6+ months apart'], [9, 15, 'catch', 'catch-up']]],
    ['Tdap booster', [[12, 12, 'routine', '1']]],
    ['HPV', aap ? [[11, 12, 'routine', 'start at 9-12: 2 doses'], [13, 15, 'catch', 'catch-up']]
                : [[11, 11, 'risk', 'may start'], [12, 12, 'routine', '2 doses'], [13, 15, 'catch', 'catch-up']]],
    ['Meningococcal ACWY', [[12, 12, 'routine', '1'], [14, 14, 'routine', '2']]],
    ['Meningococcal B', [[14, 15, 'shared', 'shared decision']]]
  ];
}
T['vaccine-timeline'] = function(el){
  var body = G.toolShell(el, 'vaccine-timeline', 'Vaccine timeline', 'Chart');
  var cur = 'aap';
  body.innerHTML = '<div class="field-row"><div class="field">Schedule' + seg('Schedule', [['aap', 'AAP 2026 (Illinois follows this)'], ['cdc', 'CDC as currently posted']], cur) + '</div></div>' +
    '<div class="vx-wrap" tabindex="0" role="region" aria-label="Vaccine schedule table, scrolls sideways"><div id="vx-table"></div></div><p class="scroll-hint">Scroll sideways to see every age.</p>' +
    '<div class="legend">' + Object.keys(VX_KINDS).map(function(k){ return '<span><i class="dose ' + k + '" style="min-width:12px;padding:0"></i>' + VX_KINDS[k] + '</span>'; }).join('') + '</div>' +
    '<p class="tool-src">Numbers are dose numbers; a wide bar is the age window for that dose. * Depends on the brand used. Not shown: vaccines only for specific conditions or travel. Your pediatrician can tell you what your child is due for.</p>';
  function draw(){
    var html = '<table class="vx"><thead><tr><th class="vx-name" scope="col">Vaccine</th>' + VX_COLS.map(function(c){ return '<th scope="col">' + c + '</th>'; }).join('') + '</tr></thead><tbody>';
    vxRows(cur).forEach(function(r){
      html += '<tr><th class="vx-name" scope="row">' + esc(r[0]) + '</th>';
      var col = 0;
      r[1].forEach(function(sgm){
        while (col < sgm[0]) { html += '<td></td>'; col++; }
        var span = sgm[1] - sgm[0] + 1;
        var tip = esc(r[0] + ': ' + sgm[3] + ' (' + VX_COLS[sgm[0]] + (span > 1 ? ' to ' + VX_COLS[sgm[1]] : '') + ') - ' + VX_KINDS[sgm[2]]);
        html += '<td' + (span > 1 ? ' colspan="' + span + '"' : '') + ' title="' + tip + '">' +
          (span > 1 ? '<span class="bar ' + sgm[2] + '">' + esc(sgm[3]) + '</span>' : '<span class="dose ' + sgm[2] + '">' + esc(sgm[3]) + '</span>') + '</td>';
        col = sgm[1] + 1;
      });
      while (col < VX_COLS.length) { html += '<td></td>'; col++; }
      html += '</tr>';
    });
    $('#vx-table', body).innerHTML = html + '</tbody></table>';
    fit();
  }
  // The hint under the table shows only while the table is wider than its box.
  var wrap = $('.vx-wrap', body);
  function fit(){ wrap.classList.toggle('scrolls', wrap.scrollWidth > wrap.clientWidth + 1); }
  window.addEventListener('resize', fit);
  bindSeg(body, function(v){ cur = v; draw(); });
  draw();
};

/* ================================================= checkup (well-child) timeline
   AAP Bright Futures periodicity schedule; see well-child-visits. */
var VISITS = [
  { at: '3 to 5 days', m: 0.15 }, { at: '1 mo', m: 1 }, { at: '2 mo', m: 2 }, { at: '4 mo', m: 4 }, { at: '6 mo', m: 6 },
  { at: '9 mo', m: 9, flag: 1 }, { at: '12 mo', m: 12 }, { at: '15 mo', m: 15 }, { at: '18 mo', m: 18, flag: 1 },
  { at: '24 mo', m: 24, flag: 1 }, { at: '30 mo', m: 30, flag: 1 },
  { at: 'Ages 3 to 5', m: 36, what: 'Yearly visits. Eye chart vision checks at 4 and 5 (and at 3 if your child can do it). Fluoride varnish continues.' },
  { at: 'Ages 6 to 10', m: 72, what: 'Yearly visits. One cholesterol test between 9 and 11.' },
  { at: 'Ages 11 to 14', m: 132, what: 'Yearly visits. Depression and suicide-risk screening every year from 12. Tdap, HPV and meningococcal shots at 11 to 12.' },
  { at: 'Ages 15 to 21', m: 180, what: 'Yearly visits. Depression screening continues. One HIV test between 15 and 21, and a second cholesterol test between 17 and 21.' }
];
T['well-visits'] = function(el){
  var body = G.toolShell(el, 'well-visits', 'Checkup timeline', 'Timeline');
  var first = VISITS.filter(function(v){ return v.m <= 36; });
  var dots = first.map(function(v){ return { from: v.m, label: v.at, color: v.flag ? '#B4467A' : '#2F7E98' }; });
  // place labels on alternating rows by giving each its own lane via the helper
  body.innerHTML = '<p style="margin:0 0 6px"><strong>Birth to 3 years</strong>: most of the visits happen here.</p><div class="chart" id="wv-chart"></div>' +
    '<div class="legend"><span><i style="background:#2F7E98"></i>Checkup</span><span><i style="background:#B4467A"></i>Checkup with developmental or autism screening</span></div>' +
    '<p style="margin:14px 0 6px"><strong>Age 3 to 21</strong>: one checkup every year.</p>' +
    '<ul class="timeline-list" style="--stage:#2F7E98">' + VISITS.filter(function(v){ return v.what; }).map(function(v){
      return '<li><strong>' + esc(v.at) + '</strong>' + esc(v.what) + '</li>';
    }).join('') + '</ul>' +
    '<p class="tool-src">From the American Academy of Pediatrics Bright Futures schedule. Your pediatrician may add visits.</p>';
  chartInto($('#wv-chart', body), 560, function(W){
    return trackSvg({ min: 0, max: 36, ticks: [[0, 'birth'], [12, '1 year'], [24, '2 years'], [36, '3 years']].map(function(t){ return { v: t[0], label: t[1] }; }),
      bands: [{ from: 0, to: 12, label: '7 checkups by age 1', color: '#D7E9F0' }, { from: 12, to: 36, label: 'toddler years', color: '#E6DDF2' }],
      items: dots, label: 'Recommended checkups from birth to 3 years' }, W);
  });
};

/* ================================================= checkups: recommended vs actual
   Recommended: AAP Bright Futures periodicity schedule (updated Feb 2025).
   Actual: NCHS National Health Interview Survey, 2025, share of children
   with a well-child checkup / any doctor visit in the past 12 months
   (Interactive Summary Health Statistics for Children); and NCHS NHSR 184,
   office-based physician visits per 100 persons, 2019 (NAMCS); and AHRQ MEPS
   2024, mean office-based events and office-based physician visits per person
   by age group (MEPS-HC data tools).
   See well-child-visits for the citations. */
var VC_AGES = [
  { id: 'u1', label: 'Under 1 year', rec: 7, recNote: 'newborn, 3 to 5 days, and 1, 2, 4, 6 and 9 months', grp: 'g0' },
  { id: 'a1', label: '1 year', rec: 3, recNote: '12, 15 and 18 months', grp: 'g0' },
  { id: 'a2', label: '2 years', rec: 2, recNote: '24 and 30 months', grp: 'g0' },
  { id: 'a34', label: '3 to 4 years', rec: 1, recNote: 'once a year', grp: 'g0' },
  { id: 'a511', label: '5 to 11 years', rec: 1, recNote: 'once a year', grp: 'g1' },
  { id: 'a1217', label: '12 to 17 years', rec: 1, recNote: 'once a year', grp: 'g2' },
  { id: 'a1821', label: '18 to 21 years', rec: 1, recNote: 'once a year', grp: '' }
];
var VC_GROUPS = [
  { id: 'g0', label: 'Ages 0 to 4', well: 97.8, any: 98.7 },
  { id: 'g1', label: 'Ages 5 to 11', well: 91.6, any: 93.5 },
  { id: 'g2', label: 'Ages 12 to 17', well: 91.4, any: 93.2 }
];
var VC_AVG = [
  { id: 'v0', label: 'Under 1 year', year: '2019, doctors\' records', doc: 8.2, all: null },
  { id: 'v1', label: 'Under 5 years', year: '2024, family-reported', doc: 2.6, all: 4.4 },
  { id: 'v2', label: '5 to 17 years', year: '2024, family-reported', doc: 1.7, all: 4.8 }
];
var VC_AVGMAP = { u1: 'v0', a1: 'v1', a2: 'v1', a34: 'v1', a511: 'v2', a1217: 'v2' };
var VC_STAGE = { newborn: 'u1', baby: 'u1', toddler: 'a1', preschool: 'a34', school: 'a511', teen: 'a1217' };
T['visit-compare'] = function(el){
  var body = G.toolShell(el, 'visit-compare', 'Checkups: recommended vs. what really happens', 'Compare');
  var cur = VC_STAGE[URL_STAGE] || 'u1';
  body.innerHTML = '<div class="field-row"><label class="field">Your child\'s age<select id="vc-age">' +
    VC_AGES.map(function(a){ return '<option value="' + a.id + '"' + (a.id === cur ? ' selected' : '') + '>' + a.label + '</option>'; }).join('') +
    '</select></label></div><div id="vc-out" aria-live="polite"></div>' +
    '<p style="margin:14px 0 6px"><strong>Recommended checkups each year</strong></p><div class="chart" id="vc-rec"></div>' +
    '<p style="margin:14px 0 6px"><strong>Children who had a visit in the past 12 months, 2025</strong></p><div class="chart" id="vc-act"></div>' +
    '<div class="legend"><span><i style="background:#2F7E98"></i>Well-child checkup</span><span><i style="background:#B9D7E2"></i>Doctor visit for any reason</span></div>' +
    '<p style="margin:14px 0 6px"><strong>Average office visits per child each year, sick visits included</strong></p><div class="chart" id="vc-avg"></div>' +
    '<div class="legend"><span><i style="background:#2F7E98"></i>Visits with a doctor</span><span><i style="background:#B9D7E2"></i>All office visits, any provider</span></div>' +
    '<p class="tool-src">Recommended: the American Academy of Pediatrics Bright Futures schedule (updated February 2025), counting the 12-month checkup in the second year. Actual: CDC\'s National Health Interview Survey, 2025, as reported by parents. Teens report fewer checkups than their parents do. Visits per child: AHRQ\'s Medical Expenditure Panel Survey, 2024, as reported by families, and for babies CDC\'s 2019 survey of doctors\' offices. These count every office visit, sick or well, not only checkups, and families tend to report fewer visits than offices record.</p>';
  var sel = $('#vc-age', body);
  function info(){
    var a = VC_AGES.filter(function(x){ return x.id === sel.value; })[0];
    var g = VC_GROUPS.filter(function(x){ return x.id === a.grp; })[0];
    var html = '<div class="result"><div class="result-sub">' + esc(a.label) + ': recommended</div><div class="result-big">' +
      a.rec + (a.rec === 1 ? ' checkup' : ' checkups') + ' this year</div><div class="result-sub">' + esc(a.recNote) + '</div></div>';
    if (g) html += '<p style="margin:0 0 4px">Nationally, <strong>' + g.well + '%</strong> of children ' + esc(g.label.toLowerCase().replace('ages', 'aged')) +
      ' had a well-child checkup in the past year, and ' + g.any + '% saw a doctor for any reason.</p>';
    var v = VC_AVG.filter(function(x){ return x.id === VC_AVGMAP[a.id]; })[0];
    if (v && v.all === null) html += '<p style="margin:0 0 4px">On average, babies have about <strong>' + v.doc + ' doctor\'s office visits</strong> a year, checkups and sick visits together (2019).</p>';
    else if (v) html += '<p style="margin:0 0 4px">On average, children ' + esc(v.label.replace(' years', '').replace('Under', 'under')) + ' have <strong>' + v.doc + ' visits with a doctor</strong> a year, or ' + v.all +
      ' counting every office visit, such as with a nurse practitioner, therapist or counselor (2024). Both include sick visits, not only checkups.</p>';
    else html += '<p style="margin:0 0 4px">The national surveys cover children under 18, so there\'s no figure for this age.</p>';
    $('#vc-out', body).innerHTML = html;
    return a;
  }
  function recChart(W, on){
    var x0 = 132, x1 = W - 56, top = 24, rowH = 34, max = 8;
    function X(v){ return x0 + (x1 - x0) * v / max; }
    var s = '';
    for (var v = 0; v <= max; v += 2){
      s += '<line x1="' + X(v) + '" x2="' + X(v) + '" y1="' + (top - 6) + '" y2="' + (top + VC_AGES.length * rowH) + '" stroke="#E4E8DE"/>';
      s += '<text x="' + X(v) + '" y="' + (top - 10) + '" font-size="11" text-anchor="middle" fill="#5B6960">' + v + '</text>';
    }
    VC_AGES.forEach(function(a, i){
      var y = top + i * rowH + 6, hi = a.id === on.id;
      s += '<text x="' + (x0 - 10) + '" y="' + (y + 15) + '" font-size="13" text-anchor="end" fill="' + (hi ? '#223028' : '#55635A') + '"' + (hi ? ' font-weight="700"' : '') + '>' + esc(a.label) + '</text>';
      s += '<rect x="' + x0 + '" y="' + y + '" width="' + (X(a.rec) - x0) + '" height="20" rx="6" fill="' + (hi ? '#2F7E98' : '#9CC6D5') + '"/>';
      s += '<text x="' + (X(a.rec) + 6) + '" y="' + (y + 15) + '" font-size="12.5" font-weight="600" fill="#1D4A5A">' + a.rec + '</text>';
    });
    return svg(W, top + VC_AGES.length * rowH + 6, s, 'Recommended checkups per year by age: 7 under 1 year, 3 at age 1, 2 at age 2, then 1 a year');
  }
  function actChart(W, on){
    var x0 = 112, x1 = W - 56, top = 24, grpH = 62, min = 80, max = 100;
    function X(v){ return x0 + (x1 - x0) * (v - min) / (max - min); }
    var s = '';
    for (var v = min; v <= max; v += 5){
      s += '<line x1="' + X(v) + '" x2="' + X(v) + '" y1="' + (top - 6) + '" y2="' + (top + VC_GROUPS.length * grpH) + '" stroke="#E4E8DE"/>';
      s += '<text x="' + X(v) + '" y="' + (top - 10) + '" font-size="11" text-anchor="middle" fill="#5B6960">' + v + '%</text>';
    }
    VC_GROUPS.forEach(function(g, i){
      var y = top + i * grpH + 6, hi = g.id === on.grp;
      s += '<text x="' + (x0 - 10) + '" y="' + (y + 22) + '" font-size="13" text-anchor="end" fill="' + (hi ? '#223028' : '#55635A') + '"' + (hi ? ' font-weight="700"' : '') + '>' + esc(g.label) + '</text>';
      s += '<rect x="' + x0 + '" y="' + y + '" width="' + (X(g.well) - x0) + '" height="20" rx="6" fill="' + (hi ? '#2F7E98' : '#7FB3C6') + '"/>';
      s += '<text x="' + (X(g.well) + 6) + '" y="' + (y + 15) + '" font-size="12.5" font-weight="600" fill="#1D4A5A">' + g.well + '%</text>';
      s += '<rect x="' + x0 + '" y="' + (y + 24) + '" width="' + (X(g.any) - x0) + '" height="14" rx="5" fill="#B9D7E2"/>';
      s += '<text x="' + (X(g.any) + 6) + '" y="' + (y + 35) + '" font-size="11.5" fill="#3F6672">' + g.any + '%</text>';
    });
    s += '<text x="' + x0 + '" y="' + (top + VC_GROUPS.length * grpH + 8) + '" font-size="11" fill="#5B6960">Axis starts at 80%.</text>';
    return svg(W, top + VC_GROUPS.length * grpH + 14, s, 'Share of children with a well-child checkup in the past year in 2025: 97.8% ages 0 to 4, 91.6% ages 5 to 11, 91.4% ages 12 to 17');
  }
  function avgChart(W, on){
    var x0 = 132, x1 = W - 40, top = 24, grpH = 66, max = 10;
    function X(v){ return x0 + (x1 - x0) * v / max; }
    var s = '', hiId = VC_AVGMAP[on.id];
    for (var v = 0; v <= max; v += 2){
      s += '<line x1="' + X(v) + '" x2="' + X(v) + '" y1="' + (top - 6) + '" y2="' + (top + VC_AVG.length * grpH) + '" stroke="#E4E8DE"/>';
      s += '<text x="' + X(v) + '" y="' + (top - 10) + '" font-size="11" text-anchor="middle" fill="#5B6960">' + v + '</text>';
    }
    VC_AVG.forEach(function(r, i){
      var y = top + i * grpH + 6, hi = r.id === hiId;
      s += '<text x="' + (x0 - 10) + '" y="' + (y + 15) + '" font-size="13" text-anchor="end" fill="' + (hi ? '#223028' : '#55635A') + '"' + (hi ? ' font-weight="700"' : '') + '>' + esc(r.label) + '</text>';
      s += '<text x="' + (x0 - 10) + '" y="' + (y + 31) + '" font-size="10.5" text-anchor="end" fill="#5B6960">' + esc(r.year) + '</text>';
      s += '<rect x="' + x0 + '" y="' + y + '" width="' + (X(r.doc) - x0) + '" height="20" rx="6" fill="' + (hi ? '#2F7E98' : '#7FB3C6') + '"/>';
      s += '<text x="' + (X(r.doc) + 6) + '" y="' + (y + 15) + '" font-size="12.5" font-weight="600" fill="#1D4A5A">' + r.doc + '</text>';
      if (r.all !== null){
        s += '<rect x="' + x0 + '" y="' + (y + 24) + '" width="' + (X(r.all) - x0) + '" height="14" rx="5" fill="#B9D7E2"/>';
        s += '<text x="' + (X(r.all) + 6) + '" y="' + (y + 35) + '" font-size="11.5" fill="#3F6672">' + r.all + '</text>';
      }
    });
    return svg(W, top + VC_AVG.length * grpH + 4, s, 'Average office visits per child a year: about 8.2 doctor visits under age 1 (2019); under 5, 2.6 with a doctor and 4.4 with any provider; ages 5 to 17, 1.7 with a doctor and 4.8 with any provider (2024)');
  }
  function draw(){
    var a = info();
    chartInto($('#vc-rec', body), 340, function(W){ return recChart(W, a); });
    chartInto($('#vc-act', body), 340, function(W){ return actChart(W, a); });
    chartInto($('#vc-avg', body), 340, function(W){ return avgChart(W, a); });
  }
  sel.addEventListener('change', draw);
  draw();
};

/* ================================================= formula amounts
   HealthyChildren.org (AAP) amounts; see feeding-your-baby. */
var FORMULA = [
  { label: 'First week', lo: 1, hi: 2, note: 'about 1 to 2 oz, 8 to 12 feeds a day' },
  { label: 'End of month 1', lo: 3, hi: 4, note: '3 to 4 oz about every 3 to 4 hours' },
  { label: 'About 6 months', lo: 6, hi: 8, note: '6 to 8 oz, 4 to 5 times a day' }
];
T['formula-amounts'] = function(el){
  var body = G.toolShell(el, 'formula-amounts', 'Feeding amounts by age', 'Chart');
  body.innerHTML = '<div class="chart" id="fa-chart"></div>' +
    '<p class="tool-src">Typical amounts per feeding for formula-fed babies. Babies vary: follow your baby\'s hunger and fullness cues and their growth at checkups, not the chart.</p>';
  chartInto($('#fa-chart', body), 300, function(W){
    return rangeBars(W, {
      min: 0, max: 9, step: 1, unit: 'oz', stacked: true, label: 'Typical formula amount per feeding by age',
      colors: { on: '#2F7E98', base: '#2F7E98', dim: '#2F7E98', inkOn: '#fff', ink: '#1D3954' },
      rows: FORMULA.map(function(r){ return { label: r.label, sub: r.note, lo: r.lo, hi: r.hi, on: true, text: r.lo + '-' + r.hi + ' oz' }; })
    });
  });
};

/* ================================================= screen time by age
   AAP media guidance; see screen-time. */
var SCREENS = [
  { ages: 'Under 18 months', color: '#2F7E98',
    aap: 'Very little media, and only with an adult watching and talking with them. Video chats with family are fine.',
    sg: 'No screen time.' },
  { ages: '18 to 24 months', color: '#B26B12',
    aap: 'If you start media, choose high-quality programs and watch together. Avoid solo use.',
    sg: 'Less than 1 hour a day.' },
  { ages: '2 to 5 years', color: '#3F6B4F',
    aap: 'No more than 1 hour a day of high-quality programs, watched or played together.',
    sg: 'Less than 1 hour a day.' },
  { ages: '6 to 18 years', color: '#2E5D8A',
    aap: 'No set number of hours. Use the 5 Cs and a family media plan, and keep screens out of meals, bedrooms and the hour before bed.',
    sg: '2 hours a day. Delay smartphones and social media as long as possible.' }
];
var SC_MAP = { newborn: [0], baby: [0], toddler: [1, 2], preschool: [2], school: [3], teen: [3] };
T['screen-plan'] = function(el){
  var body = G.toolShell(el, 'screen-plan', 'Screen time by age: two views', 'Compare');
  body.innerHTML = '<div class="table-wrap"><table class="screen-compare"><thead><tr><th>Age</th><th>American Academy of Pediatrics</th><th>2026 federal advisory</th></tr></thead><tbody>' +
    SCREENS.map(function(r, i){
      var on = (SC_MAP[URL_STAGE] || []).indexOf(i) >= 0;
      return '<tr' + (on ? ' class="is-current"' : '') + '><th scope="row" style="color:' + r.color + '">' + esc(r.ages) + '</th><td data-label="American Academy of Pediatrics">' + esc(r.aap) + '</td><td data-label="2026 federal advisory">' + esc(r.sg) + '</td></tr>';
    }).join('') + '</tbody></table></div>' +
    '<p class="tool-src">AAP column: its long-standing advice for young children on HealthyChildren.org and its 2026 policy, which focuses on content and habits rather than hours. Federal column: the May 2026 advisory on screen use from the Surgeon General\'s office. Both say to keep devices out of bedrooms at night and to make a family media plan.</p>';
};

/* ================================================= Illinois teen driving path
   Illinois Secretary of State graduated licensing rules; see teen-driving. */
var GDL = [
  { age: 'from age 15', title: '1. Instruction permit', rules: [
    'Parent or guardian consent; enrolled in an approved driver education course; pass vision and written tests.',
    'Hold the permit at least 9 months, with no traffic convictions.',
    '50 hours of supervised driving, including 10 at night, with a parent or licensed adult 21 or older.',
    'Night limits: off the road 10 p.m. to 6 a.m. Sunday to Thursday, 11 p.m. to 6 a.m. Friday and Saturday.'] },
  { age: 'ages 16 to 17', title: '2. Initial license', rules: [
    'Minimum age 16, driver education passed, parent certifies the 50 hours.',
    'First 12 months (or until 18): only one passenger under 20, unless they are siblings or the driver\'s children.',
    'Under 18: one front-seat passenger, and no more riders than seat belts. Same night limits.',
    'A conviction in the first year extends the limits until 6 months pass without one.'] },
  { age: 'ages 18 to 20', title: '3. Full license', rules: [
    'Age-based limits end.',
    'Under 19: no phone use while driving, even hands-free, except emergencies.',
    'New drivers 18 to 20 who skipped high school driver ed must take a 6-hour adult course first.'] }
];
T['teen-driving'] = function(el){
  var body = G.toolShell(el, 'teen-driving', 'Illinois teen driver path', 'Timeline');
  body.innerHTML = '<ol class="timeline-list" style="--stage:#2E5D8A">' + GDL.map(function(p){
    return '<li><strong>' + esc(p.title) + ' <span style="font-weight:400;color:#55635A">' + esc(p.age) + '</span></strong><ul>' +
      p.rules.map(function(r){ return '<li>' + esc(r) + '</li>'; }).join('') + '</ul></li>';
  }).join('') + '</ol><p class="tool-src">From Illinois\'s Graduated Driver Licensing law. Check the Secretary of State\'s current rules before a test.</p>';
};


/* ================================================= plan comparison by child age
   All figures are cited in health-insurance-for-kids-illinois:
   - 2026 HHS poverty guidelines, 48 states (ASPE).
   - All Kids levels, premiums and copays: Illinois HFS income and costs pages;
     147% and 318% limits from HFS and Get Covered Illinois' 2026 chart. Share
     (157%) and Premium Level 1 (209%) are implied by HFS's own dollar table.
   - Marketplace: KFF 2027 Illinois averages for a 40-year-old (lowest bronze,
     benchmark silver, lowest gold); CMS federal default age curve (Illinois
     uses it); 45 CFR 147.102 (only the three oldest children under 21 count);
     IRS Rev. Proc. 2026-26 applicable percentages for 2027; CMS 2027 maximum
     out-of-pocket ($12,000 / $24,000; silver CSR $8,000 to 200% FPL,
     $19,200 to 250%).
   - Job plans: KFF 2026 Employer Health Benefits Survey (worker family share
     $7,471, HSA-qualified $6,211; primary care copay $27); IRS Rev. Proc.
     2026-24 (2027 HSA-plan family deductible at least $3,500, out-of-pocket
     at most $17,400).
   - Visits: AAP checkup schedule; office visits with a doctor a year, NCHS
     2019 (about 8.2 under age 1) and AHRQ MEPS 2024 (2.6 under 5, 1.7 ages
     5 to 17). */
var PC_FPL = [15960, 21640, 27320, 33000, 38680, 44360, 50040, 55720], PC_FPL_ADD = 5680;
function pcFpl(n){ return n <= 8 ? PC_FPL[Math.max(1, n) - 1] : PC_FPL[7] + (n - 8) * PC_FPL_ADD; }
var PC_AK = [
  { id: 'assist', label: 'All Kids Assist', max: 147, visit: 0, prem: function(){ return 0; }, cap: 'No copays at all' },
  { id: 'share', label: 'All Kids Share', max: 157, visit: 3.9, prem: function(){ return 0; }, capFam: 100, cap: 'Copays stop at $100 a year per family' },
  { id: 'p1', label: 'All Kids Premium Level 1', max: 209, visit: 5, prem: function(n){ return n <= 0 ? 0 : n === 1 ? 15 : Math.min(40, 25 + 5 * (n - 2)); }, capFam: 100, cap: 'Copays stop at $100 a year per family' },
  { id: 'p2', label: 'All Kids Premium Level 2', max: 318, visit: 10, prem: function(n){ return Math.min(80, 40 * n); }, capKid: 500, cap: 'Copays stop at $500 a year per child' }
];
var PC_TIERS = [
  { id: 'bronze', label: 'Bronze (cheapest)', price: 479, share: 60, color: '#A8552A' },
  { id: 'silver', label: 'Silver (benchmark)', price: 707, share: 70, color: '#7C8A93' },
  { id: 'gold', label: 'Gold (cheapest)', price: 613, share: 80, color: '#B58A12' }
];
var PC_AGE40 = 1.278;
var PC_ADULT = { '21': 1, '30': 1.135, '31': 1.159, '32': 1.183, '33': 1.198, '34': 1.214, '35': 1.222, '36': 1.230, '37': 1.238, '38': 1.246, '39': 1.262,
  '40': 1.278, '41': 1.302, '42': 1.325, '43': 1.357, '44': 1.397, '45': 1.444, '46': 1.500, '47': 1.563, '48': 1.635, '49': 1.706, '50': 1.786 };
function pcKidFactor(a){ return a <= 14 ? 0.765 : ({ 15: 0.833, 16: 0.859, 17: 0.885, 18: 0.913, 19: 0.941, 20: 0.970 })[a] || 1; }
// 2027 share of income toward the benchmark silver plan, by % of FPL (IRS).
var PC_BANDS = [[0, 133, 2.15, 2.15], [133, 150, 3.23, 4.3], [150, 200, 4.3, 6.78], [200, 250, 6.78, 8.66], [250, 300, 8.66, 10.22], [300, 400.0001, 10.22, 10.22]];
function pcShare(pct){
  for (var i = 0; i < PC_BANDS.length; i++){
    var b = PC_BANDS[i];
    if (pct >= b[0] && pct < b[1]) return b[2] + (b[3] - b[2]) * (b[1] - b[0] > 1 ? (pct - b[0]) / (b[1] - b[0]) : 0);
  }
  return null;
}
function pcChecks(a){ return a < 1 ? 7 : a === 1 ? 3 : a === 2 ? 2 : a <= 21 ? 1 : 0; }
function pcVisits(a){ return a < 1 ? 8.2 : a < 5 ? 2.6 : a < 18 ? 1.7 : null; }
function pcSick(a){ var v = pcVisits(a); return v === null ? null : Math.max(0, Math.round((v - pcChecks(a)) * 10) / 10); }
function pcAgeLabel(a){ return a < 1 ? 'under 1' : a + (a === 1 ? ' year' : ' years'); }
function money(n){ return '$' + Math.round(n).toLocaleString('en-US'); }
function money2(n){ return '$' + (Math.round(n * 100) / 100).toFixed(n % 1 ? 2 : 0); }
var PC_STAGE = { newborn: [0], baby: [0], toddler: [2], preschool: [4], school: [8], teen: [15] };

T['plan-compare'] = function(el){
  var body = G.toolShell(el, 'plan-compare', 'Compare health plans for your kids', 'Compare');
  var saved = G.store('nk-plan-compare') || {};
  var st = {
    kids: (URL_STAGE && PC_STAGE[URL_STAGE]) ? PC_STAGE[URL_STAGE].slice() : (saved.kids && saved.kids.length ? saved.kids : [2, 6]),
    adults: saved.adults != null ? saved.adults : 2,
    adultAge: saved.adultAge || '40',
    size: saved.size || '',
    income: saved.income || '',
    price: saved.price || ''
  };
  function save(){ G.store('nk-plan-compare', st); }
  var ageOpts = '<option value="0">Under 1</option>';
  for (var a = 1; a <= 25; a++) ageOpts += '<option value="' + a + '">' + a + (a === 1 ? ' year' : ' years') + '</option>';
  var adultOpts = Object.keys(PC_ADULT).map(function(k){ return '<option value="' + k + '">' + (k === '21' ? '21 to 24' : k) + '</option>'; }).join('');
  body.innerHTML =
    '<div class="pc-kids"><span class="pc-label">Your children</span><div class="pc-chips" id="pc-chips"></div>' +
    '<div class="field-row" style="margin:8px 0 0"><label class="field">Add a child aged<select id="pc-add-age">' + ageOpts + '</select></label>' +
    '<button type="button" class="pc-btn" id="pc-add">Add</button></div></div>' +
    '<div class="field-row"><div class="field"><span>Adults on the plan</span>' + seg('Adults on the plan', [['0', 'None'], ['1', 'One'], ['2', 'Two']], String(st.adults)) + '</div>' +
    '<label class="field">Adult age<select id="pc-adult-age">' + adultOpts + '</select></label></div>' +
    '<div class="field-row"><label class="field">People in your household<input type="number" id="pc-size" min="1" max="15" inputmode="numeric"><span class="hint">For income limits</span></label>' +
    '<label class="field">Yearly household income<input type="number" id="pc-income" min="0" step="1000" inputmode="numeric" placeholder="optional" style="width:170px"><span class="hint">Before taxes</span></label>' +
    '<label class="field">Price of a sick visit<input type="number" id="pc-price" min="0" step="10" inputmode="numeric" placeholder="optional" style="width:150px"><span class="hint">Before a deductible is met</span></label></div>' +
    '<div id="pc-out" aria-live="polite"></div>' +
    '<p style="margin:16px 0 6px"><strong>Premiums for a year, before any copays</strong></p><div class="chart" id="pc-chart"></div>' +
    '<p style="margin:16px 0 6px"><strong>Each child, year by year</strong></p><div id="pc-kidtable"></div>' +
    '<p style="margin:16px 0 6px"><strong>Each child\'s monthly price in a benchmark silver plan, 2027, before tax credits</strong></p><div class="chart" id="pc-kidchart"></div>' +
    '<p class="tool-src">Estimates, not quotes. All Kids: Illinois HFS levels, premiums and copays. Marketplace: KFF\'s 2027 Illinois averages for a 40-year-old, scaled by the federal age curve, with tax credits from the 2027 IRS table and the 2026 poverty guidelines; DuPage prices can differ. Job plans: KFF\'s 2026 national employer survey. Sick visits: national averages of doctor visits minus the AAP\'s recommended checkups. Check real prices on Get Covered Illinois, with the state for All Kids, or in your employer\'s benefits guide.</p>';
  var chips = $('#pc-chips', body), sizeIn = $('#pc-size', body), incIn = $('#pc-income', body), priceIn = $('#pc-price', body), adultAge = $('#pc-adult-age', body);
  adultAge.value = st.adultAge; incIn.value = st.income; priceIn.value = st.price;
  $('#pc-add-age', body).value = '3';
  function kidsSorted(){ return st.kids.slice().sort(function(x, y){ return y - x; }); }
  function size(){ var n = parseInt(st.size, 10); return n > 0 ? n : Math.max(1, st.kids.length + st.adults); }
  function drawChips(){
    chips.innerHTML = st.kids.length ? st.kids.map(function(a, i){
      return '<span class="pc-chip">' + esc(pcAgeLabel(a)) + '<button type="button" data-i="' + i + '" aria-label="Remove child aged ' + esc(pcAgeLabel(a)) + '">&times;</button></span>';
    }).join('') : '<span class="pc-none">Add at least one child.</span>';
    $$('button', chips).forEach(function(b){ b.addEventListener('click', function(){ st.kids.splice(+b.dataset.i, 1); save(); update(); }); });
  }
  function update(){
    drawChips();
    sizeIn.placeholder = String(st.kids.length + st.adults);
    sizeIn.value = st.size;
    adultAge.disabled = st.adults === 0;
    render();
  }
  $('#pc-add', body).addEventListener('click', function(){
    if (st.kids.length >= 8) return;
    st.kids.push(+$('#pc-add-age', body).value); save(); update();
  });
  bindSeg(body, function(v){ st.adults = +v; save(); update(); });
  adultAge.addEventListener('change', function(){ st.adultAge = adultAge.value; save(); render(); });
  [[sizeIn, 'size'], [incIn, 'income'], [priceIn, 'price']].forEach(function(p){
    p[0].addEventListener('input', function(){ st[p[1]] = p[0].value; save(); render(); });
  });

  function calc(){
    var kids = kidsSorted(), n = size(), inc = parseFloat(st.income), price = parseFloat(st.price);
    var r = { kids: kids, n: n, inc: isNaN(inc) ? null : inc, price: isNaN(price) || price <= 0 ? null : price };
    r.pct = r.inc === null ? null : r.inc / pcFpl(n) * 100;
    r.akKids = kids.filter(function(a){ return a < 19; });
    r.ak = r.pct === null ? null : PC_AK.filter(function(l){ return r.pct <= l.max; })[0] || false;
    // marketplace household premium: adults + children (only the 3 oldest under 21 are charged)
    var under21 = 0, factors = [];
    kids.forEach(function(a){
      var f = pcKidFactor(a);
      if (a < 21){ under21++; if (under21 > 3) f = 0; }
      factors.push({ age: a, f: f });
    });
    r.kidFactors = factors;
    var adultF = st.adults * (PC_ADULT[st.adultAge] || PC_AGE40);
    r.totalF = adultF + factors.reduce(function(s, x){ return s + x.f; }, 0);
    r.tiers = PC_TIERS.map(function(t){ return { t: t, gross: t.price / PC_AGE40 * r.totalF }; });
    var bench = r.tiers[1].gross;
    r.credit = 0; r.creditNote = '';
    if (r.pct !== null){
      if (r.pct < 138 && st.adults > 0) r.creditNote = 'medicaid';
      else if (r.pct > 400) r.creditNote = 'over400';
      else if (r.pct >= 100){
        var share = pcShare(r.pct);
        r.sharePct = share;
        r.credit = Math.max(0, bench - r.inc * share / 100 / 12);
      }
    }
    r.sick = kids.map(function(a){ return { age: a, sick: pcSick(a) }; });
    r.sickKnown = r.sick.reduce(function(s, k){ return s + (k.sick || 0); }, 0);
    r.sickUnknown = r.sick.some(function(k){ return k.sick === null; });
    return r;
  }
  function row(k, v){ return '<div class="pc-row"><dt>' + k + '</dt><dd>' + v + '</dd></div>'; }
  function card(color, title, who, big, bigSub, rows, foot){
    return '<div class="pc-card" style="--pc:' + color + '"><h4>' + esc(title) + '</h4><p class="pc-who">' + who + '</p>' +
      '<div class="pc-big">' + big + '</div><div class="pc-bigsub">' + bigSub + '</div><dl>' + rows.join('') + '</dl>' + (foot ? '<p class="pc-foot">' + foot + '</p>' : '') + '</div>';
  }
  function render(){
    var out = $('#pc-out', body);
    if (!st.kids.length){ out.innerHTML = ''; $('#pc-chart', body).innerHTML = ''; $('#pc-kidtable', body).innerHTML = ''; $('#pc-kidchart', body).innerHTML = ''; return; }
    var r = calc(), cards = [], bars = [];
    var sickTxt = r.sickKnown ? 'about ' + (Math.round(r.sickKnown * 10) / 10) + ' sick visit' + (r.sickKnown === 1 ? '' : 's') + ' a year for your children' + (r.sickUnknown ? ' under 18' : '') : (r.sickUnknown ? 'no national figure for children 18 and up' : 'no sick visits expected beyond checkups, on average');
    var head = '<div class="result"><div class="result-sub">' + r.kids.length + (r.kids.length === 1 ? ' child' : ' children') + ', household of ' + r.n + '</div>';
    if (r.pct !== null) head += '<div class="result-big">' + Math.round(r.pct) + '% of the poverty level</div><div class="result-sub">' + money(r.inc) + ' a year against the 2026 guideline of ' + money(pcFpl(r.n)) + ' for ' + r.n + (r.n === 1 ? ' person' : ' people') + '.</div>';
    else head += '<div class="result-big">Add your income to see All Kids and tax credits</div>';
    head += '<div class="result-sub">Checkups this year: ' + r.kids.map(pcChecks).reduce(function(s, x){ return s + x; }, 0) + ', all with no copay in every plan below. Expected: ' + sickTxt + '.</div></div>';

    // All Kids
    if (r.akKids.length){
      var nk = r.akKids.length;
      if (r.ak){
        var l = r.ak, prem = l.prem(nk) * 12;
        var cop = r.sickKnown * l.visit;
        if (l.capFam) cop = Math.min(cop, l.capFam);
        cards.push(card('#3F6B4F', l.label, 'Children under 19' + (r.akKids.length < r.kids.length ? ' (' + nk + ' of yours)' : '') + '. Up to ' + l.max + '% FPL.',
          money(prem), 'premiums a year (' + (l.prem(nk) ? money(l.prem(nk)) + ' a month' : 'no premium') + ')',
          [row('Checkups, shots', '$0'), row('Doctor visit', money2(l.visit)), row('Sick visits, est.', cop ? 'about ' + money(cop) + ' a year' : '$0'), row('Most you pay', l.cap)],
          'Covers dental, vision and glasses.' + (st.adults ? ' Parents need their own plan' + (r.pct <= 138 ? '; at this income, Illinois Medicaid covers adults.' : '.') : '')));
        bars.push({ label: 'All Kids', sub: 'kids only', v: prem, color: '#3F6B4F' });
      } else if (r.ak === false){
        cards.push(card('#3F6B4F', 'All Kids', 'Children under 19, family income up to 318% FPL.', '&mdash;', 'your income is above the limit', [row('Your income', Math.round(r.pct) + '% FPL')], ''));
      } else {
        cards.push(card('#3F6B4F', 'All Kids', 'Children under 19, family income up to 318% FPL.', '$0 to $80', 'a month for the children, by income level',
          [row('Checkups, shots', '$0'), row('Doctor visit', '$0 to $10'), row('Most you pay', 'No copays to $500 a year per child')], 'Enter your income to see your level.'));
      }
    }
    // Marketplace
    var who = (st.adults ? st.adults + (st.adults === 1 ? ' adult' : ' adults') + ' and ' : '') + r.kids.length + (r.kids.length === 1 ? ' child' : ' children');
    var fam = r.kids.length + st.adults > 1;
    r.tiers.forEach(function(x){
      var t = x.t, net = Math.max(0, x.gross - r.credit), yr = net * 12;
      var csr = t.id === 'silver' && r.pct !== null && r.pct >= 100 && r.pct <= 250 && !r.creditNote;
      var oop = csr ? (r.pct <= 200 ? (fam ? 8000 : 4000) : (fam ? 19200 : 9600)) : (fam ? 24000 : 12000);
      var sub = money(net) + ' a month' + (r.credit > 0 ? ', after an estimated ' + money(Math.min(r.credit, x.gross)) + ' tax credit' : ' before any tax credit');
      cards.push(card(t.color, 'Marketplace ' + t.label, who + ', 2027 plans on Get Covered Illinois.', money(yr), sub,
        [row('Checkups, shots', '$0 in network'), row('Plan pays', 'about ' + t.share + '% of costs on average'),
         row('Sick visit', 'a copay or the full price until the deductible' + (r.price && r.sickKnown ? '; up to about ' + money(r.sickKnown * r.price) + ' a year' : '')),
         row('Most you pay', money(oop) + ' a year in network' + (csr ? ', with the extra savings on silver at your income' : ''))],
        t.id === 'silver' ? 'Average 2026 deductible for a standard silver plan: $5,304.' : ''));
      bars.push({ label: t.label.replace(' (cheapest)', '').replace(' (benchmark)', ''), sub: 'marketplace', v: yr, gross: x.gross * 12, color: t.color });
    });
    // Job plans
    if (st.adults > 0){
      var copJob = r.sickKnown * 27;
      cards.push(card('#2E5D8A', 'Job plan, all types', 'Family coverage through a parent\'s employer. National average, 2026.', money(7471), 'worker\'s share of the premium a year',
        [row('Checkups, shots', '$0 in network, in most plans'), row('Doctor visit', 'about $27 copay'), row('Sick visits, est.', 'about ' + money(copJob) + ' a year')], 'Your employer\'s price will differ; KFF reports one family price whatever the children\'s ages.'));
      cards.push(card('#7A4FB0', 'Job plan, HSA-qualified', 'High-deductible family plan with a health savings account. National average, 2026.', money(6211), 'worker\'s share of the premium a year',
        [row('Checkups, shots', '$0 in network, in most plans'), row('Sick visit', 'full price until the deductible' + (r.price && r.sickKnown ? '; up to about ' + money(r.sickKnown * r.price) + ' a year' : '')), row('Deductible', 'at least $3,500 for a family in 2027'), row('Most you pay', '$17,400 a year at most')], 'You can save up to $9,000 a year in the HSA, tax-free.'));
      bars.push({ label: 'Job plan', sub: 'worker share', v: 7471, color: '#2E5D8A' });
      bars.push({ label: 'Job HSA plan', sub: 'worker share', v: 6211, color: '#7A4FB0' });
    }
    var notes = [];
    if (r.creditNote === 'medicaid') notes.push('At this income, Illinois Medicaid covers adults up to 138% of the poverty level, so a marketplace plan is usually not the route; the marketplace prices are shown without a tax credit.');
    if (r.creditNote === 'over400') notes.push('Above 400% of the poverty level there\'s no tax credit for 2027, so marketplace prices are the full price.');
    if (r.sharePct) notes.push('Tax credit: for 2027 your household would be expected to pay about ' + r.sharePct.toFixed(2) + '% of income (' + money(r.inc * r.sharePct / 100 / 12) + ' a month) for the benchmark silver plan, and the credit covers the rest. Get Covered Illinois works out the real amount, and it can be lower, for example for children who qualify for All Kids.');
    if (r.akKids.length && r.ak && st.adults) notes.push('With All Kids for the children, the parents\' own coverage is extra; the marketplace and job plan cards cover the whole family.');
    out.innerHTML = head + '<div class="pc-grid">' + cards.join('') + '</div>' + notes.map(function(t){ return '<p class="small" style="margin:0 0 8px">' + esc(t) + '</p>'; }).join('');

    chartInto($('#pc-chart', body), 320, function(W){ return pcBars(W, bars); });
    // per-child table
    $('#pc-kidtable', body).innerHTML = '<div class="table-wrap"><table class="pc-kt"><thead><tr><th>Age</th><th>Checkups</th><th>Sick visits, est.</th><th>All Kids</th><th>Marketplace price vs. a 21-year-old</th><th>Notes</th></tr></thead><tbody>' +
      r.kidFactors.map(function(k){
        var notes = [];
        if (k.age < 1) notes.push('first dental visit by 12 months');
        else if (k.age <= 18) notes.push('dentist every 6 months');
        if (k.age === 18) notes.push('last year of All Kids and kids\' marketplace dental');
        if (k.age >= 19 && k.age < 21) notes.push('adult Medicaid to 138% FPL');
        if (k.age >= 21) notes.push('can stay on a parent\'s plan until 26');
        if (k.f === 0) notes.push('not charged: only the 3 oldest under 21 count');
        var sk = pcSick(k.age);
        return '<tr><th scope="row" data-label="Age">' + esc(pcAgeLabel(k.age)) + '</th><td data-label="Checkups">' + pcChecks(k.age) + '</td><td data-label="Sick visits, est.">' + (sk === null ? 'no figure' : sk) + '</td><td data-label="All Kids">' + (k.age < 19 ? 'yes' : 'no') + '</td><td data-label="Marketplace price">' + (k.f === 0 ? 'free' : k.f.toFixed(3) + '&times;') + '</td><td data-label="Notes">' + esc(notes.join('; ')) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    chartInto($('#pc-kidchart', body), 320, function(W){ return pcKidChart(W, r); });
  }
  function pcBars(W, bars){
    var x0 = W < 480 ? 104 : 140, x1 = W - 110, top = 22, rowH = 40;
    var max = Math.max.apply(null, bars.map(function(b){ return Math.max(b.v, b.gross || 0); }).concat([1000]));
    var step = max > 40000 ? 10000 : max > 16000 ? 5000 : max > 6000 ? 2000 : 1000;
    max = Math.ceil(max / step) * step;
    while ((x1 - x0) / (max / step) < 52) step *= 2;
    function X(v){ return x0 + (x1 - x0) * v / max; }
    var s = '';
    for (var v = 0; v <= max; v += step){
      s += '<line x1="' + X(v) + '" x2="' + X(v) + '" y1="' + (top - 6) + '" y2="' + (top + bars.length * rowH) + '" stroke="#E4E8DE"/>';
      s += '<text x="' + X(v) + '" y="' + (top - 10) + '" font-size="11" text-anchor="middle" fill="#5B6960">' + (v >= 1000 ? '$' + v / 1000 + 'k' : '$' + v) + '</text>';
    }
    bars.forEach(function(b, i){
      var y = top + i * rowH + 6;
      s += '<text x="' + (x0 - 10) + '" y="' + (y + 12) + '" font-size="13" text-anchor="end" fill="#223028" font-weight="600">' + esc(b.label) + '</text>';
      s += '<text x="' + (x0 - 10) + '" y="' + (y + 26) + '" font-size="10.5" text-anchor="end" fill="#5B6960">' + esc(b.sub) + '</text>';
      if (b.gross && b.gross > b.v + 1) s += '<rect x="' + x0 + '" y="' + y + '" width="' + (X(b.gross) - x0) + '" height="20" rx="6" fill="none" stroke="' + b.color + '" stroke-dasharray="4 3"/>';
      s += '<rect x="' + x0 + '" y="' + y + '" width="' + Math.max(2, X(b.v) - x0) + '" height="20" rx="6" fill="' + b.color + '"/>';
      s += '<text x="' + (Math.max(X(b.v), b.gross ? X(b.gross) : 0) + 6) + '" y="' + (y + 15) + '" font-size="12.5" font-weight="600" fill="#223028">' + money(b.v) + (b.gross && b.gross > b.v + 1 ? ' after credit' : '') + '</text>';
    });
    var hasCredit = bars.some(function(b){ return b.gross && b.gross > b.v + 1; });
    if (hasCredit) s += '<text x="' + x0 + '" y="' + (top + bars.length * rowH + 10) + '" font-size="11" fill="#5B6960">Dashed outline: the price before the tax credit.</text>';
    return svg(W, top + bars.length * rowH + (hasCredit ? 16 : 4), s, 'Estimated premiums for a year: ' + bars.map(function(b){ return b.label + ' ' + money(b.v); }).join(', '));
  }
  function pcKidChart(W, r){
    var x0 = 92, x1 = W - 64, top = 22, rowH = 32, rows = r.kidFactors;
    var per = PC_TIERS[1].price / PC_AGE40, max = Math.ceil(per * 1.0 / 100) * 100;
    function X(v){ return x0 + (x1 - x0) * v / max; }
    var s = '';
    for (var v = 0; v <= max; v += 100){
      s += '<line x1="' + X(v) + '" x2="' + X(v) + '" y1="' + (top - 6) + '" y2="' + (top + rows.length * rowH) + '" stroke="#E4E8DE"/>';
      s += '<text x="' + X(v) + '" y="' + (top - 10) + '" font-size="11" text-anchor="middle" fill="#5B6960">$' + v + '</text>';
    }
    rows.forEach(function(k, i){
      var y = top + i * rowH + 5, m = per * k.f;
      s += '<text x="' + (x0 - 10) + '" y="' + (y + 14) + '" font-size="13" text-anchor="end" fill="#223028">' + esc(pcAgeLabel(k.age)) + '</text>';
      if (k.f === 0) s += '<text x="' + x0 + '" y="' + (y + 14) + '" font-size="12.5" fill="#5B6960">$0: only the 3 oldest under 21 are charged</text>';
      else {
        s += '<rect x="' + x0 + '" y="' + y + '" width="' + (X(m) - x0) + '" height="18" rx="5" fill="' + (k.age < 15 ? '#9CC6D5' : '#2F7E98') + '"/>';
        s += '<text x="' + (X(m) + 6) + '" y="' + (y + 14) + '" font-size="12.5" font-weight="600" fill="#1D4A5A">' + money(m) + '</text>';
      }
    });
    return svg(W, top + rows.length * rowH + 4, s, 'Estimated monthly benchmark silver premium for each child before tax credits');
  }
  update();
};


/* ================================================= baby food recipe finder
   Lists the recipes on the baby-food-recipes page by age stage. Texture tips
   follow CDC Tastes and Textures and Fingers, Spoons, Forks, and Cups. */
var RF_STAGES = [
  ['s1', 'About 6 mo', 'Very smooth purees and thin cereal that drip off the spoon. Start with half a spoonful or less.'],
  ['s2', '7 to 8 mo', 'Thicker, lumpier mashes. A little coughing or gagging is normal while your baby learns new textures.'],
  ['s3', '9 to 12 mo', 'Soft finger foods, small enough to pick up and soft enough to squash between your finger and thumb.'],
  ['s4', '12 mo +', 'Family food without added salt, cut small and soft. Spoons and forks come along quickly now.']
];
var RF_MAP = { newborn: 's1', baby: 's1', toddler: 's4' };
T['recipe-finder'] = function(el){
  var body = G.toolShell(el, 'recipe-finder', 'Recipes for your baby\'s age', 'Finder');
  var cur = RF_MAP[URL_STAGE] || 's1';
  var recipes = $$('.recipe[data-stage]');
  body.innerHTML = seg('Age', RF_STAGES.map(function(r){ return [r[0], r[1]]; }), cur) +
    '<div class="rf-out" aria-live="polite"></div>';
  var out = $('.rf-out', body);
  function update(){
    var st = RF_STAGES.filter(function(r){ return r[0] === cur; })[0];
    var list = recipes.filter(function(r){ return r.dataset.stage === cur; });
    out.innerHTML = '<p class="rf-tip"><strong>Texture:</strong> ' + esc(st[2]) + '</p><ul class="rf-list">' +
      list.map(function(r){
        var h = $('h3', r), al = r.dataset.allergens;
        return '<li><a href="#' + esc(r.id) + '">' + esc(h ? h.textContent : r.id) + '</a><span>' + esc(r.dataset.blurb || '') + '</span>' +
          (al ? '<em>Contains ' + esc(al.toLowerCase()) + '</em>' : '') + '</li>';
      }).join('') + '</ul>';
  }
  bindSeg(body, function(v){ cur = v; update(); });
  update();
};

})();

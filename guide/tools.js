/* Interactive tools for the parenting guide. Each tool registers itself on
   NaperGuide.TOOLS[id] and is drawn into any <div data-tool="id"> in an
   article. Every number here comes from a source cited in the article that
   hosts the tool (named next to each data block); update both together. */
(function(){
'use strict';
var G = window.NaperGuide;
if (!G) return;
var T = G.TOOLS, esc = G.esc, $ = G.$, $$ = G.$$, showPicked = G.showPicked;
var SVGNS = 'http://www.w3.org/2000/svg';
var DAY = 86400000;
var URL_STAGE = '';
try { URL_STAGE = new URLSearchParams(location.search).get('stage') || ''; } catch (e) {}

// The child's initial and a few words, in the tool's head.
function kidTag(el, k, text){
  var tag = $('.tool-tag', el);
  tag.classList.add('for-kid');
  tag.innerHTML = '<span class="kid-dot" aria-hidden="true">' + esc(k.name.charAt(0).toUpperCase()) + '</span>' + esc(text);
  return tag;
}
// What a tool opens on. The ?stage= in the link that led here comes first (byStage maps
// a stage to the tool's own value); or else the child saved on My kids, by their age in
// months (byMonths), who is then named in the tool's head until something is changed.
// Undefined when the tool has nothing for that age.
function startAt(el, byStage, byMonths){
  if (URL_STAGE) return byStage[URL_STAGE];
  var k = NK && NK.current(), m = k ? qsMonths(k.birth) : null;
  if (m === null || m < 0 || m >= 228) return undefined;
  var at = byMonths ? byMonths(m) : byStage[qsStageFor(m).id];
  if (at === undefined) return at;
  var was = $('.tool-tag', el).textContent, tag = kidTag(el, k, 'Set for ' + k.name);
  function back(e){
    if (!e.target.closest('.tool-body') || !e.target.closest('input, select, button')) return;
    tag.classList.remove('for-kid'); tag.classList.add('was-kid'); tag.textContent = was;
    el.removeEventListener('change', back); el.removeEventListener('click', back);
  }
  el.addEventListener('change', back); el.addEventListener('click', back);
  return at;
}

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
function textW(str, size){ return String(str).length * size * 0.55 + 4; }   // rough width of the body font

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
    s += '<line x1="' + X(v) + '" x2="' + X(v) + '" y1="' + (top - 6) + '" y2="' + gridBottom + '" stroke="#DFE2EF"/>';
    s += '<text x="' + X(v) + '" y="' + (top - 12) + '" font-size="11" text-anchor="' + (v === min && stacked ? 'start' : v >= max && stacked ? 'end' : 'middle') + '" fill="#5C6580">' + v + ' ' + o.unit + '</text>';
  }
  rows.forEach(function(r, i){
    var y = top + i * rowH, barY, ink = r.dim ? '#868EAA' : '#1E2A4A', weight = r.on ? ' font-weight="700"' : ' font-weight="600"';
    if (stacked){
      s += '<text x="' + x0 + '" y="' + (y + 16) + '" font-size="13.5" fill="' + ink + '"' + weight + '>' + esc(r.label) + '</text>';
      if (r.sub) s += '<text x="' + x0 + '" y="' + (y + 34) + '" font-size="12.5" fill="#5C6580">' + esc(r.sub) + '</text>';
      barY = y + (r.sub ? 42 : 24);
    } else {
      s += '<text x="' + (x0 - 14) + '" y="' + (y + 25) + '" font-size="13.5" text-anchor="end" fill="' + ink + '"' + (r.on ? ' font-weight="700"' : '') + '>' + esc(r.label) + '</text>';
      barY = y + 8;
    }
    if (r.lo == null){
      s += '<text x="' + X(min) + '" y="' + (barY + 16) + '" font-size="12.5" fill="#5C6580">' + esc(r.text || 'no range given') + '</text>';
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
      if (wk % 4 === 0) s += '<text x="' + X(wk) + '" y="106" font-size="11" text-anchor="middle" fill="#5C6580">' + wk + 'w</text>';
    }
    LANDMARKS.forEach(function(l, i){
      var y = i % 2 ? 128 : 142;
      s += '<line x1="' + X(l.w) + '" x2="' + X(l.w) + '" y1="110" y2="' + (y - 10) + '" stroke="#c9b5bf"/>';
      var lx = Math.min(Math.max(X(l.w), textW(l.short, 11) / 2 + 2), W - textW(l.short, 11) / 2 - 2);
      s += '<text x="' + lx + '" y="' + y + '" font-size="11" text-anchor="middle" fill="#5C6580">' + esc(l.short) + '</text>';
    });
    if (ga != null && ga >= 0 && ga <= 42 * 7){
      var xx = X(ga / 7);
      s += '<line x1="' + xx + '" x2="' + xx + '" y1="22" y2="80" stroke="#1E2A4A" stroke-width="2"/>';
      s += '<circle cx="' + xx + '" cy="22" r="5" fill="#1E2A4A"/>';
      s += '<text x="' + Math.min(Math.max(xx, 60), W - 60) + '" y="13" font-size="12.5" text-anchor="middle" fill="#1E2A4A" font-weight="600">You are here</text>';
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
  sel.value = startAt(el, SL_MAP, function(m){
    var r = SLEEP.filter(function(x){ return m >= x.from && m < x.to; })[0];
    return m < 4 ? '2' : r && r.id;
  }) || sel.value;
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
  rear: '<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M8 70h104" stroke="#959DB8" stroke-width="2"/><path d="M96 12 l12 6-12 6" fill="none" stroke="#959DB8" stroke-width="2"/><text x="60" y="10" font-size="8" text-anchor="middle" fill="#5C6580">front of car &#8594;</text><path d="M34 66 Q22 40 34 22 L44 18 Q54 40 66 56 L86 58 Q90 66 82 68 Z" fill="#cfd8ea" stroke="#2E5D8A" stroke-width="2"/><circle cx="44" cy="30" r="7" fill="#F2C9A5"/><path d="M48 36 Q56 48 72 54" stroke="#E08A3C" stroke-width="7" stroke-linecap="round" fill="none"/></svg>',
  forward: '<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M8 70h104" stroke="#959DB8" stroke-width="2"/><path d="M96 12 l12 6-12 6" fill="none" stroke="#959DB8" stroke-width="2"/><text x="60" y="10" font-size="8" text-anchor="middle" fill="#5C6580">front of car &#8594;</text><path d="M40 68 L36 18 Q36 12 44 12 L50 12 Q54 40 56 52 L84 52 Q88 66 80 68 Z" fill="#cfd8ea" stroke="#2E5D8A" stroke-width="2"/><circle cx="52" cy="22" r="7" fill="#F2C9A5"/><path d="M52 30 L54 48 L76 50" stroke="#E08A3C" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M47 31 L58 44" stroke="#2E5D8A" stroke-width="2"/></svg>',
  booster: '<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M8 70h104" stroke="#959DB8" stroke-width="2"/><path d="M96 12 l12 6-12 6" fill="none" stroke="#959DB8" stroke-width="2"/><text x="60" y="10" font-size="8" text-anchor="middle" fill="#5C6580">front of car &#8594;</text><path d="M28 68 L26 14 L38 14 L40 54 L90 54 L92 68 Z" fill="#E3E6F1" stroke="#959DB8" stroke-width="1.5"/><path d="M38 56 L86 56 L86 64 L40 64 Z" fill="#cfd8ea" stroke="#2E5D8A" stroke-width="2"/><circle cx="46" cy="20" r="7" fill="#F2C9A5"/><path d="M46 28 L48 50 L80 52" stroke="#E08A3C" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M40 30 L56 50" stroke="#3F6B4F" stroke-width="2.5"/></svg>',
  belt: '<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M8 70h104" stroke="#959DB8" stroke-width="2"/><path d="M96 12 l12 6-12 6" fill="none" stroke="#959DB8" stroke-width="2"/><text x="60" y="10" font-size="8" text-anchor="middle" fill="#5C6580">front of car &#8594;</text><path d="M28 68 L26 12 L38 12 L40 54 L92 54 L94 68 Z" fill="#E3E6F1" stroke="#959DB8" stroke-width="1.5"/><circle cx="46" cy="18" r="7.5" fill="#F2C9A5"/><path d="M46 27 L48 50 L84 52" stroke="#E08A3C" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M40 28 L56 50 M42 50 L64 50" stroke="#3F6B4F" stroke-width="2.5"/></svg>'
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
  var seatAge = startAt(el, CS_MAP, function(m){ return [Math.floor(m / 12), m % 12]; });
  if (seatAge){ ins[0].value = seatAge[0]; ins[1].value = seatAge[1]; }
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
      showPicked(b.parentNode, true);
      draw();
    });
  });
  draw();
  showPicked($('.age-scroller', body));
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
/* How to help with each milestone: one everyday idea per item, in the same
   order as MILESTONES. Our own words, adapted from the "What you can do" and
   "More parenting tips and activities" lists on each CDC age page
   (cdc.gov/act-early/milestones, pages reviewed May 16, 2026). */
var MS_CDC_PAGE = { '2m': '2-months', '4m': '4-months', '6m': '6-months', '9m': '9-months', '12m': '1-year',
  '15m': '15-months', '18m': '18-months', '24m': '2-years', '30m': '30-months', '36m': '3-years', '48m': '4-years', '60m': '5-years' };
var MS_HELP = {
"2m": {
"social": [
"When your baby is upset, hold, rock or talk softly to them. You can't spoil a baby this young by picking them up.",
"Talk face to face during feeds, changes and baths, so your face is the most interesting thing around.",
"Spend unhurried time cuddling, and greet your baby with a smile and a warm voice when you come back.",
"Smile and talk to your baby often, and act excited when they smile back. Putting your phone away helps you notice."
],
"language": [
"When your baby coos or gurgles, answer and then pause so they can \"reply\". That back-and-forth is their first conversation.",
"Shake a rattle off to one side of your baby's head and watch whether they look for the sound."
],
"cognitive": [
"Talk as you move around the room so your baby follows your face and voice.",
"During awake tummy time, put a bright toy or picture at eye level in front of them."
],
"movement": [
"Give tummy time every day while your baby is awake and you're watching. If they get sleepy, put them on their back in a safe sleep space.",
"Sing or talk while you gently move your baby's arms and legs, and give them time to kick freely on a play mat.",
"Let your baby find and suck on their hands and fingers. It's also one of the first ways they learn to calm themselves."
]
},
"4m": {
"social": [
"Answer your baby's smiles and sounds right away, so they learn that they can get your attention.",
"Play games like peek-a-boo and watch for smiles and chuckles that say they're enjoying it.",
"Notice what your baby likes and dislikes, keep doing what they enjoy, and be cheerful while you hold and talk with them."
],
"language": [
"Talk, read and sing to your baby every day, long before they understand the words.",
"Copy your baby's sounds and see how long you can keep \"talking\" back and forth.",
"Call your baby by name, and talk from different sides of them so they turn to find you."
],
"cognitive": [
"Learn your baby's hunger signs, like hands to mouth or turning toward the breast or bottle. Feed only breast milk or formula for now.",
"Give your baby floor time on a play mat every day, so they have room to discover their hands."
],
"movement": [
"Hold your baby securely under the arms with their feet on your lap and let them bounce gently.",
"Offer light toys that are easy to hold, like a rattle or a cloth book with bright pictures.",
"Put toys on a blanket on the floor so your baby can safely reach and kick at them.",
"Let your baby mouth safe toys to explore them. Keep anything sharp, hot or small enough to choke on away.",
"Play on the floor together every day, and limit time in swings, strollers and bouncy seats so they can practice moving."
]
},
"6m": {
"social": [
"When your baby looks at someone or something, point to it and name it: \"There's Grandma!\"",
"Put a baby-safe mirror where your baby can see themselves, and talk about what they see.",
"Learn your baby's moods. When they're happy, keep going; when they're upset, take a break and comfort them."
],
"language": [
"Play back and forth: when your baby makes a sound, copy it and wait for their answer.",
"Whisper, clap or make funny noises, and see which sounds your baby likes and tries back.",
"\"Read\" every day by looking at colorful pictures and talking about them, and answer when your baby babbles back."
],
"cognitive": [
"Give your baby safe toys to mouth and explore, and check that nothing is small enough to choke on.",
"When your baby drops a toy, hand it back. The game teaches cause and effect and invites them to reach again.",
"Watch for full signs, like closing the mouth or turning away, and stop when they've had enough. Ask the doctor when to start solids."
],
"movement": [
"Put toys just out of reach, on the tummy or the back, so your baby rolls over to get them.",
"Play on the floor or a play mat every day so your baby can move, push up and explore.",
"Hold your baby up while they sit, and give them toys to look at as they learn to balance."
]
},
"9m": {
"social": [
"Notice how your baby reacts to new people and places, and stay close so they feel safe.",
"Use words, your face and your voice to name what you think your baby feels: \"You're sad.\"",
"Use your baby's name often, and celebrate when they turn to you.",
"Say a quick, cheerful goodbye instead of sneaking away, and tell them when you're back.",
"Cover your head with a cloth and see if your baby pulls it off."
],
"language": [
"Repeat your baby's sounds and turn them into simple words: \"bababa\" can become \"book\".",
"Teach simple gestures like waving bye-bye or shaking your head no, or a few baby signs."
],
"cognitive": [
"While your baby watches, hide a toy under a blanket and help them find it.",
"Dump blocks out of a container and put them back together, or pass a toy back and forth: my turn, your turn."
],
"movement": [
"Baby-proof your home so there are safe places to explore, and stay close as your baby moves around.",
"Make a game of dropping things: hand the toy back so they can try again.",
"Let your baby feed themselves soft finger foods, and learn which foods are choking risks.",
"Put toys on the floor a little out of reach so your baby scoots, crawls or rolls to get them, and cheer when they do."
]
},
"12m": {
"social": [
"Sing during everyday routines and play clapping games together. Praise and hug them when they join in."
],
"language": [
"Talk about what you're doing (\"We're washing your hands\") and wave bye-bye whenever someone leaves.",
"Build on early words: answer \"ta\" with \"Yes, a truck!\" and cheer every try at talking.",
"Save \"no\" for danger. Otherwise, calmly move your baby to something they can play with, using short, firm words."
],
"cognitive": [
"Play with blocks, pots and pans and other toys that keep little hands busy.",
"Keep playing hide-the-toy, and read books with flaps to lift."
],
"movement": [
"Put your baby near sturdy furniture they can safely pull up on.",
"Let your baby push empty boxes or push toys, or hold your hands, to practice walking. Skip baby walkers.",
"Offer sips of water from an open cup at meals. Stick to water, breast milk or plain milk, with little or no juice.",
"Let your baby pick up soft, safe pieces of food and feed themselves, and learn which foods are choking hazards."
]
},
"15m": {
"social": [
"Sing songs with hand motions, like \"Wheels on the Bus\", and see if your child copies the actions.",
"When your child shows you something, name it and talk about it together.",
"Sing children's songs and family favorites, and dance and clap together.",
"Use a stuffed animal to \"talk\" to your child, and see if they talk or cuddle back.",
"Praise and hug your child for what you want them to do, and show them how, like petting a dog gently."
],
"language": [
"Repeat your child's words and add to them: \"ba\" becomes \"Ball, yes, that's a ball.\"",
"Make a picture book of family, friends and pets, and name each one together.",
"Give your child small jobs, like bringing their shoes, and point as you ask.",
"When your child points, name the thing, wait a few seconds for a sound, then praise any try: \"Yes! Cup.\""
],
"cognitive": [
"Show how something is used, like putting a hat on your head, then hand it over and see if they copy you.",
"Stack blocks together and let your child knock them down."
],
"movement": [
"Give your child safe room to practice: move sharp or breakable things away and lock up medicines and cleaners.",
"Let your child feed themselves and practice with a spoon and an open cup. Mealtimes will be messy."
]
},
"18m": {
"social": [
"Stay nearby while your child explores, so they can check in with you and head off again.",
"When your child points something out, talk about it, and ask simple questions like \"What is that?\"",
"Keep steady routines for meals, sleep and washing up, so your child knows what comes next.",
"Read together and describe the pictures in simple words.",
"Offer simple choices, like \"red shirt or blue shirt?\", and let them help with sleeves and shoes."
],
"language": [
"Add to your child's words: \"Yes, that's a dog. Dogs say woof woof.\" Get down to their eye level when you talk.",
"Ask for help with small jobs, like \"Put your socks in the basket\", and praise them when they do it."
],
"cognitive": [
"Let your child help with simple chores, like putting toys in a basket, and thank them for helping.",
"Roll a ball back and forth, push toy cars and put blocks in and out of containers together."
],
"movement": [
"Give your child toys they can safely push or pull.",
"Give your child chunky crayons and paper, and scribble together.",
"Let your child drink from a cup without a lid, even when it spills.",
"Sit with your child at meals and snacks and let them feed themselves.",
"Let your child practice with a spoon. The mess is part of learning.",
"Play outside where it's safe to climb and run."
]
},
"24m": {
"social": [
"Point out how others feel and suggest something kind, like bringing a teddy to a sad friend.",
"Visit parks, take walks or ride a bus together, and talk about what you see."
],
"language": [
"Read together and ask \"Where's the bear?\" Let your child point, then praise them.",
"Say back what your child says, clearly and a little longer: \"or nana\" becomes \"You want more banana.\"",
"Sing a body-parts song, then pause to see if your child fills in a word or touches the part.",
"Use gestures yourself, like blowing kisses, nodding yes and shaking your head no."
],
"cognitive": [
"Do simple shape, color or animal puzzles together, naming each piece as it goes in.",
"Offer cause-and-effect toys, where pushing a button makes something happen.",
"Let your child play with sand, cups, spoons and a funnel in the tub or sandbox, or dress up in grown-up hats and shoes."
],
"movement": [
"Give your child balls to kick, roll and throw.",
"Play \"ready, set, go\" outside, pausing before you push the swing or start the race.",
"Practice on steps at home or the park while you hold their hand.",
"Praise what you want to see: \"You're using your spoon so well!\" You choose the healthy foods; let them decide how much."
]
},
"30m": {
"social": [
"Arrange time with other children at parks or the library, and ask about local play groups.",
"Make time for free play, where your child follows their own ideas, and cheer when they show you something new.",
"Sing a clean-up song, and keep the day's routines the same, with a calm bedtime."
],
"language": [
"Read together often, visit the library, and name colors, body parts and pictures in books.",
"Add action words to what they say: \"Doggie\" becomes \"The doggie is running!\"",
"Ask simple who, what and where questions about books and stories.",
"Teach sharing and turn-taking by showing how: \"My turn, your turn.\""
],
"cognitive": [
"Encourage pretend play, like cooking with safe kitchen items, or turning a big box into a car or a house.",
"Let your child try things in new ways during play before you step in to help.",
"Play follow the leader: walk, turn, walk backward and tiptoe, then let your child lead.",
"Name colors as you play and read (\"Can you find the red crayon?\"), along with word pairs like big and small."
],
"movement": [
"Give your child safe containers with lids and play kitchen tools, so their hands practice twisting.",
"Let your child pick between two or three outfits, and practice taking off loose pants or a jacket.",
"Play outside, climbing, running and jumping in safe park areas.",
"Show your child how to turn pages one at a time as you read."
]
},
"36m": {
"social": [
"Name your child's feelings and teach calming steps, like deep breaths or hugging a favorite toy. Read or pretend-play about child care before they start.",
"Make time to play with other children, so your child learns friendship and getting along."
],
"language": [
"Say back what your child says as a longer, grown-up sentence: \"need nana\" becomes \"I want a banana.\"",
"Answer their questions, and read together, asking about the pictures and what might happen next.",
"As you read, ask what's happening in the pictures, then ask for more detail.",
"Practice saying their name and age together.",
"Teach simple songs and rhymes, like \"Itsy Bitsy Spider\" and \"Twinkle, Twinkle, Little Star\"."
],
"cognitive": [
"Keep a box with paper and crayons, and draw lines and shapes together.",
"Set a few simple, clear rules, show what to do instead, and praise your child when they follow one."
],
"movement": [
"Squish, pinch and roll playdough together to build hand and finger strength.",
"Give two- or three-step instructions, like \"Get your shoes and coat\", and let them try dressing themselves.",
"Let your child help cook, washing vegetables or stirring, and eat together."
]
},
"48m": {
"social": [
"Provide dress-up clothes, pots and pans or blocks, and join in the pretend play.",
"Arrange play with other children at parks or the library, and look into play groups and preschools.",
"Name other children's feelings and suggest kind responses, like bringing a sad friend a teddy.",
"Explain briefly why something isn't allowed, then offer two safe choices.",
"Give simple chores, like bringing in the mail, feeding a pet or wiping the table.",
"Before you go somewhere new, read a story or pretend-play about it, and praise the behavior you want to see."
],
"language": [
"Talk in complete sentences with grown-up words.",
"Play favorite songs and take turns copying each other's dance moves.",
"Use words like first, next and finally, and ask what comes next during play, stories or chores.",
"Answer \"why\" questions, or find the answer together in a book or by asking another adult."
],
"cognitive": [
"Ask about the colors, shapes and sizes of things you see during the day.",
"Read together and ask what's happening and what might come next.",
"Keep crayons and paper within reach, and draw together."
],
"movement": [
"Make active play part of every day: let them choose dancing, outdoor games or a walk.",
"Eat meals together, and let your child serve themselves or pour water while you watch.",
"Let your child dress themselves and practice buttons, even when it takes longer.",
"Playdough, crayons and simple games like tic-tac-toe all build hand control."
]
},
"60m": {
"social": [
"Play simple board games, card games or Simon Says to practice rules and taking turns.",
"Encourage dress-up and pretend play, and enjoy the show.",
"Let your child do tasks themselves, like making the bed or pouring water, even if it isn't perfect."
],
"language": [
"Ask what they're playing, then follow up with \"Why?\" and \"How?\"",
"Read aloud and ask about what's happening and what might happen next.",
"Let your child \"read\" picture books to you by telling the story from the pictures.",
"Play rhyming games: \"What rhymes with cat?\""
],
"cognitive": [
"Count everyday things together, like stairs, fingers or toys.",
"Play card and matching games, and name the numbers as you go.",
"Sing a days-of-the-week song and use words like today, tomorrow and yesterday.",
"Play attention games like I Spy or Hot and Cold, and keep screens to an hour a day or less.",
"Keep crayons, paper, paint, child-safe scissors and glue out for projects.",
"Take trips to the library, and pick books about what your child loves."
],
"movement": [
"Let your child button their own shirt, and don't fix what they can do themselves.",
"At the playground, practice pumping on the swings and the monkey bars."
]
}
};
function msHelp(id, dom, i){ var h = MS_HELP[id] && MS_HELP[id][dom]; return (h && h[i]) || ''; }
// The "How to help" fold under one milestone.
function msHelpHtml(id, dom, i){
  var tip = msHelp(id, dom, i);
  return tip ? '<details class="ms-help"><summary>How to help</summary>' + msAnim(id, dom, i) + '<p>' + esc(tip) + '</p></details>' : '';
}
/* Small looping drawings for the How to help tips. They live in ms-anim.js,
   which loads the first time someone opens a How to help: the page names it in
   a <script type="text/x-lazy"> tag that the browser doesn't run, so pages that
   never open one don't download it. Until it arrives each tip holds an empty
   slot, and the slots are filled once it loads. */
function msAnimSvg(id, dom, i){ var A = window.NaperMsAnim; return A ? A.svg(id, dom, i) : null; }
function msAnim(id, dom, i){
  var s = msAnimSvg(id, dom, i);
  return s != null ? s : '<span class="ms-anim-slot" data-a="' + esc(id + ' ' + dom + ' ' + i) + '"></span>';
}
function msAnimFill(){
  document.querySelectorAll('.ms-anim-slot').forEach(function(el){
    var a = el.getAttribute('data-a').split(' '), s = msAnimSvg(a[0], a[1], +a[2]);
    if (s != null) el.outerHTML = s;
  });
}
(function(){
  var asked = false;
  function load(){
    var tag = document.getElementById('ms-anim-js');
    if (window.NaperMsAnim) { msAnimFill(); return; }
    if (asked || !tag) return;
    asked = true;
    var js = document.createElement('script');
    js.src = tag.getAttribute('src');
    js.onload = msAnimFill;
    js.onerror = function(){ asked = false; js.remove(); };
    document.head.appendChild(js);
  }
  // The newborn day simulator (newborn-day.js) asks for the drawings itself.
  window.NaperMsAnimLoad = load;
  // toggle doesn't bubble, so listen while it travels down.
  document.addEventListener('toggle', function(e){
    var d = e.target;
    if (d.open && d.classList && d.classList.contains('ms-help')) load();
  }, true);
  // Drawings placed in an article (figure.art-anim) load when one comes near the screen.
  var slots = document.querySelectorAll('.art-anim .ms-anim-slot');
  if (!slots.length) return;
  if (!('IntersectionObserver' in window)) { load(); return; }
  var io = new IntersectionObserver(function(es){
    if (es.some(function(x){ return x.isIntersecting; })) { io.disconnect(); load(); }
  }, { rootMargin: '300px 0px' });
  slots.forEach(function(el){ io.observe(el); });
})();
// A link to the CDC's own page of ideas for one age.
function msCdcLink(id, label){
  return MS_CDC_PAGE[id] ? '<p class="ms-cdc"><a href="https://www.cdc.gov/act-early/milestones/' + MS_CDC_PAGE[id] + '.html" target="_blank" rel="noopener">More ways to help at ' + esc(label) + ', from the CDC</a></p>' : '';
}
T['milestones'] = function(el){
  var body = G.toolShell(el, 'milestones', 'Milestone checklist', 'Checklist');
  var saved = G.store('naperguide_ms') || {};
  var MS_MAP = { newborn: '2m', baby: '6m', toddler: '18m', preschool: '48m' };
  // With a child saved on My kids, the ticks are that child's and are the same ones as in
  // the game there. With none, they stay in naperguide_ms.
  var k = NK && NK.current(), checks = saved.checks || {};
  function kidAge(){   // the last checklist age the child has reached
    var mo = k ? qsMonths(k.birth) : null, id = '';
    if (mo !== null && mo >= 0 && mo < 72) MILESTONES.forEach(function(m){ if (parseInt(m.id, 10) <= Math.max(mo, 2)) id = m.id; });
    return id;
  }
  function ticked(key){ return k ? !!k.done['ms:' + key] : !!checks[key]; }
  var cur = MS_MAP[URL_STAGE] || kidAge() || saved.age || MILESTONES[0].id;
  body.innerHTML = '<p style="margin:0 0 8px">Pick an age, then tick what your child does. If your child was born early, ask your pediatrician which age to use.</p>' +
    '<div class="age-scroller" role="group" aria-label="Age">' + MILESTONES.map(function(m){
      return '<button type="button" data-age="' + m.id + '" aria-pressed="' + (m.id === cur) + '">' + m.label + '</button>';
    }).join('') + '</div><div id="ms-old"></div><div id="ms-list"></div><div id="ms-sum" aria-live="polite"></div>' +
    '<p class="tool-src">Milestones paraphrased from the CDC\'s checklists, which list what at least 3 in 4 children do by each age. The How to help ideas are our own words, adapted from the CDC\'s tips for each age. Ticks are saved only in this browser, and with a child added on My kids they count there too. This is not a screening test: your pediatrician does formal screening at checkups.</p>';
  function draw(){
    var m = MILESTONES.filter(function(x){ return x.id === cur; })[0];
    var html = '';
    k = NK && NK.current();   // ticks since the last draw
    MS_DOMAINS.forEach(function(d){
      if (!m[d.id] || !m[d.id].length) return;
      html += '<div class="ms-domain"><h4><i style="background:' + d.color + '"></i>' + d.label + '</h4><ul class="ms-list">' +
        m[d.id].map(function(text, i){
          var key = m.id + ':' + d.id + ':' + i;
          return '<li><label><input type="checkbox" data-' + (k ? 'kk="ms:' : 'k="') + key + '"' + (ticked(key) ? ' checked' : '') + '><span>' + esc(text) + '</span></label>' + msHelpHtml(m.id, d.id, i) + '</li>';
        }).join('') + '</ul></div>';
    });
    html += msCdcLink(m.id, m.label);
    $('#ms-list', body).innerHTML = html;
    $('#ms-list', body).classList.toggle('star-ticks', !!k);
    if (k) qsBindChecks($('#ms-list', body), 'milestones', sum);
    else $$('#ms-list input', body).forEach(function(i){ i.addEventListener('change', function(){ checks[i.dataset.k] = i.checked; save(); sum(); }); });
    sum();
  }
  // Ticked here before the child was added: offer to move them over.
  function drawOld(){
    var old = k ? Object.keys(checks).filter(function(x){ return checks[x]; }) : [], box = $('#ms-old', body);
    box.innerHTML = !old.length ? '' : '<p class="note-box note-kid">You ticked ' + old.length + (old.length === 1 ? ' milestone' : ' milestones') + ' here before adding ' + esc(k.name) +
      '. <button type="button" class="link-btn">Add ' + (old.length === 1 ? 'it' : 'them') + ' to ' + esc(k.name) + '\u2019s</button></p>';
    if (old.length) $('button', box).addEventListener('click', function(){
      var st = NK.load(), to = NK.current(st), d = isoDate(today());
      old.forEach(function(x){ if (!to.done['ms:' + x]) to.done['ms:' + x] = d; });
      checks = {}; save(); NK.save(st, 'milestones'); show();
    });
  }
  function show(){
    k = NK && NK.current();
    if (k) kidTag(el, k, 'For ' + k.name);
    else { var tag = $('.tool-tag', el); tag.classList.remove('for-kid'); tag.textContent = 'Checklist'; }
    drawOld(); draw();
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
      showPicked(b.parentNode, true);
      draw();
    });
  });
  show();
  showPicked($('.age-scroller', body));
  if (NK) NK.on(function(source){ if (source !== 'milestones') show(); });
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
    s += '<text x="' + ((X(b.from) + X(b.to)) / 2) + '" y="' + (y + 19) + '" font-size="12" text-anchor="middle" fill="' + (b.ink || '#1E2A4A') + '" font-weight="600">' + esc(b.label) + '</text>';
  });
  (opts.ticks || []).forEach(function(t){
    s += '<line x1="' + X(t.v) + '" x2="' + X(t.v) + '" y1="' + (y + 30) + '" y2="' + (y + 36) + '" stroke="#868EAA"/>';
    s += '<line x1="' + X(t.v) + '" x2="' + X(t.v) + '" y1="' + (y + 54) + '" y2="@GRID_END@" stroke="#E3E6F1"/>';
    s += '<text x="' + X(t.v) + '" y="' + (y + 48) + '" font-size="11" text-anchor="middle" fill="#5C6580">' + esc(t.label) + '</text>';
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
    s += '<text x="' + tx + '" y="' + (yy + 13) + '" font-size="11.5" text-anchor="' + anchor + '" fill="#1E2A4A">' + esc(it.label) + '</text>';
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
  var cur = startAt(el, VC_STAGE, function(m){
    var y = Math.floor(m / 12);
    return y < 1 ? 'u1' : y < 2 ? 'a1' : y < 3 ? 'a2' : y < 5 ? 'a34' : y < 12 ? 'a511' : y < 18 ? 'a1217' : 'a1821';
  }) || 'u1';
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
      s += '<line x1="' + X(v) + '" x2="' + X(v) + '" y1="' + (top - 6) + '" y2="' + (top + VC_AGES.length * rowH) + '" stroke="#DFE2EF"/>';
      s += '<text x="' + X(v) + '" y="' + (top - 10) + '" font-size="11" text-anchor="middle" fill="#5C6580">' + v + '</text>';
    }
    VC_AGES.forEach(function(a, i){
      var y = top + i * rowH + 6, hi = a.id === on.id;
      s += '<text x="' + (x0 - 10) + '" y="' + (y + 15) + '" font-size="13" text-anchor="end" fill="' + (hi ? '#1E2A4A' : '#5C6580') + '"' + (hi ? ' font-weight="700"' : '') + '>' + esc(a.label) + '</text>';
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
      s += '<line x1="' + X(v) + '" x2="' + X(v) + '" y1="' + (top - 6) + '" y2="' + (top + VC_GROUPS.length * grpH) + '" stroke="#DFE2EF"/>';
      s += '<text x="' + X(v) + '" y="' + (top - 10) + '" font-size="11" text-anchor="middle" fill="#5C6580">' + v + '%</text>';
    }
    VC_GROUPS.forEach(function(g, i){
      var y = top + i * grpH + 6, hi = g.id === on.grp;
      s += '<text x="' + (x0 - 10) + '" y="' + (y + 22) + '" font-size="13" text-anchor="end" fill="' + (hi ? '#1E2A4A' : '#5C6580') + '"' + (hi ? ' font-weight="700"' : '') + '>' + esc(g.label) + '</text>';
      s += '<rect x="' + x0 + '" y="' + y + '" width="' + (X(g.well) - x0) + '" height="20" rx="6" fill="' + (hi ? '#2F7E98' : '#7FB3C6') + '"/>';
      s += '<text x="' + (X(g.well) + 6) + '" y="' + (y + 15) + '" font-size="12.5" font-weight="600" fill="#1D4A5A">' + g.well + '%</text>';
      s += '<rect x="' + x0 + '" y="' + (y + 24) + '" width="' + (X(g.any) - x0) + '" height="14" rx="5" fill="#B9D7E2"/>';
      s += '<text x="' + (X(g.any) + 6) + '" y="' + (y + 35) + '" font-size="11.5" fill="#3F6672">' + g.any + '%</text>';
    });
    s += '<text x="' + x0 + '" y="' + (top + VC_GROUPS.length * grpH + 8) + '" font-size="11" fill="#5C6580">Axis starts at 80%.</text>';
    return svg(W, top + VC_GROUPS.length * grpH + 14, s, 'Share of children with a well-child checkup in the past year in 2025: 97.8% ages 0 to 4, 91.6% ages 5 to 11, 91.4% ages 12 to 17');
  }
  function avgChart(W, on){
    var x0 = 132, x1 = W - 40, top = 24, grpH = 66, max = 10;
    function X(v){ return x0 + (x1 - x0) * v / max; }
    var s = '', hiId = VC_AVGMAP[on.id];
    for (var v = 0; v <= max; v += 2){
      s += '<line x1="' + X(v) + '" x2="' + X(v) + '" y1="' + (top - 6) + '" y2="' + (top + VC_AVG.length * grpH) + '" stroke="#DFE2EF"/>';
      s += '<text x="' + X(v) + '" y="' + (top - 10) + '" font-size="11" text-anchor="middle" fill="#5C6580">' + v + '</text>';
    }
    VC_AVG.forEach(function(r, i){
      var y = top + i * grpH + 6, hi = r.id === hiId;
      s += '<text x="' + (x0 - 10) + '" y="' + (y + 15) + '" font-size="13" text-anchor="end" fill="' + (hi ? '#1E2A4A' : '#5C6580') + '"' + (hi ? ' font-weight="700"' : '') + '>' + esc(r.label) + '</text>';
      s += '<text x="' + (x0 - 10) + '" y="' + (y + 31) + '" font-size="10.5" text-anchor="end" fill="#5C6580">' + esc(r.year) + '</text>';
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

/* ================================================= newborn day simulator
   The scenes and the engine live in newborn-day.js, loaded only when this
   tool comes near the screen (the page names it in a text/x-lazy tag). Its
   facts are cited in the article newborn-day-simulator. */
T['newborn-day'] = function(el){
  var body = G.toolShell(el, 'newborn-day', 'A day with your newborn', 'Practice');
  body.innerHTML = '<p class="nd-loading">Loading the practice day...</p>';
  function go(){ if (window.NaperNewbornDay) window.NaperNewbornDay.mount(el); }
  function load(){
    if (window.NaperNewbornDay) return go();
    var tag = document.getElementById('newborn-day-js');
    if (!tag) { body.innerHTML = '<p>The practice day could not load. Try reloading the page.</p>'; return; }
    var js = document.createElement('script');
    js.src = tag.getAttribute('src');
    js.onload = go;
    js.onerror = function(){ body.innerHTML = '<p>The practice day could not load. Check your connection and reload the page.</p>'; };
    document.head.appendChild(js);
  }
  if (!('IntersectionObserver' in window)) return load();
  var io = new IntersectionObserver(function(es){
    if (es.some(function(x){ return x.isIntersecting; })) { io.disconnect(); load(); }
  }, { rootMargin: '400px 0px' });
  io.observe(el);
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
  var rows = startAt(el, SC_MAP, function(m){ return [m < 18 ? 0 : m < 24 ? 1 : m < 72 ? 2 : 3]; }) || [];
  body.innerHTML = '<div class="table-wrap"><table class="screen-compare"><thead><tr><th>Age</th><th>American Academy of Pediatrics</th><th>2026 federal advisory</th></tr></thead><tbody>' +
    SCREENS.map(function(r, i){
      var on = rows.indexOf(i) >= 0;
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
    return '<li><strong>' + esc(p.title) + ' <span style="font-weight:400;color:#5C6580">' + esc(p.age) + '</span></strong><ul>' +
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
      s += '<line x1="' + X(v) + '" x2="' + X(v) + '" y1="' + (top - 6) + '" y2="' + (top + bars.length * rowH) + '" stroke="#DFE2EF"/>';
      s += '<text x="' + X(v) + '" y="' + (top - 10) + '" font-size="11" text-anchor="middle" fill="#5C6580">' + (v >= 1000 ? '$' + v / 1000 + 'k' : '$' + v) + '</text>';
    }
    bars.forEach(function(b, i){
      var y = top + i * rowH + 6;
      s += '<text x="' + (x0 - 10) + '" y="' + (y + 12) + '" font-size="13" text-anchor="end" fill="#1E2A4A" font-weight="600">' + esc(b.label) + '</text>';
      s += '<text x="' + (x0 - 10) + '" y="' + (y + 26) + '" font-size="10.5" text-anchor="end" fill="#5C6580">' + esc(b.sub) + '</text>';
      if (b.gross && b.gross > b.v + 1) s += '<rect x="' + x0 + '" y="' + y + '" width="' + (X(b.gross) - x0) + '" height="20" rx="6" fill="none" stroke="' + b.color + '" stroke-dasharray="4 3"/>';
      s += '<rect x="' + x0 + '" y="' + y + '" width="' + Math.max(2, X(b.v) - x0) + '" height="20" rx="6" fill="' + b.color + '"/>';
      s += '<text x="' + (Math.max(X(b.v), b.gross ? X(b.gross) : 0) + 6) + '" y="' + (y + 15) + '" font-size="12.5" font-weight="600" fill="#1E2A4A">' + money(b.v) + (b.gross && b.gross > b.v + 1 ? ' after credit' : '') + '</text>';
    });
    var hasCredit = bars.some(function(b){ return b.gross && b.gross > b.v + 1; });
    if (hasCredit) s += '<text x="' + x0 + '" y="' + (top + bars.length * rowH + 10) + '" font-size="11" fill="#5C6580">Dashed outline: the price before the tax credit.</text>';
    return svg(W, top + bars.length * rowH + (hasCredit ? 16 : 4), s, 'Estimated premiums for a year: ' + bars.map(function(b){ return b.label + ' ' + money(b.v); }).join(', '));
  }
  function pcKidChart(W, r){
    var x0 = 92, x1 = W - 64, top = 22, rowH = 32, rows = r.kidFactors;
    var per = PC_TIERS[1].price / PC_AGE40, max = Math.ceil(per * 1.0 / 100) * 100;
    function X(v){ return x0 + (x1 - x0) * v / max; }
    var s = '';
    for (var v = 0; v <= max; v += 100){
      s += '<line x1="' + X(v) + '" x2="' + X(v) + '" y1="' + (top - 6) + '" y2="' + (top + rows.length * rowH) + '" stroke="#DFE2EF"/>';
      s += '<text x="' + X(v) + '" y="' + (top - 10) + '" font-size="11" text-anchor="middle" fill="#5C6580">$' + v + '</text>';
    }
    rows.forEach(function(k, i){
      var y = top + i * rowH + 5, m = per * k.f;
      s += '<text x="' + (x0 - 10) + '" y="' + (y + 14) + '" font-size="13" text-anchor="end" fill="#1E2A4A">' + esc(pcAgeLabel(k.age)) + '</text>';
      if (k.f === 0) s += '<text x="' + x0 + '" y="' + (y + 14) + '" font-size="12.5" fill="#5C6580">$0: only the 3 oldest under 21 are charged</text>';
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
  var cur = startAt(el, RF_MAP, function(m){ return m < 6 || m >= 36 ? undefined : m < 7 ? 's1' : m < 9 ? 's2' : m < 12 ? 's3' : 's4'; }) || 's1';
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

/* ================================================= play finder (toys and activities)
   Toys, things to do together and safety notes by age. Every list comes from
   the AAP and CDC pages cited in the toys-and-activities article (AAP toy
   buying tips and safe toys, CDC Positive Parenting Tips, CDC What Counts,
   16 CFR 1500.19); the examples are written in our own words. */
var PF_STAGES = [
  { id: 'newborn', label: 'Newborn', ages: '0 to 3 months', color: '#2F7E98',
    lede: 'Your face and voice are the best toys right now. Play in short bursts when your baby is awake, alert and calm.',
    toys: ['Board books to read aloud', 'A soft rattle or cloth toy to look at and touch, always while you watch', 'Your own face up close, plus songs and your voice'],
    together: ['Read and sing, even in the first weeks', 'Copy your baby\'s coos and sounds back', 'Tummy time on the floor while awake and watched', 'Talk through what you\'re doing during changes and baths'],
    watch: ['Nothing soft in the crib: no toys, pillows or bumpers', 'No toys small enough to fit in the mouth or big enough to cover the face', 'Hang crib toys out of reach and take them down at 5 months'] },
  { id: 'baby', label: 'Baby', ages: '3 to 12 months', color: '#B26B12',
    lede: 'Babies learn by grabbing, mouthing, dropping and finding. Toys that respond when they act on them are a hit.',
    toys: ['Soft balls and stacking blocks', 'Sturdy plastic toys to bang, shake and chew', 'Board books', 'Cups, bowls and an empty cardboard box'],
    together: ['Peekaboo and hide a toy under a cloth', 'A safe floor space to crawl, with toys just out of reach', 'Bubbles, and feeling grass or sand outside', 'Name things you see and wait for babble back'],
    watch: ['The toilet paper roll check: anything that fits through is a choking risk', 'No loose button batteries or small magnets', 'Limit time in swings, saucers and bouncers so your baby can move freely'] },
  { id: 'toddler', label: 'Toddler', ages: '1 to 3 years', color: '#7A4FB0',
    lede: 'Toddlers want to do it themselves. Pick toys that build hand skills, words and pretend play, and join in.',
    toys: ['Shape sorters, chunky puzzles and blocks', 'Containers to fill and dump', 'Pretend play: toy kitchen, dolls, animals, cars', 'Push and pull toys and a ride-on toy', 'Big crayons and paper'],
    together: ['Read every day and let your child turn the pages', 'Name body parts and things around the house', 'Walks, wagon rides and trips to the park or on the bus', 'Songs with actions and follow the leader', 'Let them help get dressed and tidy up', 'Supervised playdates'],
    watch: ['Small parts are still a choking risk until 3, including older siblings\' toys', 'Check toys often for broken or loose pieces', 'Skip very loud toys and keep screens to a minimum'] },
  { id: 'preschool', label: 'Preschool', ages: '3 to 5 years', color: '#3F6B4F',
    lede: 'Pretend play, art, simple games and lots of moving. Preschoolers need about 3 hours of active play a day.',
    toys: ['Art supplies: crayons, washable markers, clay, stickers', 'Dress-up clothes and pretend-play sets', 'Simple board and card games', 'Balls, a plastic bat and a tricycle with a helmet', 'Letter and number toys and picture books'],
    together: ['Library visits and choosing books together', 'Small chores like setting the table', 'Singing, dancing and making up stories', 'Hopping, somersaults and running games', 'Let your child pick the game sometimes'],
    watch: ['Small balls and marbles carry choking warnings up to age 8', 'Keep uninflated and broken balloons away', 'Check playground equipment and surfaces before play'] },
  { id: 'school', label: 'School age', ages: '6 to 12 years', color: '#A8552A',
    lede: 'Hobbies, games with rules and sports take over. Aim for at least 60 minutes of activity a day.',
    toys: ['Board and card games (the table version over the app)', 'A bike or scooter, with a helmet', 'Jump rope and sports balls', 'Building and craft kits that match their age', 'Books they choose themselves'],
    together: ['Tag, swimming, martial arts, soccer, tug of war or climbing', 'A team, club or group activity they like', 'Cooking and cleaning up together', 'Talk about money when shopping', 'Read together or side by side every day', 'Volunteer as a family'],
    watch: ['Helmets for bikes, scooters, skates and skateboards', 'No toys that shoot, including gel blasters', 'Chemistry sets and hobby kits only from age 12'] },
  { id: 'teen', label: 'Teens', ages: '13 to 18 years', color: '#2E5D8A',
    lede: 'Teens pick their own interests. Your part is making room for activity and showing up for it.',
    toys: ['Gear for a sport or hobby they chose', 'Running shoes, a bike, or weights and bands', 'Games the whole family can play'],
    together: ['A team or individual sport, running, biking, dancing or kayaking', 'Yard work, walking the dog or washing the car', 'Family meals with time to talk', 'Get to know their friends and support positive activities'],
    watch: ['Helmets for bikes, skateboards, contact sports and ATVs', 'Toys that shoot, like gel blasters, cause eye injuries in teens too'] }
];
var PF_MAP = { pregnancy: 'newborn', newborn: 'newborn', baby: 'baby', toddler: 'toddler', preschool: 'preschool', school: 'school', teen: 'teen' };
T['play-finder'] = function(el){
  var body = G.toolShell(el, 'play-finder', 'Toys and activities by age', 'Finder');
  var cur = startAt(el, PF_MAP) || 'baby';
  body.innerHTML = seg('Age', PF_STAGES.map(function(s){ return [s.id, s.label]; }), cur) +
    '<div class="pf-out" aria-live="polite"></div>';
  var out = $('.pf-out', body);
  function list(items){ return '<ul>' + items.map(function(i){ return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>'; }
  function update(){
    var s = PF_STAGES.filter(function(x){ return x.id === cur; })[0];
    out.innerHTML = '<div class="pf-card" data-age="' + s.id + '" style="--stage:' + s.color + '">' +
      '<h3>' + esc(s.label) + ', ' + esc(s.ages) + '</h3><p class="pf-lede">' + esc(s.lede) + '</p>' +
      '<div class="pf-cols">' +
        '<div class="pf-col"><h4>Toys that fit</h4>' + list(s.toys) + '</div>' +
        '<div class="pf-col"><h4>Things to do together</h4>' + list(s.together) + '</div>' +
        '<div class="pf-col pf-warn"><h4>Watch out for</h4>' + list(s.watch) + '</div>' +
      '</div><p class="pf-foot">Looking for somewhere to go? Find parks, libraries and splash pads on <a href="../index.html#places">the Naperville map</a>.</p></div>';
  }
  bindSeg(body, function(v){ cur = v; update(); });
  update();
};

/* ================================================= growing-up quests
   A game mode over the guide: milestones and parent to-dos become
   achievements, and big transitions become step-by-step quests, some with a
   day-by-day log. Everything is saved in this browser only (nk-quests), with
   export and import. Sources for every item: the growing-up-quests article
   (milestones are the CDC checklists above, MILESTONES). */
var QS_KEY = 'nk-quests';
// Child stages, in months from birth (site.json's stage ages and colors).
var QS_STAGES = [
  { id: 'newborn', label: 'Newborn', ages: '0-3 months', from: 0, to: 3, color: '#2F7E98',
    icon: '<path d="M12 2.5V4M9.3 7.3C9.3 5.4 10.4 4 12 4s2.7 1.4 2.7 3.3M7.8 7.3h8.4M8.7 7.3v2L8 11.3v7.2A2.5 2.5 0 0 0 10.5 21h3a2.5 2.5 0 0 0 2.5-2.5v-7.2l-.7-2v-2M8 13h3M8 16.5h3"/>' },
  { id: 'baby', label: 'Baby', ages: '3-12 months', from: 3, to: 12, color: '#B26B12',
    icon: '<path d="M7.9 6.6A2.7 2.7 0 1 0 5.2 10M16.1 6.6A2.7 2.7 0 1 1 18.8 10"/><circle cx="12" cy="13.2" r="7.5"/><ellipse cx="12" cy="15.7" rx="2.7" ry="2.1"/><path d="M9.2 11.8h.01M14.8 11.8h.01" stroke-width="2.6"/>' },
  { id: 'toddler', label: 'Toddler', ages: '1-3 years', from: 12, to: 36, color: '#7A4FB0',
    icon: '<path d="M6.1 9.9A4.2 4.2 0 1 1 14 8.3c0 1.5-.5 2.6-1.3 3.6 2.5.3 5.2-.2 7.6-2.4.5 1.3.7 2.5.7 3.7 0 4.5-3.7 7.3-8.9 7.3-5 0-8.6-2.2-8.6-5.8 0-1.9 1-3.7 2.6-4.8z"/><path d="M5.9 8.2 2.6 9.3l3.2 1.2M9.4 7.7h.01" /><path d="M10 15.5c1.5 1.2 3.7 1.3 5.5.3"/>' },
  { id: 'preschool', label: 'Preschool', ages: '3-5 years', from: 36, to: 72, color: '#3F6B4F',
    icon: '<path d="M13 2.5 19 9l-7 8-5.5-8zM13 2.5 12 17M6.5 9H19M12 17c1.2 1.9-2.2 2.4-1 4.7"/>' },
  { id: 'school', label: 'School age', ages: '6-12 years', from: 72, to: 156, color: '#A8552A',
    icon: '<path d="M6 10.5a6 6 0 0 1 12 0V19a1.8 1.8 0 0 1-1.8 1.8H7.8A1.8 1.8 0 0 1 6 19zM9.5 5V4A1.5 1.5 0 0 1 11 2.5h2A1.5 1.5 0 0 1 14.5 4v1M9 20.5V15.5h6v5M9.5 10.8h5"/>' },
  { id: 'teen', label: 'Teens', ages: '13-18 years', from: 156, to: 228, color: '#2E5D8A',
    icon: '<path d="M4 15.5V12a8 8 0 0 1 16 0v3.5"/><path d="M4 14.5h1.7A1.3 1.3 0 0 1 7 15.8v3.4a1.3 1.3 0 0 1-1.3 1.3A1.7 1.7 0 0 1 4 18.8zM20 14.5h-1.7a1.3 1.3 0 0 0-1.3 1.3v3.4a1.3 1.3 0 0 0 1.3 1.3 1.7 1.7 0 0 0 1.7-1.7z"/>' }
];
// Which stage each CDC checklist age belongs to.
var QS_MS_STAGE = { '2m': 'newborn', '4m': 'baby', '6m': 'baby', '9m': 'baby', '12m': 'baby',
  '15m': 'toddler', '18m': 'toddler', '24m': 'toddler', '30m': 'toddler',
  '36m': 'preschool', '48m': 'preschool', '60m': 'preschool' };

/* Parent to-dos by stage. at = the usual age in months (for "around now").
   AAP Bright Futures visit schedule (aap-wcv), AAP screening (aap-devscreen),
   safe sleep (aap-sleep), car seats (nhtsa-seats, aap-seats, safekids-fit,
   npd-cps), teeth (aapd-faq, aap-cavities), reading (aap-literacy), solids
   (cdc-solids), Illinois school exams and shots (il-27-8, idph-req),
   kindergarten age (il-10-20-12), preschool screening (d203-screen,
   ipsd-childfind), Early Intervention (idec-ei), media plan (aap-2026-media),
   529 plan (bs-faq), teen driving (hoffman-gdl, il-6-107). */
var QS_TASKS = [
  { id: 'nb-visit', stage: 'newborn', at: 0, title: 'First checkup at 3 to 5 days old', href: 'well-child-visits.html' },
  { id: 'nb-seat', stage: 'newborn', at: 0, title: 'Rear-facing car seat installed (Naperville police check installs free)', href: 'car-seats.html' },
  { id: 'nb-sleep', stage: 'newborn', at: 0, title: 'Safe sleep space set up: on the back, bare crib, in your room', href: 'safe-sleep.html' },
  { id: 'nb-read', stage: 'newborn', at: 0, title: 'Read a first book together', href: 'reading-talking-play.html' },
  { id: 'nb-1m', stage: 'newborn', at: 1, title: '1-month checkup', href: 'well-child-visits.html' },
  { id: 'nb-2m', stage: 'newborn', at: 2, title: '2-month checkup and shots', href: 'vaccines.html' },
  { id: 'b-4m', stage: 'baby', at: 4, title: '4-month checkup', href: 'well-child-visits.html' },
  { id: 'b-6m', stage: 'baby', at: 6, title: '6-month checkup', href: 'well-child-visits.html' },
  { id: 'b-solids', stage: 'baby', at: 6, title: 'First solid food, at about 6 months', href: 'starting-solids.html' },
  { id: 'b-room', stage: 'baby', at: 6, title: 'Home safety walk-through done', href: 'home-safety.html' },
  { id: 'b-brush', stage: 'baby', at: 6, title: 'First tooth brushed, with a rice-grain smear of fluoride toothpaste', href: 'baby-teeth.html' },
  { id: 'b-9m', stage: 'baby', at: 9, title: '9-month checkup with developmental screening', href: 'milestones.html' },
  { id: 'b-dentist', stage: 'baby', at: 12, title: 'First dentist visit (at the first tooth, by the first birthday)', href: 'baby-teeth.html' },
  { id: 'b-12m', stage: 'baby', at: 12, title: '12-month checkup', href: 'well-child-visits.html' },
  { id: 'b-529', stage: 'baby', at: 12, title: 'Looked into a Bright Start college savings account', href: 'college-savings-illinois.html' },
  { id: 't-15m', stage: 'toddler', at: 15, title: '15-month checkup', href: 'well-child-visits.html' },
  { id: 't-18m', stage: 'toddler', at: 18, title: '18-month checkup with developmental and autism screening', href: 'milestones.html' },
  { id: 't-24m', stage: 'toddler', at: 24, title: '2-year checkup with autism screening', href: 'milestones.html' },
  { id: 't-30m', stage: 'toddler', at: 30, title: '2½-year checkup with developmental screening', href: 'milestones.html' },
  { id: 't-rear', stage: 'toddler', at: 24, title: 'Kept rear-facing until the seat\'s height or weight limit', href: 'car-seats.html' },
  { id: 't-media', stage: 'toddler', at: 18, title: 'Made a family media plan', href: 'screens-and-social-media.html' },
  { id: 'p-3y', stage: 'preschool', at: 36, title: '3-year checkup', href: 'well-child-visits.html' },
  { id: 'p-paste', stage: 'preschool', at: 36, title: 'Moved up to a pea-size dab of fluoride toothpaste', href: 'baby-teeth.html' },
  { id: 'p-screen', stage: 'preschool', at: 42, title: 'Free preschool screening with your school district (optional)', href: 'milestones.html' },
  { id: 'p-4y', stage: 'preschool', at: 48, title: '4-year checkup', href: 'well-child-visits.html' },
  { id: 'p-kreg', stage: 'preschool', at: 54, title: 'Registered for kindergarten (turns 5 by September 1)', href: 'preschool-and-kindergarten-illinois.html' },
  { id: 'p-kexam', stage: 'preschool', at: 60, title: 'Kindergarten health exam and shot records turned in', href: 'well-child-visits.html' },
  { id: 'p-5y', stage: 'preschool', at: 60, title: '5-year checkup', href: 'well-child-visits.html' },
  { id: 's-yearly', stage: 'school', at: 84, title: 'A yearly checkup every year from 6 to 12', href: 'well-child-visits.html' },
  { id: 's-booster', stage: 'school', at: 108, title: 'Out of the booster only once the seat belt fits (usually 8 to 12)', href: 'car-seats.html' },
  { id: 's-6th', stage: 'school', at: 132, title: '6th grade health exam and shots turned in', href: 'vaccines.html' },
  { id: 'tn-front', stage: 'teen', at: 156, title: 'First ride in the front seat, at 13', href: 'car-seats.html' },
  { id: 'tn-9th', stage: 'teen', at: 168, title: '9th grade health exam turned in', href: 'well-child-visits.html' },
  { id: 'tn-permit', stage: 'teen', at: 180, title: 'Learner\'s permit, at 15 or older', href: 'teen-driving-illinois.html' },
  { id: 'tn-hours', stage: 'teen', at: 186, title: '50 hours of supervised driving logged, 10 at night', href: 'teen-driving-illinois.html' },
  { id: 'tn-license', stage: 'teen', at: 192, title: 'Driver\'s license, after 9 months with the permit', href: 'teen-driving-illinois.html' },
  { id: 'tn-12th', stage: 'teen', at: 204, title: '12th grade shot check done', href: 'vaccines.html' },
  { id: 'tn-yearly', stage: 'teen', at: 180, title: 'A yearly checkup every year as a teen', href: 'well-child-visits.html' }
];
/* For the hub (guide.js): the next to-do on a child's list, due around now or after. */
window.NaperQuests = { next: function(k){
  var m = k ? qsMonths(k.birth) : null;
  if (m === null) return null;
  var t = QS_TASKS.filter(function(x){ return x.at >= m - 1 && !k.done['t:' + x.id]; }).sort(function(a, b){ return a.at - b.at; })[0];
  return t ? { title: t.title, href: t.href, soon: t.at <= m + 1 } : null;
} };

/* Transition quests. from/to: the age window (months) the sources give.
   steps: checked off once. log: a day-by-day record (each day is its own
   achievement), with measures where lower or higher is better.
   Solids and allergens: cdc-solids, aap-solids, aap-allergens, niaid-peanut.
   Potty: aap-toilet-age, aap-toilet-skills. Others: see QS_QUEST_SRC below. */
var QS_ALLERGENS = ['Peanut', 'Egg', 'Dairy (like yogurt)', 'Wheat', 'Soy', 'Sesame', 'Tree nuts', 'Fish', 'Shellfish'];
var QS_QUESTS = [
  { id: 'solids', title: 'First foods and the food passport', window: 'around 6 months', from: 4, to: 12,
    icon: '<path d="M3.5 12h17c0 5-3.5 8-8.5 8s-8.5-3-8.5-8z"/><path d="M13.5 12 18.2 4M8 8.5c0-1.6 1.5-1.6 1.5-3.2"/>',
    href: 'starting-solids.html', more: 'Read the full guide to starting solids',
    intro: 'Most babies are ready for solids around 6 months, and never before 4 months. Solids add to breast milk or formula at first; they don\'t replace it.',
    steps: [
      'Spotted the readiness signs: sits with support, good head control, opens up for the spoon, swallows instead of pushing food out',
      'First taste: half a spoonful or less of a soft or pureed food',
      'An iron-rich food, like meat, beans or iron-fortified oat or barley cereal',
      'First finger food, in soft small pieces (banana, scrambled egg, well-cooked pasta)',
      'Peanut introduced (thinned peanut butter mixed into a food, never whole peanuts)',
      'Egg introduced, and peanut and egg kept coming regularly',
      'Eating vegetables, fruits, proteins and grains by 7 to 8 months'
    ],
    tips: [
      'Offer one new single-ingredient food at a time and wait 3 to 5 days before the next, so you can spot a reaction.',
      'Babies with severe eczema or an egg allergy should see their doctor before peanut is introduced.',
      'No honey, juice or cow\'s milk to drink before 12 months, and no whole nuts, grapes or chunks of hot dog.',
      'Let your baby lead: turning away or closing their mouth means they\'re done.',
      'Looking for ideas? Try the <a href="baby-food-recipes.html">baby food recipes by age</a>.'
    ],
    foods: true },
  { id: 'cup', title: 'Bottle to cup', window: 'a cup from 6 months, bottle-free by 12 to 18 months', from: 6, to: 24,
    icon: '<path d="M5 5.5h11.5V17a3.5 3.5 0 0 1-3.5 3.5H8.5A3.5 3.5 0 0 1 5 17z"/><path d="M16.5 9h1a3 3 0 0 1 0 6h-1M5 10.5h11.5"/>',
    href: 'feeding-your-baby.html', more: 'Read more about feeding your baby',
    intro: 'Babies can start practicing with a cup when solids start, around 6 months. The AAP suggests finishing with the bottle sometime between 12 and 18 months, and drinking from an open cup by about age 2.',
    steps: [
      'First cup, around 6 months, with the breast milk or formula your baby already knows',
      'A little plain water in a cup at meals',
      'Bedtime and nap bottles swapped for a new routine, like a snuggle and a story',
      'No bottle in bed, and never propped up',
      'Daytime bottles dropped (mealtime bottles go last)',
      'Bottle-free!',
      'Drinking from an open cup'
    ],
    tips: [
      'Sippy cups are for learning only; fill them with plain water, not juice.',
      'Giving in to protests at bedtime can stretch a short struggle into a long one.',
      'If it turns into a big power struggle, or an illness or delay makes it harder, talk with your pediatrician.'
    ],
    log: { unit: 'day', measures: [{ id: 'bottles', label: 'Bottles today', better: 'lower', max: 20 }] } },
  { id: 'sleep', title: 'Falling asleep on their own (the checking method)', window: 'from about 6 months', from: 6, to: 24,
    icon: '<path d="M20 14.3A8.2 8.2 0 1 1 9.7 4 6.6 6.6 0 0 0 20 14.3z"/><path d="M15.5 4.5h4l-4 4.5h4"/>',
    href: 'safe-sleep.html', more: 'Read the safe sleep guide',
    intro: 'Sleep training is optional, and no single method is the right one. This quest follows graduated extinction (the "checking" or Ferber method): you leave the room and check in briefly after longer and longer waits. Many experts suggest waiting until at least 6 months. Plan for at least 3 nights; night 2 is often the hardest.',
    steps: [
      'Checked with your pediatrician that now is a good time (no illness, no big changes)',
      'Safe sleep space: on the back, firm flat crib, nothing else in it',
      'A calm bedtime routine, the same every night',
      'Feeding moved to the start of the routine, so your baby doesn\'t fall asleep eating',
      'Put down drowsy but awake',
      'Every caregiver agrees on the plan, and you\'ve planned to take turns',
      'Night 1 of check-ins done',
      'Three nights in a row',
      'Falling asleep without help most nights'
    ],
    tips: [
      'Keep each check brief and boring: say you love them and it\'s time to sleep. Don\'t pick up or feed.',
      'Crying often gets worse before it gets better. Night sleep usually gets longer over about 2 weeks.',
      'If it isn\'t working, it\'s fine to stop and try again in a week or two.',
      'Prefer a gentler route? Bedtime fading (a later bedtime that moves earlier) and staying in the room are other options with evidence behind them.'
    ],
    log: { unit: 'night', measures: [
      { id: 'mins', label: 'Minutes to fall asleep', better: 'lower', max: 300 },
      { id: 'wakes', label: 'Night wakings', better: 'lower', max: 30 }
    ],
    // Mayo Clinic's Ferber chart: nights 1-3, then a couple of minutes longer each night.
    plan: function(n){
      var w = n === 1 ? [3, 5, 10] : n === 2 ? [5, 10, 12] : n === 3 ? [10, 12, 15] : [10 + 2 * (n - 3), 12 + 2 * (n - 3), 15 + 2 * (n - 3)];
      return '<strong>Tonight is night ' + n + '.</strong> Wait ' + w[0] + ' minutes before the first check, ' + w[1] + ' before the second, then ' + w[2] + ' minutes between each check after that.' +
        (n > 3 ? ' (After night 3, each wait grows by a couple of minutes a night.)' : '') + (n === 2 ? ' Night 2 is often the hardest. Hang in there.' : '');
    } } },
  { id: 'pacifier', title: 'Goodbye, pacifier', window: 'cut back after 1, stop by 3', from: 12, to: 48,
    icon: '<ellipse cx="12" cy="11.3" rx="8.7" ry="3.7"/><path d="M9.6 7.7C8.9 5 9.9 2.8 12 2.8s3.1 2.2 2.4 4.9M9.2 14.9a3.7 3.7 0 1 0 5.6 0"/>',
    href: 'baby-teeth.html', more: 'Read more about baby teeth',
    intro: 'Under age 1, a pacifier at sleep time lowers the risk of SIDS, so this quest is for toddlers. Pediatric dentists suggest cutting back after 12 months and stopping by 36 months, because longer use can affect how teeth line up. There\'s no set number of days: go at your child\'s pace, and log each day to see the trend.',
    steps: [
      'Picked a start time away from travel or big changes, with every caregiver on board',
      'Told your child, calmly, why it\'s time, and that you know they can do it',
      'Pacifier only at naps and bedtime',
      'Found a comfort swap: a favorite stuffed animal, blanket or music',
      'A goodbye moment: trade it for a toy, a goodbye party, or leave it for the Binky Fairy',
      'Gathered up every pacifier in the house',
      'First whole day without it',
      'First night asleep without it',
      'A whole week pacifier-free'
    ],
    tips: [
      'Praise and a sticker on the calendar for each pacifier-free day work better than scolding; teasing and punishment backfire.',
      'Notice what sets off the asking (boredom, tiredness) and offer a hug, a toy or busy hands instead.',
      'Many children give it up on their own between 2 and 4.',
      'Never dip a pacifier in honey, or tie one on a cord.'
    ],
    log: { unit: 'day', measures: [
      { id: 'asks', label: 'Times they asked for it', better: 'lower', max: 100 },
      { id: 'sleep', label: 'Minutes to fall asleep', better: 'lower', max: 300 }
    ] } },
  { id: 'bed', title: 'Crib to big-kid bed', window: 'at about 35 inches tall, or once they climb out', from: 18, to: 48,
    icon: '<path d="M3 19.5V5.5M3 16.5h18M21 19.5v-5a3.5 3.5 0 0 0-3.5-3.5H11.5v5.5"/><circle cx="7.2" cy="12.7" r="1.9"/>',
    cue: 'Watch for 35 inches or climbing out',
    href: 'home-safety.html', more: 'Read the home safety guide',
    intro: 'It\'s time to move to a bed when your child is about 35 inches (89 cm) tall, when the crib rail is lower than three-quarters of their height, or when they can climb out. Height and climbing matter more than age.',
    steps: [
      'Crib mattress lowered all the way before your child could stand',
      'Spotted the sign: about 35 inches tall, or climbing out',
      'Room made safe: dressers anchored, drawers latched, gate at the door and stairs, bed away from windows',
      'First night in the big bed (a crib mattress on the floor works until the bed arrives)',
      'Same bedtime routine as before',
      'Taught the rule: out of bed only when sleep time is over',
      'A whole night in bed, with praise in the morning'
    ],
    tips: [
      'Twenty "farewell appearances" in one night isn\'t unusual. Walk them back quietly and keep it brief and boring.',
      'Don\'t reward getting up, like a trip to your bed. Praise staying put in the morning instead.',
      'Saying you\'ll check on them in a bit reassures some children.'
    ],
    log: { unit: 'night', measures: [{ id: 'outs', label: 'Times out of bed', better: 'lower', max: 100 }] } },
  { id: 'potty', title: 'Potty training', window: 'between 2 and 3 years', from: 18, to: 48,
    icon: '<path d="M4.5 11h15c0 2.9-1.3 4.9-3.5 5.9l.9 3.6H7.1l.9-3.6c-2.2-1-3.5-3-3.5-5.9z"/><path d="M7.5 11V6.8a3 3 0 0 1 3-3h3a3 3 0 0 1 3 3V11"/>',
    href: 'toilet-training.html', more: 'Read the full guide to toilet training',
    intro: 'Bladder and bowel control often starts between 18 and 24 months; in the U.S. most children start training between 2 and 3 and are trained by 4. Readiness matters more than age.',
    steps: [
      'Readiness signs spotted: stays dry 2 hours or after naps, shows they\'re about to go, follows simple directions',
      'Got a potty chair or seat, and let your child sit on it dressed',
      'Sat on the potty at regular times, like after waking or after meals',
      'First success on the potty',
      'Switched to training pants or underwear during the day',
      'A whole day dry',
      'Dry at naps (nights often take longer, and that\'s normal)'
    ],
    tips: [
      'Praise each try specifically; skip punishment, bribes and power struggles.',
      'Go at your child\'s pace with fears, like the sound of the flush.',
      'Consider waiting during big changes: a move, a new baby or an illness.',
      'Accidents and setbacks are common, especially when life changes.'
    ],
    log: { unit: 'day', measures: [
      { id: 'acc', label: 'Accidents', better: 'lower', max: 50 },
      { id: 'hits', label: 'Times on the potty', better: 'higher', max: 50 }
    ] } }
];

function qsMonths(birth, on){
  var b = parseIso(birth); if (!b) return null;
  var d = on || today();
  var m = (d.getFullYear() - b.getFullYear()) * 12 + (d.getMonth() - b.getMonth());
  if (d.getDate() < b.getDate()) m--;
  return m;
}
function qsAgeText(m){
  if (m === null) return '';
  if (m < 0) return 'not born yet';
  if (m < 1){ return 'newborn'; }
  if (m < 24) return m + (m === 1 ? ' month' : ' months') + ' old';
  var y = Math.floor(m / 12), r = m % 12;
  return y + ' years' + (y < 6 && r ? ', ' + r + (r === 1 ? ' month' : ' months') : '') + ' old';
}
function qsStageFor(m){
  if (m === null || m < 0) return QS_STAGES[0];
  for (var i = 0; i < QS_STAGES.length; i++) if (m < QS_STAGES[i].to) return QS_STAGES[i];
  return QS_STAGES[QS_STAGES.length - 1];
}
function qsWhen(mo){
  if (mo < 24) return mo + ' months';
  var y = mo / 12;
  return (y % 1 ? Math.floor(y) + '½' : y) + ' years';
}
// A quest's icon on the color of the age it usually starts at.
function qsIcon(q){ return '<span class="ic" style="--c:' + qsStageFor(q.from).color + '" aria-hidden="true"><svg viewBox="0 0 24 24">' + q.icon + '</svg></span>'; }
function qsUid(){ return 'k' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); }
// The children's saved data lives in ../kids.js (NaperKids), shared with the
// header, the map and My kids; it also checks the shape of an imported file.
var NK = window.NaperKids || null;
function qsClean(raw){ return NK ? NK.clean(raw) : { v: 1, kids: [], cur: null }; }

T['quests'] = function(el){
  var body = G.toolShell(el, 'quests', 'Growing-up quests', 'Game');
  var st = qsClean(G.store(QS_KEY));
  var view = 'ach', stageSel = '', openQuest = '', editing = false, armed = '';
  if (URL_STAGE && QS_STAGES.some(function(s){ return s.id === URL_STAGE; })) stageSel = URL_STAGE;
  try { if (location.hash.indexOf('#quest-') === 0){ openQuest = location.hash.slice(7); view = 'quests'; } } catch (e) {}

  body.innerHTML =
    '<div class="qs-kids" id="qs-kids"></div>' +
    '<form class="qs-form" id="qs-form" hidden></form>' +
    '<div id="qs-hero"></div>' +
    '<section class="kt" id="kidsToday" aria-live="polite" hidden></section>' +
    '<div id="qs-stages"></div>' +
    '<div class="qs-tabs">' + seg('View', [['ach', 'Achievements'], ['quests', 'Transition quests']], view) + '</div>' +
    '<div id="qs-main"></div>' +
    '<details class="qs-data" id="qs-data"><summary>Where your progress is saved</summary>' +
      '<p>Everything you enter here, the places you mark on the map and the articles you mark as read stay in this browser on this device. Nothing is sent to us or anyone else, and there are no accounts. ' +
      'Clearing your browser data, using a private window or switching devices will lose it, so save a backup file now and then. One file holds all of it.</p>' +
      '<div class="qs-btns"><button type="button" class="qs-btn" id="qs-export">Save a backup file</button>' +
      '<label class="qs-btn qs-btn-ghost">Restore from a file<input type="file" id="qs-import" accept="application/json,.json" hidden></label></div>' +
      '<p class="qs-msg" id="qs-datamsg" aria-live="polite"></p></details>' +
    '<div class="qs-toast" id="qs-toast" role="status" aria-live="polite"></div>' +
    '<p class="tool-src">Milestones are the CDC\'s checklists; checkups, safety steps and transition quests come from the AAP, CDC, AAPD, NHTSA and Illinois law, cited in <a href="growing-up-quests.html">How the quests work</a>. ' +
    'Every child grows at their own pace. This is a way to celebrate and to notice, not a test: if something worries you, talk with your pediatrician.</p>';

  function kid(){ for (var i = 0; i < st.kids.length; i++) if (st.kids[i].id === st.cur) return st.kids[i]; return null; }
  function save(){ if (NK) NK.save(st, 'quests'); else G.store(QS_KEY, st); }
  function toast(msg){
    var t = $('#qs-toast', body); t.textContent = msg; t.classList.remove('on'); void t.offsetWidth; t.classList.add('on');
    clearTimeout(t._h); t._h = setTimeout(function(){ t.classList.remove('on'); }, 2600);
  }

  /* ---------- what counts, per stage */
  function stageItems(sid){
    var keys = [];
    MILESTONES.forEach(function(m){
      if (QS_MS_STAGE[m.id] !== sid) return;
      MS_DOMAINS.forEach(function(d){ (m[d.id] || []).forEach(function(t, i){ keys.push('ms:' + m.id + ':' + d.id + ':' + i); }); });
    });
    QS_TASKS.forEach(function(t){ if (t.stage === sid) keys.push('t:' + t.id); });
    return keys;
  }
  function questKeys(q){
    var keys = q.steps.map(function(s, i){ return 'q:' + q.id + ':' + i; });
    if (q.foods) QS_ALLERGENS.forEach(function(a, i){ keys.push('al:' + i); });
    return keys;
  }
  function countDone(k, keys){ return keys.filter(function(key){ return k && k.done[key]; }).length; }
  function stars(done, total){ if (!total) return 0; var p = done / total; return p >= 1 ? 3 : p >= 2 / 3 ? 2 : p >= 1 / 3 ? 1 : 0; }
  function totalUnlocked(k){ return NK ? NK.count(k) : 0; }

  /* ---------- children */
  function drawKids(){
    var html = st.kids.map(function(k){
      return '<button type="button" class="qs-kid" data-kid="' + esc(k.id) + '" aria-pressed="' + (k.id === st.cur) + '">' +
        '<span class="kid-dot" aria-hidden="true">' + esc(k.name.charAt(0).toUpperCase()) + '</span>' + esc(k.name) + '</button>';
    }).join('');
    html += '<button type="button" class="qs-kid qs-kid-add" id="qs-add">+ Add a child</button>';
    if (kid()) html += '<button type="button" class="link-btn qs-edit" id="qs-editbtn">Edit</button>';
    $('#qs-kids', body).innerHTML = html;
    $('#qs-kids', body).hidden = !st.kids.length;   // with no child yet, the panel below has the form
    $$('[data-kid]', body).forEach(function(b){ b.addEventListener('click', function(){ st.cur = b.dataset.kid; editing = false; save(); drawAll(); }); });
    $('#qs-add', body).addEventListener('click', function(){ openForm(null); });
    var eb = $('#qs-editbtn', body); if (eb) eb.addEventListener('click', function(){ openForm(kid()); });
  }
  function openForm(k){
    editing = true; armed = '';
    var f = $('#qs-form', body);
    f.hidden = false;
    f.innerHTML = '<div class="field-row">' +
      '<label class="field">Name or nickname<input type="text" id="qs-name" maxlength="40" autocomplete="off" value="' + esc(k ? k.name : '') + '" required></label>' +
      '<label class="field">Birth date<input type="date" id="qs-birth" max="' + isoDate(today()) + '" value="' + esc(k ? k.birth : '') + '" required></label>' +
      '<button type="submit" class="qs-btn">' + (k ? 'Save' : 'Add child') + '</button>' +
      '<button type="button" class="qs-btn qs-btn-ghost" id="qs-cancel">Cancel</button></div>' +
      (k ? '<p class="qs-small"><button type="button" class="link-btn qs-danger" id="qs-remove">Remove ' + esc(k.name) + ' and their progress</button></p>' : '') +
      '<p class="qs-small">A nickname is fine. It stays on this device.</p>';
    $('#qs-name', f).focus();
    $('#qs-cancel', f).addEventListener('click', function(){ editing = false; f.hidden = true; });
    var rm = $('#qs-remove', f);
    if (rm) rm.addEventListener('click', function(){
      if (armed !== 'rm'){ armed = 'rm'; rm.textContent = 'Tap again to remove ' + k.name + ' for good'; return; }
      st.kids = st.kids.filter(function(x){ return x.id !== k.id; });
      st.cur = st.kids[0] ? st.kids[0].id : null; save(); editing = false; f.hidden = true; drawAll();
    });
    f.onsubmit = function(e){
      e.preventDefault();
      var name = $('#qs-name', f).value.trim(), birth = $('#qs-birth', f).value;
      if (!name || !parseIso(birth)) return;
      if (!k){ f.hidden = true; addKid(name, birth); return; }
      k.name = name; k.birth = birth;
      save(); editing = false; f.hidden = true; drawAll();
    };
  }
  function addKid(name, birth){
    var nk = { id: qsUid(), name: name, birth: birth, done: {}, logs: {}, foods: [], visits: {} };
    st.kids.push(nk); st.cur = nk.id; stageSel = ''; editing = false;
    save(); drawAll();
    toast('Welcome, ' + name + '! Your first quests are ready.');
  }

  /* ---------- the child's sky: who, how old, level, and a star for every achievement */
  var STAR_D = 'M32 12l5.9 12.6 13.8 1.7-10.2 9.5 2.6 13.7L32 42.8l-12.1 6.7 2.6-13.7-10.2-9.5 13.8-1.7z';
  function starAt(x, y, s, cls){ return '<path class="' + cls + '" d="' + STAR_D + '" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + s + ') translate(-32 -32)"/>'; }
  // Where star i goes: of a few random spots, the one farthest from the stars already out,
  // so they never bunch up. The "random" is always the same, so a star keeps its place.
  var spots = [], seed = 4711;
  function rand(){ seed = seed * 16807 % 2147483647; return seed / 2147483647; }
  function spot(i){
    while (spots.length <= i){
      var best, far = -1;
      for (var c = 0; c < 24; c++){
        var x = rand(), y = rand(), d = 9;
        spots.forEach(function(p){ d = Math.min(d, Math.pow((p[0] - x) * 4.6, 2) + Math.pow(p[1] - y, 2)); });   // the field is about 4.6 times as wide as it is tall
        if (d > far){ far = d; best = [x, y]; }
      }
      spots.push(best);
    }
    return spots[i];
  }
  // n stars, up to 240; every tenth one, a new level, is a big one.
  function skyField(n){
    var s = '', fit = Math.min(1, Math.sqrt(70 / Math.max(n, 1)));
    for (var i = 1; i <= Math.min(n, 240); i++){
      var p = spot(i - 1), big = i % 10 === 0;
      s += '<svg x="' + (3 + 94 * p[0]).toFixed(1) + '%" y="' + (11 + 78 * p[1]).toFixed(1) + '%" overflow="visible">' +
        starAt(0, 0, ((big ? 0.7 : [0.3, 0.44, 0.36][i % 3]) * fit).toFixed(2), (big ? 'big' : i % 4 === 1 ? 'pale' : '') + (i === n ? ' newest' : '')) + '</svg>';
    }
    return '<svg class="qs-field" aria-hidden="true">' + s + '</svg>';
  }
  // Ten stars on a dotted line: how far to the next level.
  function nextLevel(into){
    var pts = [], s = '';
    for (var i = 0; i < 10; i++) pts.push([15 + i * 30, 16 + [4, -4, 1, 6, -2, -6, 3, 5, -3, 0][i]]);
    s += '<path class="line" d="M' + pts.map(function(p){ return p.join(' '); }).join('L') + '"/>';
    pts.forEach(function(p, i){ s += starAt(p[0], p[1], i === 9 ? 0.5 : 0.38, i < into ? 'on' : 'off'); });
    return '<svg class="qs-next" viewBox="0 0 304 32" role="img" aria-label="' + into + ' of 10 stars to the next level">' + s + '</svg>';
  }
  function badge(s, k, m){
    var keys = stageItems(s.id), done = countDone(k, keys), pct = keys.length ? done / keys.length : 0;
    var r = 24, C = 2 * Math.PI * r, now = k && m !== null && qsStageFor(m).id === s.id;
    var future = k && m !== null && m < s.from;
    var n = stars(done, keys.length), starTxt = '';
    for (var i = 0; i < 3; i++) starTxt += '<span class="' + (i < n ? 'on' : '') + '">&#9733;</span>';
    return '<button type="button" class="qs-badge' + (future ? ' later' : '') + '" data-stage="' + s.id + '" aria-pressed="' + (s.id === stageSel) + '" style="--stage:' + s.color + '" ' +
      'aria-label="' + esc(s.label + ': ' + done + ' of ' + keys.length + ' achievements') + '">' +
      '<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="' + r + '" class="qs-ring-bg"/>' +
      (done ? '<circle cx="30" cy="30" r="' + r + '" class="qs-ring" stroke-dasharray="' + (C * pct).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 30 30)"/>' : '') +
      '<circle cx="30" cy="30" r="17" class="qs-core' + (pct >= 1 ? ' full' : '') + '"/>' +
      '<g transform="translate(18.6 18.6) scale(.95)" class="qs-ico">' + s.icon + '</g></svg>' +
      '<span class="qs-badge-t"><span class="qs-badge-name">' + s.label + (now ? ' <em>Now</em>' : '') + '</span>' +
      '<span class="qs-stars">' + starTxt + '</span>' +
      '<span class="qs-badge-n">' + done + ' of ' + keys.length + '</span></span></button>';
  }
  function drawHero(){
    var k = kid(), m = k ? qsMonths(k.birth) : null, h = '';
    if (!k){
      h = '<div class="qs-sky qs-first">' + skyField(26) + '<div class="qs-who"><h2 class="qs-name">Turn growing up into a game you play together</h2>' +
        '<p>Every first, every checkup and every place you explore adds a star to your child\'s sky.</p>' +
        '<form class="qs-firstform" id="qs-first"><label class="field">Name or nickname<input type="text" name="name" maxlength="40" autocomplete="off" required></label>' +
        '<label class="field">Birth date<input type="date" name="birth" max="' + isoDate(today()) + '" required></label>' +
        '<button type="submit" class="btn star">Add your child</button></form>' +
        '<p class="qs-private">It stays on this device. No account, and nothing is sent to us.</p></div></div>' +
        '<ul class="qs-perks">' + [
          ['<path d="M4 7l2 2 3.5-4M4 17l2 2 3.5-4M13 7h7M13 17h7"/>', 'Milestones to tick off', 'What most children do by each age, with an everyday way to help each one along.'],
          ['<rect x="4" y="5.5" width="16" height="15" rx="3"/><path d="M8.5 3v4M15.5 3v4M4 10.5h16M9 15.5l2 2 4-4"/>', 'What\'s due now', 'Checkups, shots and school deadlines for your child\'s age, when they come up.'],
          ['<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>', 'Places you explore', 'Mark places on the map as visited and collect a badge for each kind.']
        ].map(function(p){ return '<li><span class="ic" aria-hidden="true"><svg viewBox="0 0 24 24">' + p[0] + '</svg></span><div><strong>' + p[1] + '</strong><span>' + p[2] + '</span></div></li>'; }).join('') + '</ul>' +
        '<h3 class="qs-peek">A look at what\'s inside</h3><p class="qs-small">Open any age. You can tick things off once your child is added.</p>';
    } else {
      var n = totalUnlocked(k), level = 1 + Math.floor(n / 10), into = n % 10, left = 10 - into;
      h = '<div class="qs-sky">' + skyField(n) +
        '<div class="qs-level"><svg viewBox="8 8 48 46" aria-hidden="true"><path d="' + STAR_D + '"/></svg><span class="sr-only">Level</span><strong>' + level + '</strong></div>' +
        '<div class="qs-who"><h2 class="qs-name">' + esc(k.name) + '</h2><p class="qs-age">' + esc(qsAgeText(m)) + (m !== null && m >= 0 ? ' &middot; ' + qsStageFor(m).label : '') + '</p>' + nextLevel(into) +
        '<p class="qs-age">' + (n ? 'Level ' + level + ', with ' + n + (n === 1 ? ' star' : ' stars') + '. ' + left + ' more to level ' + (level + 1) + '.' : 'Level 1. ' + left + ' stars to level 2.') + '</p></div>' +
        (n ? '' : '<p class="qs-dark">Every achievement adds a star to ' + esc(k.name) + '\u2019s sky.</p>') + '</div>';
    }
    if (!stageSel) stageSel = qsStageFor(m).id;
    $('#qs-hero', body).innerHTML = h;
    var row = $('.qs-badges', body), at = row ? row.scrollLeft : 0;
    $('#qs-stages', body).innerHTML = '<div class="qs-badges" role="group" aria-label="Ages">' + QS_STAGES.map(function(s){ return badge(s, k, m); }).join('') + '</div>';
    row = $('.qs-badges', body); row.scrollLeft = at; showPicked(row);
    var first = $('#qs-first', body);
    if (first) first.addEventListener('submit', function(e){
      e.preventDefault();
      var name = first.elements.name.value.trim(), birth = first.elements.birth.value;
      if (name && parseIso(birth)) addKid(name, birth);
    });
    $$('.qs-badge', body).forEach(function(b){
      b.addEventListener('click', function(){
        stageSel = b.dataset.stage;
        if (view !== 'ach') setView('ach'); else { drawHero(); drawMain(); }
        var now = $('.qs-badge[aria-pressed="true"]', body); if (now) now.focus({ preventScroll: true });   // the row was redrawn
      });
    });
  }

  /* ---------- one checkable achievement */
  function item(key, text, extra){
    var k = kid(), d = k && k.done[key];
    return '<li class="qs-item' + (d ? ' done' : '') + '"><label><input type="checkbox" data-k="' + esc(key) + '"' + (d ? ' checked' : '') + (k ? '' : ' disabled') + '>' +
      '<span class="qs-txt">' + text + '</span></label>' +
      (d ? '<span class="qs-when">Unlocked <input type="date" class="qs-date" data-dk="' + esc(key) + '" value="' + d + '" max="' + isoDate(today()) + '" aria-label="Date unlocked"></span>' : '') +
      (extra || '') + '</li>';
  }
  function bindItems(root){
    $$('input[data-k]', root).forEach(function(i){
      i.addEventListener('change', function(){
        var k = kid(); if (!k) return;
        var before = stageDoneMap(k);
        if (i.checked) k.done[i.dataset.k] = isoDate(today()); else delete k.done[i.dataset.k];
        save();
        if (i.checked){
          var after = stageDoneMap(k), earned = '';
          QS_STAGES.forEach(function(s){ if (after[s.id] > before[s.id]) earned = s.label + ': ' + after[s.id] + (after[s.id] === 1 ? ' star' : ' stars') + '!'; });
          toast(earned ? 'New star for ' + earned : pick(['Achievement unlocked!', 'Nice one!', 'Another one for the book!', 'Unlocked. Well done, you two.']));
        }
        drawHero(); drawMain();
      });
    });
    $$('input[data-dk]', root).forEach(function(i){
      i.addEventListener('change', function(){ var k = kid(); if (k && parseIso(i.value)){ k.done[i.dataset.dk] = i.value; save(); } });
    });
  }
  function stageDoneMap(k){ var o = {}; QS_STAGES.forEach(function(s){ var keys = stageItems(s.id); o[s.id] = stars(countDone(k, keys), keys.length); }); return o; }
  function pick(a){ return a[Math.floor(Math.random() * a.length)]; }

  /* ---------- achievements view */
  function drawAch(){
    var k = kid(), m = k ? qsMonths(k.birth) : null;
    var s = QS_STAGES.filter(function(x){ return x.id === stageSel; })[0] || QS_STAGES[0];
    var html = '<div class="qs-stagehead" style="--stage:' + s.color + '"><h4>' + s.label + ' <span>' + s.ages + '</span></h4>';
    if (k && m !== null && m < s.from) html += '<p class="qs-small">Coming up for ' + esc(k.name) + '. You can look ahead, and check things off whenever they happen.</p>';
    html += '</div>';
    var groups = MILESTONES.filter(function(g){ return QS_MS_STAGE[g.id] === s.id; });
    if (groups.length){
      html += '<h5 class="qs-sec">Milestones <a href="milestones.html">what to watch for</a></h5>';
      var nearest = null;
      if (m !== null) groups.forEach(function(g){ if (parseInt(g.id, 10) <= Math.max(m, parseInt(groups[0].id, 10))) nearest = g.id; });
      groups.forEach(function(g){
        var keys = [], lis = '';
        MS_DOMAINS.forEach(function(d){
          (g[d.id] || []).forEach(function(t, i){
            var key = 'ms:' + g.id + ':' + d.id + ':' + i; keys.push(key);
            lis += item(key, '<i class="qs-dom" style="background:' + d.color + '" title="' + esc(d.label) + '"></i>' + esc(t), msHelpHtml(g.id, d.id, i));
          });
        });
        var done = countDone(k, keys);
        html += '<details class="qs-group"' + (g.id === nearest || (!nearest && g === groups[0]) ? ' open' : '') + '><summary><span>By ' + g.label + '</span>' +
          '<span class="qs-count">' + done + ' of ' + keys.length + '</span></summary><ul class="qs-list">' + lis + '</ul>' + msCdcLink(g.id, g.label) + '</details>';
      });
      html += '<p class="qs-small">Each of these is something most children (at least 3 in 4) do by that age, so plenty of children do some of them later. ' +
        'Open How to help under any milestone for an everyday way to encourage it. ' +
        'Colors: <span class="qs-key"><i style="background:#B4467A"></i>social</span> <span class="qs-key"><i style="background:#2F7E98"></i>language</span> ' +
        '<span class="qs-key"><i style="background:#B26B12"></i>thinking</span> <span class="qs-key"><i style="background:#3F6B4F"></i>movement</span></p>';
    }
    var tasks = QS_TASKS.filter(function(t){ return t.stage === s.id; });
    html += '<h5 class="qs-sec">Parent to-dos</h5><ul class="qs-list">' + tasks.map(function(t){
      var soon = k && m !== null && Math.abs(m - t.at) <= 1 && !k.done['t:' + t.id];
      return item('t:' + t.id, esc(t.title) + (soon ? ' <span class="qs-soon">Around now</span>' : ''), '<a class="qs-more" href="' + t.href + '" aria-label="Read more: ' + esc(t.title) + '">Read more</a>');
    }).join('') + '</ul>';
    var qs = QS_QUESTS.filter(function(q){ return q.from < s.to && q.to > s.from; });
    if (qs.length){
      html += '<h5 class="qs-sec">Transition quests around this age</h5><div class="qs-qlinks">' + qs.map(function(q){
        var keys = questKeys(q), done = countDone(k, keys);
        return '<button type="button" class="kt-quest qs-qlink" data-q="' + q.id + '">' + qsIcon(q) + '<span class="kt-body"><strong>' + esc(q.title) + '</strong><span class="kt-next">Usually ' + esc(q.window) + '</span>' + stepBar(done, keys.length) + '</span></button>';
      }).join('') + '</div>';
    }
    if (!k) html += '<p class="qs-small qs-hint">Add a child above to start checking things off.</p>';
    $('#qs-main', body).innerHTML = html;
    bindItems($('#qs-main', body));
    $$('.qs-qlink', body).forEach(function(b){ b.addEventListener('click', function(){ openQuest = b.dataset.q; setView('quests'); var d = $('#quest-' + openQuest, body); if (d) d.scrollIntoView({ block: 'start' }); }); });
  }

  /* ---------- quests view */
  function stepBar(done, total, more){
    return '<span class="qs-prog"><span class="ms-progress"><span style="width:' + (total ? Math.round(100 * done / total) : 0) + '%"></span></span><span>' + done + ' of ' + total + ' steps' + (more || '') + '</span></span>';
  }
  function questStatus(q, m){
    if (m === null) return '';
    if (m < q.from - 2) return '<span class="qs-tag later">Coming up around ' + qsWhen(q.from) + '</span>';
    if (m <= q.to) return '<span class="qs-tag now">' + (q.cue || 'Good time now') + '</span>';
    return '';
  }
  function drawQuests(){
    var k = kid(), m = k ? qsMonths(k.birth) : null;
    var list = QS_QUESTS.slice();
    var focus = QS_STAGES.filter(function(x){ return x.id === stageSel; })[0];
    var html = '<p class="qs-small">Big steps, one small step at a time. Check off each step as you go; quests with a day-by-day log let you record each day and see the trend. ' +
      'Some days go backward, and that\'s normal.</p><div class="qs-quests">';
    html += list.map(function(q){
      var keys = questKeys(q), done = countDone(k, keys);
      var logs = k && k.logs[q.id] || [];
      var inFocus = focus && q.from < focus.to && q.to > focus.from;
      var open = openQuest ? openQuest === q.id : false;
      var h = '<details class="qs-quest' + (inFocus ? '' : ' dim') + '" id="quest-' + q.id + '"' + (open ? ' open' : '') + ' data-q="' + q.id + '">' +
        '<summary>' + qsIcon(q) + '<span class="qs-qhead"><span class="qs-qtitle">' + esc(q.title) + '</span>' + questStatus(q, m) +
        '<span class="qs-qmeta">Usually ' + esc(q.window) + '</span>' +
        stepBar(done, keys.length, logs.length ? ', ' + logs.length + ' ' + q.log.unit + (logs.length === 1 ? '' : 's') + ' logged' : '') + '</span></summary><div class="qs-qbody">';
      h += '<p>' + q.intro + '</p><div class="qs-qcols"><div>';
      h += '<ol class="qs-list qs-steps">' + q.steps.map(function(s, i){ return item('q:' + q.id + ':' + i, s); }).join('') + '</ol></div><div>';
      if (q.foods) h += foodsHtml(k);
      if (q.log) h += logHtml(q, k);
      if (q.tips && q.tips.length) h += '<div class="qs-tips"><strong>Tips</strong><ul>' + q.tips.map(function(t){ return '<li>' + t + '</li>'; }).join('') + '</ul></div>';
      h += '</div></div><p class="qs-small"><a href="' + q.href + '">' + esc(q.more) + '</a></p></div></details>';
      return h;
    }).join('') + '</div>';
    if (!k) html += '<p class="qs-small qs-hint">Add a child above to start a quest.</p>';
    $('#qs-main', body).innerHTML = html;
    var main = $('#qs-main', body);
    bindItems(main);
    $$('details.qs-quest', main).forEach(function(d){
      d.addEventListener('toggle', function(){ if (d.open){ openQuest = d.dataset.q; var q = questById(openQuest); if (q && q.log) drawLogChart(q); } });
      if (d.open){ var q = questById(d.dataset.q); if (q && q.log) drawLogChart(q); }
    });
    bindFoods(main); bindLogs(main);
  }
  function questById(id){ return QS_QUESTS.filter(function(q){ return q.id === id; })[0]; }

  /* ---------- food passport (solids quest) */
  function foodsHtml(k){
    var foods = k ? k.foods : [];
    return '<div class="qs-foods"><h5 class="qs-sec">Food passport <span class="qs-count">' + foods.length + ' food' + (foods.length === 1 ? '' : 's') + ' tried</span></h5>' +
      '<p class="qs-small">Add each new food the first time your baby tries it. Each one is an achievement.</p>' +
      '<form class="qs-addfood" id="qs-addfood"><input type="text" id="qs-food" maxlength="40" placeholder="e.g. avocado" aria-label="New food"' + (k ? '' : ' disabled') + '>' +
      '<button type="submit" class="qs-btn"' + (k ? '' : ' disabled') + '>Add</button></form>' +
      (foods.length ? '<ul class="qs-stamps">' + foods.map(function(f, i){
        return '<li><span>' + esc(f.n) + '</span><small>' + esc(shortDate(parseIso(f.d))) + '</small><button type="button" data-food="' + i + '" aria-label="Remove ' + esc(f.n) + '">&times;</button></li>';
      }).join('') + '</ul>' : '') +
      '<h5 class="qs-sec">Common allergens tried</h5><ul class="qs-list qs-allergens">' +
      QS_ALLERGENS.map(function(a, i){ return item('al:' + i, esc(a)); }).join('') + '</ul></div>';
  }
  function bindFoods(root){
    var f = $('#qs-addfood', root); if (!f) return;
    f.addEventListener('submit', function(e){
      e.preventDefault();
      var k = kid(), inp = $('#qs-food', f), n = inp.value.trim(); if (!k || !n) return;
      if (k.foods.some(function(x){ return x.n.toLowerCase() === n.toLowerCase(); })){ toast(n + ' is already in the passport.'); return; }
      k.foods.push({ n: n, d: isoDate(today()) }); save();
      toast(k.foods.length === 1 ? 'First food! ' + n + ' is stamped.' : n + ' stamped. That\'s ' + k.foods.length + ' foods!');
      drawHero(); drawMain(); var i2 = $('#qs-food', body); if (i2) i2.focus();
    });
    $$('[data-food]', root).forEach(function(b){ b.addEventListener('click', function(){ var k = kid(); k.foods.splice(+b.dataset.food, 1); save(); drawHero(); drawMain(); }); });
  }

  /* ---------- day-by-day log */
  function logHtml(q, k){
    var L = q.log, logs = (k && k.logs[q.id] || []).slice().sort(function(a, b){ return a.d < b.d ? -1 : 1; });
    var todayIso = isoDate(today()), todayEntry = logs.filter(function(e){ return e.d === todayIso; })[0];
    var n = todayEntry ? logs.indexOf(todayEntry) + 1 : logs.length + 1;
    var Ucap = L.unit.charAt(0).toUpperCase() + L.unit.slice(1);
    var h = '<div class="qs-log"><h5 class="qs-sec">' + Ucap + ' by ' + L.unit + '</h5>';
    if (L.plan) h += '<div class="qs-plan">' + L.plan(n) + '</div>';
    if (logs.length){
      h += '<ol class="qs-days" aria-label="' + Ucap + 's logged">' + logs.map(function(e, i){
        var cmp = i ? compare(L, logs[i - 1], e) : 0;
        return '<li class="' + (cmp > 0 ? 'up' : cmp < 0 ? 'down' : '') + '" title="' + esc(niceDate(parseIso(e.d))) + '">' + Ucap + ' ' + (i + 1) + '<span>' + (cmp > 0 ? '&#9650; better' : cmp < 0 ? 'tough one' : '&#10003;') + '</span></li>';
      }).join('') + '</ol>';
      h += '<div class="chart qs-chart" id="qs-chart-' + q.id + '"></div>';
      h += '<p class="qs-trend" aria-live="polite">' + trend(L, logs) + '</p>';
    }
    h += '<form class="qs-logform" data-logq="' + q.id + '"><div class="field-row">' +
      '<label class="field">' + Ucap + '<input type="date" name="d" value="' + todayIso + '" max="' + todayIso + '"></label>' +
      L.measures.map(function(me){
        var v = todayEntry && todayEntry.m[me.id] != null ? todayEntry.m[me.id] : '';
        return '<label class="field">' + esc(me.label) + '<input type="number" name="' + me.id + '" min="0" max="' + (me.max || 999) + '" step="1" inputmode="numeric" value="' + v + '"></label>';
      }).join('') +
      '<label class="field qs-note">Note (optional)<input type="text" name="note" maxlength="200" value="' + esc(todayEntry ? todayEntry.note : '') + '"></label>' +
      '<button type="submit" class="qs-btn"' + (k ? '' : ' disabled') + '>' + (todayEntry ? 'Update ' + L.unit + ' ' + n : 'Log ' + L.unit + ' ' + n) + '</button></div></form>';
    if (logs.length) h += '<p class="qs-small"><button type="button" class="link-btn qs-danger" data-reset="' + q.id + '">Start this log over</button></p>';
    return h + '</div>';
  }
  function compare(L, a, b){
    // +1 if b is better than a on the first measure both days have, -1 if worse.
    for (var i = 0; i < L.measures.length; i++){
      var me = L.measures[i], x = a.m[me.id], y = b.m[me.id];
      if (x == null || y == null || x === y) continue;
      return (me.better === 'lower' ? y < x : y > x) ? 1 : -1;
    }
    return 0;
  }
  function trend(L, logs){
    var last = logs[logs.length - 1], prev = logs[logs.length - 2], n = logs.length;
    var better = 0; for (var i = 1; i < n; i++) if (compare(L, logs[i - 1], logs[i]) > 0) better++;
    if (n === 1) return 'Day one is the hardest part, and it\'s done. Log tomorrow to see the trend.'.replace('Day', L.unit === 'night' ? 'Night' : 'Day');
    var c = compare(L, prev, last), me = L.measures[0];
    var s = c > 0 ? 'Better than the ' + L.unit + ' before' + (last.m[me.id] != null && prev.m[me.id] != null ? ' (' + me.label.toLowerCase() + ': ' + prev.m[me.id] + ' &rarr; ' + last.m[me.id] + ')' : '') + '. ' :
      c < 0 ? 'A tougher ' + L.unit + ' than the one before. That happens to almost everyone; what matters is staying consistent. ' : 'About the same as the ' + L.unit + ' before. ';
    s += better + ' of ' + (n - 1) + ' ' + L.unit + 's improved on the one before.';
    if (L.done && L.done(last)) s += ' ' + L.doneMsg;
    return s;
  }
  function drawLogChart(q){
    var k = kid(), host = $('#qs-chart-' + q.id, body); if (!k || !host) return;
    var L = q.log, logs = (k.logs[q.id] || []).slice().sort(function(a, b){ return a.d < b.d ? -1 : 1; });
    var me = L.measures[0];
    var pts = logs.map(function(e){ return e.m[me.id]; });
    if (!pts.some(function(v){ return v != null; })){ host.innerHTML = ''; return; }
    chartInto(host, 280, function(W){
      var top = 40, hgt = 120, x0 = 34, x1 = W - 8, max = Math.max.apply(null, pts.filter(function(v){ return v != null; }).concat([1]));
      var bw = Math.min(46, (x1 - x0) / Math.max(pts.length, 1) - 6), s = '';
      s += '<text x="' + x0 + '" y="12" font-size="12" fill="#5C6580">' + esc(me.label) + (me.better === 'lower' ? ' (lower is better)' : ' (higher is better)') + '</text>';
      s += '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + (top + hgt) + '" y2="' + (top + hgt) + '" stroke="#C6CBE0"/>';
      pts.forEach(function(v, i){
        var cx = x0 + (i + 0.5) * (x1 - x0) / pts.length;
        var cmp = i ? compare(L, logs[i - 1], logs[i]) : 0;
        var col = cmp > 0 ? '#3F8A57' : cmp < 0 ? '#D69A3A' : '#8FA596';
        if (v != null){
          var bh = Math.max(2, hgt * v / max);
          s += '<rect x="' + (cx - bw / 2) + '" y="' + (top + hgt - bh) + '" width="' + bw + '" height="' + bh + '" rx="4" fill="' + col + '"/>';
          s += '<text x="' + cx + '" y="' + (top + hgt - bh - 5) + '" font-size="12" font-weight="600" text-anchor="middle" fill="#1E2A4A">' + v + '</text>';
        }
        if (pts.length <= 16 || i % 2 === 0) s += '<text x="' + cx + '" y="' + (top + hgt + 16) + '" font-size="11.5" text-anchor="middle" fill="#5C6580">' + (i + 1) + '</text>';
      });
      s += '<text x="' + x0 + '" y="' + (top + hgt + 32) + '" font-size="11.5" fill="#5C6580">' + L.unit + ' &rarr;</text>';
      return svg(W, top + hgt + 38, s, me.label + ' by ' + L.unit);
    });
  }
  function bindLogs(root){
    $$('form[data-logq]', root).forEach(function(f){
      f.addEventListener('submit', function(e){
        e.preventDefault();
        var k = kid(); if (!k) return;
        var q = questById(f.dataset.logq), L = q.log, d = f.elements.d.value;
        if (!parseIso(d)) return;
        var m = {}, any = false;
        L.measures.forEach(function(me){ var v = f.elements[me.id].value; if (v !== ''){ m[me.id] = Math.max(0, Math.round(Number(v))); any = true; } });
        var logs = k.logs[q.id] = k.logs[q.id] || [];
        var existing = logs.filter(function(x){ return x.d === d; })[0];
        var entry = { d: d, m: m, note: f.elements.note.value.trim().slice(0, 200) };
        if (existing) logs[logs.indexOf(existing)] = entry; else logs.push(entry);
        logs.sort(function(a, b){ return a.d < b.d ? -1 : 1; });
        save();
        var i = logs.indexOf(entry), cmp = i ? compare(L, logs[i - 1], entry) : 0;
        toast(existing ? 'Updated.' : (L.unit === 'night' ? 'Night ' : 'Day ') + (i + 1) + ' logged! ' + (cmp > 0 ? 'Better than the last one.' : cmp < 0 ? 'Tomorrow is a new try.' : any ? 'Keep going.' : ''));
        drawHero(); drawMain();
      });
    });
    $$('[data-reset]', root).forEach(function(b){
      b.addEventListener('click', function(){
        if (armed !== 'reset:' + b.dataset.reset){ armed = 'reset:' + b.dataset.reset; b.textContent = 'Tap again to clear every entry in this log'; return; }
        armed = ''; var k = kid(); delete k.logs[b.dataset.reset]; save(); drawHero(); drawMain();
      });
    });
  }

  /* ---------- views and data */
  function drawMain(){ if (view === 'ach') drawAch(); else drawQuests(); }
  function setView(v){
    view = v;
    $$('.qs-tabs .seg button', body).forEach(function(x){ x.setAttribute('aria-pressed', String(x.dataset.v === v)); });
    drawHero(); drawMain();
  }
  function drawAll(){ drawKids(); drawHero(); drawMain(); }
  bindSeg($('.qs-tabs', body), function(v){ openQuest = ''; setView(v); });

  $('#qs-export', body).addEventListener('click', function(){
    if (!NK) return;
    NK.download();
    $('#qs-datamsg', body).textContent = 'Backup saved to your downloads. It has your children, their quests and places, and your reading.';
  });
  $('#qs-import', body).addEventListener('change', function(e){
    var file = e.target.files && e.target.files[0], msg = $('#qs-datamsg', body);
    if (!file || !NK) return;
    var r = new FileReader();
    r.onload = function(){
      var raw; try { raw = JSON.parse(r.result); } catch (x) { msg.textContent = 'That file isn\'t a backup from this site.'; return; }
      var res = NK.restore(raw);
      if (!res.kids && !res.read){ msg.textContent = 'Nothing to restore in that file.'; return; }
      st = NK.load(); stageSel = ''; drawAll();
      msg.textContent = 'Restored ' + (res.kids ? res.kids + (res.kids === 1 ? ' child' : ' children') : '') +
        (res.kids && res.read ? ' and ' : '') + (res.read ? res.read + (res.read === 1 ? ' read article' : ' read articles') : '') + ' from the file.';
    };
    r.readAsText(file);
    e.target.value = '';
  });
  // Ticks made elsewhere (the Today list, an article, the map, another tab).
  if (NK) NK.on(function(source){ if (source !== 'quests' && !editing){ st = NK.load(); drawAll(); } });
  // Links like #quest-potty open that quest.
  window.addEventListener('hashchange', function(){
    if (location.hash.indexOf('#quest-') !== 0) return;
    openQuest = location.hash.slice(7); setView('quests');
    var d = $('#quest-' + openQuest, body); if (d) d.scrollIntoView({ block: 'start' });
  });

  drawAll();
};

/* ================================================= quests across the site
   The quests tool lives on My kids (my-kids.html). These bits bring the
   current child into the rest of the guide: a quest box on the articles the
   quests and to-dos point to, "Quests for this age" chips on the hub, and the
   Today list and places explored on My kids. All read and write the same
   saved data (kids.js), so a tick anywhere counts in the game. */
function qsQuestKeys(q){
  var keys = q.steps.map(function(s, i){ return 'q:' + q.id + ':' + i; });
  if (q.foods) QS_ALLERGENS.forEach(function(a, i){ keys.push('al:' + i); });
  return keys;
}
function qsDoneOf(k, keys){ return keys.filter(function(key){ return k && k.done[key]; }).length; }
function qsToast(msg){
  var t = document.getElementById('kidToast');
  if (!t){ t = document.createElement('div'); t.className = 'qs-toast'; t.id = 'kidToast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); document.body.appendChild(t); }
  t.textContent = msg; t.classList.remove('on'); void t.offsetWidth; t.classList.add('on');
  clearTimeout(t._h); t._h = setTimeout(function(){ t.classList.remove('on'); }, 2600);
}
function qsCheck(k, key, text, extra){
  var d = k && k.done[key];
  return '<li class="qs-item' + (d ? ' done' : '') + '"><label><input type="checkbox" data-kk="' + esc(key) + '"' + (d ? ' checked' : '') + '>' +
    '<span class="qs-txt">' + text + '</span></label>' + (extra || '') + '</li>';
}
// Ticks in any of these lists save straight away and say so.
function qsBindChecks(root, source, after){
  $$('input[data-kk]', root).forEach(function(i){
    i.addEventListener('change', function(){
      if (!NK) return;
      var st = NK.load(), k = NK.current(st); if (!k) return;
      var before = NK.level(k);
      if (i.checked) k.done[i.dataset.kk] = isoDate(today()); else delete k.done[i.dataset.kk];
      NK.save(st, source);
      if (i.checked){
        var lv = NK.level(k);
        qsToast(lv > before ? k.name + ' reached level ' + lv + '!' : 'Achievement unlocked for ' + k.name + '!');
      }
      if (after) after();
    });
  });
}
function qsKidSwitch(st, source, redraw){
  if (st.kids.length < 2) return '';
  return '<span class="kb-kids" role="group" aria-label="Child">' + st.kids.map(function(k){
    return '<button type="button" class="kb-kid" data-kb="' + esc(k.id) + '" aria-pressed="' + (k.id === st.cur) + '">' + esc(k.name) + '</button>';
  }).join('') + '</span>';
}
function qsBindSwitch(root, source, redraw){
  $$('[data-kb]', root).forEach(function(b){
    b.addEventListener('click', function(e){ e.preventDefault(); NK.setCurrent(b.dataset.kb, source); redraw(); });
  });
}
function qsPageFor(path){ return (path || '').split('#')[0]; }

/* ---------- the quest box on an article */
function initKidBox(){
  var box = document.getElementById('kidBox');
  var mark = document.getElementById('readMark');
  if (!box || !NK || !mark) return;
  var page = mark.dataset.slug + '.html';
  var quests = QS_QUESTS.filter(function(q){ return qsPageFor(q.href) === page; });
  var tasks = QS_TASKS.filter(function(t){ return qsPageFor(t.href) === page; });
  if (!quests.length && !tasks.length) return;
  var wasOpen = false;
  function draw(){
    var st = NK.load(), k = NK.current(st), m = k ? qsMonths(k.birth) : null;
    if (!k || m === null){ box.hidden = true; box.innerHTML = ''; return; }
    var qs = quests.filter(function(q){ return (m >= q.from - 3 && m <= q.to + 6) || qsDoneOf(k, qsQuestKeys(q)) > 0; });
    var ts = tasks.filter(function(t){ return (t.at >= m - 6 && t.at <= m + 12) || (k.done['t:' + t.id] && t.at >= m - 24 && t.at <= m + 12); });
    if (!qs.length && !ts.length){ box.hidden = true; box.innerHTML = ''; return; }
    var keys = [];
    qs.forEach(function(q){ keys = keys.concat(qsQuestKeys(q).filter(function(x){ return x.indexOf('al:') < 0; })); });
    ts.forEach(function(t){ keys.push('t:' + t.id); });
    var done = qsDoneOf(k, keys);
    var what = qs.length ? qs.map(function(q){ return q.title; }).join(' and ') : (ts.length === 1 ? 'a to-do' : ts.length + ' to-dos');
    var html = '<details class="kb"' + (wasOpen ? ' open' : '') + '><summary>' +
      '<span class="kb-dot" aria-hidden="true">' + esc(k.name.charAt(0).toUpperCase()) + '</span>' +
      '<span class="kb-sum"><span class="kb-h">' + esc(k.name) + '&rsquo;s quest' + (qs.length || ts.length > 1 ? 's' : '') + ' on this page</span>' +
      '<span class="kb-sub">' + esc(what) + ' &middot; ' + done + ' of ' + keys.length + ' done</span></span>' +
      '<span class="ms-progress kb-bar"><span style="width:' + (keys.length ? Math.round(100 * done / keys.length) : 0) + '%"></span></span></summary><div class="kb-body">';
    html += qsKidSwitch(st);
    qs.forEach(function(q){
      html += '<h3 class="kb-qh">' + esc(q.title) + ' <span>usually ' + esc(q.window) + '</span></h3>' +
        '<ol class="qs-list qs-steps">' + q.steps.map(function(s, i){ return qsCheck(k, 'q:' + q.id + ':' + i, s); }).join('') + '</ol>' +
        '<p class="qs-small"><a href="my-kids.html#quest-' + q.id + '">' + (q.log || q.foods ? 'Open the full quest, with its day-by-day log, on My kids' : 'Open this quest on My kids') + '</a></p>';
    });
    if (ts.length){
      html += '<h3 class="kb-qh">To-dos for ' + esc(k.name) + '&rsquo;s age</h3><ul class="qs-list">' + ts.map(function(t){
        var soon = Math.abs(m - t.at) <= 1 && !k.done['t:' + t.id];
        return qsCheck(k, 't:' + t.id, esc(t.title) + (soon ? ' <span class="qs-soon">Around now</span>' : ''));
      }).join('') + '</ul>';
    }
    html += '<p class="kb-foot">Each tick counts toward ' + esc(k.name) + '&rsquo;s level on <a href="my-kids.html">My kids</a>. Saved only on this device.</p></div></details>';
    box.innerHTML = html; box.hidden = false;
    var d = $('details', box); d.addEventListener('toggle', function(){ wasOpen = d.open; });
    qsBindChecks(box, 'kidbox', draw);
    qsBindSwitch(box, 'kidbox', draw);
  }
  draw();
  NK.on(function(source){ if (source !== 'kidbox') draw(); });
}

/* ---------- "Quests for this age" on the hub's age panels */
function initQuestChips(){
  var slots = $$('.group-quests[data-stage]');
  if (!slots.length) return;
  function draw(){
    var k = NK ? NK.current() : null;
    slots.forEach(function(el){
      var s = QS_STAGES.filter(function(x){ return x.id === el.dataset.stage; })[0];
      if (!s){ el.hidden = true; return; }
      var qs = QS_QUESTS.filter(function(q){ return q.from < s.to && q.to > s.from; });
      var tasks = QS_TASKS.filter(function(t){ return t.stage === s.id; });
      var tdone = k ? tasks.filter(function(t){ return k.done['t:' + t.id]; }).length : 0;
      var html = '<h3 class="sub-h">Quests for this age</h3><ul class="tool-chips quest-chips">';
      html += qs.map(function(q){
        var keys = qsQuestKeys(q), n = qsDoneOf(k, keys);
        return '<li><a href="my-kids.html?stage=' + s.id + '#quest-' + q.id + '"><span class="ic" aria-hidden="true"><svg viewBox="0 0 24 24">' + q.icon + '</svg></span>' + esc(q.title) +
          (k ? '<span class="qc-n">' + n + '/' + keys.length + '</span>' : '') + '</a></li>';
      }).join('');
      html += '<li><a href="my-kids.html?stage=' + s.id + '"><span class="ic" aria-hidden="true">' + TOOL_ICON_QUEST + '</span>' + esc(s.label) + ' achievements' +
        (k ? '<span class="qc-n">' + tdone + '/' + tasks.length + ' to-dos</span>' : '') + '</a></li>';
      html += '</ul>';
      el.innerHTML = html; el.hidden = false;
    });
  }
  draw();
  if (NK) NK.on(draw);
}
var TOOL_ICON_QUEST = "<svg viewBox='0 0 24 24'><path d='M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4'/></svg>";

/* ---------- My kids: Today and places explored */
function initKidsPage(){
  var todayEl = document.getElementById('kidsToday'), exEl = document.getElementById('kidsExplore');
  if (!NK || (!todayEl && !exEl)) return;
  function drawToday(){
    if (!todayEl) return;
    var st = NK.load(), k = NK.current(st), m = k ? qsMonths(k.birth) : null;
    if (!k || m === null || m < 0){ todayEl.hidden = true; todayEl.innerHTML = ''; return; }
    var soon = QS_TASKS.filter(function(t){ return Math.abs(m - t.at) <= 1 && !k.done['t:' + t.id]; }).slice(0, 4);
    var active = QS_QUESTS.filter(function(q){
      var keys = qsQuestKeys(q), n = qsDoneOf(k, keys);
      return n < keys.length && ((m >= q.from - 1 && m <= q.to) || n > 0);
    });
    var html = '<h3 class="kt-h">Today for ' + esc(k.name) + '</h3>';
    if (!soon.length && !active.length){
      html += '<p class="kt-none">Nothing is due around now. Look ahead in the ages below, or find somewhere to go on the <a href="../index.html">map</a>.</p>';
    } else {
      html += '<ul class="kt-list">' + soon.map(function(t){
        return qsCheck(k, 't:' + t.id, '<span class="kt-tag">Around now</span>' + esc(t.title), '<a class="qs-more" href="' + t.href + '" aria-label="Read more: ' + esc(t.title) + '">Read more</a>');
      }).join('') + active.map(function(q){
        var keys = qsQuestKeys(q), n = qsDoneOf(k, keys), next = '';
        for (var i = 0; i < q.steps.length; i++) if (!k.done['q:' + q.id + ':' + i]){ next = q.steps[i]; break; }
        return '<li><a class="kt-quest" href="#quest-' + q.id + '">' + qsIcon(q) + '<span class="kt-body"><span class="kt-tag">' + (n ? 'Quest, ' + n + ' of ' + keys.length + ' steps' : 'Quest to start') + '</span><strong>' + esc(q.title) + '</strong>' +
          (next ? '<span class="kt-next">Next: ' + esc(next.replace(/<[^>]+>/g, '')) + '</span>' : '') +
          (n ? '<span class="ms-progress"><span style="width:' + Math.round(100 * n / keys.length) + '%"></span></span>' : '') + '</span></a></li>';
      }).join('') + '</ul>';
    }
    todayEl.innerHTML = html; todayEl.hidden = false;
    qsBindChecks(todayEl, 'today', drawToday);
  }
  function drawExplore(){
    if (!exEl) return;
    var k = NK.current();
    if (!k){ exEl.hidden = true; exEl.innerHTML = ''; return; }
    var ex = NK.explorer(k), ids = Object.keys(k.visits || {});
    var got = ex.filter(function(e){ return e.n > 0; }).length;
    var html = '<h2 class="hub-h">Places explored with ' + esc(k.name) + '</h2>' +
      '<p class="kx-lead">' + (ids.length ? ids.length + (ids.length === 1 ? ' place' : ' places') + ' so far, ' + got + ' of ' + ex.length + ' explorer badges. ' :
        'Tap <strong>Been here with ' + esc(k.name) + '</strong> on a place on the map to earn explorer badges. ') +
      'Each place counts as an achievement. <a href="../index.html">Open the map</a></p>';
    html += '<ul class="kx-badges">' + ex.map(function(e){
      var stars = ''; for (var i = 0; i < 3; i++) stars += '<span class="' + (i < e.stars ? 'on' : '') + '">&#9733;</span>';
      return '<li class="kx-badge' + (e.n ? ' done' : '') + '" aria-label="' + esc(e.label + ': ' + e.n + (e.n === 1 ? ' place' : ' places')) + '">' +
        '<span class="ic" style="--c:' + e.k + '" aria-hidden="true"><svg viewBox="0 0 24 24">' + e.i + '</svg></span>' +
        '<span class="kx-name">' + esc(e.label) + '</span><span class="qs-stars">' + stars + '</span>' +
        '<span class="qs-badge-n">' + (e.n ? e.n + (e.n === 1 ? ' place' : ' places') : esc(e.c)) + '</span></li>';
    }).join('') + '</ul>';
    if (ids.length){
      ids.sort(function(a, b){ return k.visits[a].d < k.visits[b].d ? 1 : -1; });
      html += '<details class="kx-list"><summary>Places you&rsquo;ve been</summary><ul>' + ids.map(function(id){
        var v = k.visits[id], d = parseIso(v.d);
        return '<li><a href="../index.html#place=' + encodeURIComponent(id) + '">' + esc(v.n || id) + '</a> <span>' + esc(v.c) + ' &middot; ' + (d ? shortDate(d) : '') + '</span></li>';
      }).join('') + '</ul></details>';
    }
    exEl.innerHTML = html; exEl.hidden = false;
  }
  drawToday(); drawExplore();
  NK.on(function(source){ if (source !== 'today') drawToday(); drawExplore(); });
}

/* The game used to sit inside the quests article; old links to it go to My kids. */
function forwardOldQuestLinks(){
  if (!/\/growing-up-quests(\.html)?$/.test(location.pathname)) return;
  var hsh = location.hash;
  if (hsh === '#tool-quests' || hsh.indexOf('#quest-') === 0) location.replace('my-kids.html' + location.search + (hsh === '#tool-quests' ? '' : hsh));
}

document.addEventListener('DOMContentLoaded', function(){
  forwardOldQuestLinks();
  try { initKidBox(); } catch (e) { if (window.console) console.error('kid box', e); }
  try { initQuestChips(); } catch (e) { if (window.console) console.error('quest chips', e); }
  try { initKidsPage(); } catch (e) { if (window.console) console.error('my kids', e); }
});

})();

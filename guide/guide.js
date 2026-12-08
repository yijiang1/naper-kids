/* Naper Kids parenting guide: hub filtering + search, article table of
   contents, and the interactive tools. Hand-written, no dependencies. Every
   number a tool uses is cited in the article that hosts it; keep the two in
   step when guidance changes. */
(function(){
'use strict';

function $(sel, root){ return (root || document).querySelector(sel); }
function $$(sel, root){ return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function h(tag, attrs, html){
  var el = document.createElement(tag);
  if (attrs) Object.keys(attrs).forEach(function(k){ el.setAttribute(k, attrs[k]); });
  if (html != null) el.innerHTML = html;
  return el;
}
function store(key, val){
  try {
    if (val === undefined) return JSON.parse(localStorage.getItem(key) || 'null');
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) { return null; }
}

/* ------------------------------------------------------------ search */
var INDEX = window.GUIDE_INDEX || [];
function norm(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
function stem(w){ return w.length > 4 ? w.replace(/(ing|ies|es|s)$/, '') : w; }
var SYNONYMS = {
  pregnant: 'pregnancy', expecting: 'pregnancy', shot: 'vaccine', shots: 'vaccine', vaccination: 'vaccine',
  immunization: 'vaccine', nap: 'sleep', naps: 'sleep', potty: 'toilet', tantrum: 'tantrums',
  carseat: 'car seat', booster: 'car seat', formula: 'formula', nursing: 'breastfeeding', breastfeed: 'breastfeeding',
  kinder: 'kindergarten', k: 'kindergarten', phone: 'social media', instagram: 'social media', tiktok: 'social media',
  suicide: 'mental health', depression: 'mental health', anxiety: 'mental health', teeth: 'teeth', tooth: 'teeth',
  temperature: 'fever', choke: 'choking', drowning: 'water', pool: 'water', license: 'driving', permit: 'driving'
};
function tokens(q){
  return norm(q).split(/[^a-z0-9]+/).filter(Boolean).map(function(w){ return SYNONYMS[w] || w; })
    .join(' ').split(' ').filter(function(w){ return w.length > 1 || /\d/.test(w); }).map(stem);
}
function search(q){
  var toks = tokens(q);
  if (!toks.length) return [];
  var out = [];
  INDEX.forEach(function(r){
    var f = { t: norm(r.t), k: norm(r.k), h: norm(r.h), d: norm(r.d), x: norm(r.x) };
    var score = 0, all = true;
    toks.forEach(function(w){
      var s = 0;
      if (f.t.indexOf(w) >= 0) s += 12;
      if (f.k.indexOf(w) >= 0) s += 8;
      if (f.h.indexOf(w) >= 0) s += 5;
      if (f.d.indexOf(w) >= 0) s += 4;
      if (f.x.indexOf(w) >= 0) s += 1 + Math.min(3, f.x.split(w).length - 2);
      if (!s) all = false;
      score += s;
    });
    if (all) out.push({ r: r, score: score });
  });
  out.sort(function(a, b){ return b.score - a.score; });
  return out.map(function(o){ return o.r; });
}
function mark(text, q){
  var toks = tokens(q).filter(function(w){ return w.length > 2; });
  var safe = esc(text);
  if (!toks.length) return safe;
  var re = new RegExp('(' + toks.map(function(w){ return w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')', 'gi');
  return safe.replace(re, '<mark>$1</mark>');
}

/* ------------------------------------------------------------ hub */
function initHub(){
  var input = $('#hubSearch');
  if (!input) return;
  var state = { stage: '', topic: '', q: '' };
  var params = new URLSearchParams(location.search);
  state.q = params.get('q') || '';
  function readHash(){
    var hp = new URLSearchParams(location.hash.replace(/^#/, ''));
    state.stage = hp.get('stage') || '';
    state.topic = hp.get('topic') || '';
  }
  readHash();
  input.value = state.q;

  function writeHash(){
    var hp = new URLSearchParams();
    if (state.stage) hp.set('stage', state.stage);
    if (state.topic) hp.set('topic', state.topic);
    var hs = hp.toString();
    var url = location.pathname + (state.q ? '?q=' + encodeURIComponent(state.q) : '') + (hs ? '#' + hs : '');
    history.replaceState(null, '', url);
  }

  function render(){
    $$('.stage-btn').forEach(function(b){ b.setAttribute('aria-pressed', String(b.dataset.stage === state.stage)); });
    var tl = $('#stageList'); if (tl) tl.classList.toggle('picked', !!state.stage);
    $$('.topic-btn').forEach(function(b){ b.setAttribute('aria-pressed', String(b.dataset.topic === state.topic)); });
    var count = 0;
    var searching = state.q.trim().length > 0;
    $('#searchResults').hidden = !searching;
    if (searching){
      $$('.stage-group').forEach(function(g){ g.hidden = true; });
      var res = search(state.q).filter(function(r){
        return (!state.stage || r.st.indexOf(state.stage) >= 0) && (!state.topic || r.tp.indexOf(state.topic) >= 0);
      });
      count = res.length;
      $('#searchList').innerHTML = res.map(function(r){
        return '<li class="card" style="--stage:' + esc(r.c) + '"><a href="' + esc(r.s) + '.html">' +
          '<span class="card-kicker">' + esc(r.sl) + '</span>' +
          '<span class="card-title">' + mark(r.t, state.q) + '</span>' +
          '<span class="card-sum">' + mark(r.d, state.q) + '</span>' +
          '<span class="card-foot">' + esc(r.tl) + (r.i ? '<span class="badge-tool">Interactive</span>' : '') + '</span></a></li>';
      }).join('');
      $('#hubCount').textContent = count + (count === 1 ? ' article' : ' articles') + ' match "' + state.q.trim() + '"' +
        (state.stage || state.topic ? ' with the filters below' : '');
    } else {
      $$('.stage-group').forEach(function(g){
        var showGroup = !state.stage || g.dataset.group === state.stage;
        var visible = 0;
        // Each group has up to two sets ("Mostly for this age", "Across many
        // ages"); a set with nothing left to show drops its heading too.
        $$('.card-set', g).forEach(function(set){
          var inSet = 0;
          $$('.card', set).forEach(function(c){
            var ok = showGroup && (!state.topic || c.dataset.topics.split(' ').indexOf(state.topic) >= 0) &&
              (state.stage || !c.dataset.secondary);
            c.hidden = !ok;
            if (ok) inSet++;
          });
          set.hidden = !inSet;
          visible += inSet;
        });
        g.hidden = !visible;
        count += visible;
      });
      $('#hubCount').textContent = (state.stage || state.topic) ? count + (count === 1 ? ' article' : ' articles') : '';
    }
    $('#noResults').hidden = count > 0;
    // One age picked: its group is a panel with that age's tools, so the
    // full tool list further down would only repeat them.
    $('#results').classList.toggle('one-stage', !!state.stage && !searching);
    var strip = $('#toolsStrip');
    if (strip) strip.hidden = !!state.stage && !searching;
    renderTools();
  }

  // Tools follow the age filter: show only the ones for that age, and link
  // with ?stage= so the tool opens set to that age where it can.
  function renderTools(){
    var shown = 0, items = $$('.tool-grid li');
    items.forEach(function(li){
      var ok = !state.stage || (li.dataset.stages || '').split(' ').indexOf(state.stage) >= 0;
      li.hidden = !ok;
      if (ok) shown++;
      var a = li.querySelector('a');
      if (a && a.dataset.page) a.href = a.dataset.page + (state.stage ? '?stage=' + state.stage : '') + '#tool-' + a.dataset.toolLink;
    });
    var note = $('#toolsNote');
    if (!note) return;
    if (state.stage){
      var btn = $('.stage-btn[data-stage="' + state.stage + '"]');
      var label = btn ? btn.dataset.label : '';
      note.innerHTML = 'Showing ' + shown + ' of ' + items.length + ' tools for ' + esc(label) + '. <button type="button" class="link-btn" id="toolsAll">Show all ages</button>';
      note.hidden = false;
      $('#toolsAll').addEventListener('click', function(){ state.stage = ''; writeHash(); render(); });
    } else { note.hidden = true; note.innerHTML = ''; }
  }

  $$('.stage-btn').forEach(function(b){
    b.addEventListener('click', function(){
      state.stage = state.stage === b.dataset.stage ? '' : b.dataset.stage;
      writeHash(); render();
      if (state.stage && !state.q) { var g = $('.stage-group[data-group="' + state.stage + '"]'); if (g && window.innerWidth < 900) g.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
  });
  // The "<- Baby  Preschool ->" steps in a stage panel walk the timeline.
  $$('.step-btn').forEach(function(b){
    b.addEventListener('click', function(){
      state.stage = b.dataset.go;
      writeHash(); render();
      var g = $('.stage-group[data-group="' + state.stage + '"]');
      if (g && g.getBoundingClientRect().top < 0) g.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
  initAgeFinder(function(stage){
    state.stage = stage;
    writeHash(); render();
  });
  $$('.topic-btn').forEach(function(b){
    b.addEventListener('click', function(){ state.topic = b.dataset.topic; writeHash(); render(); });
  });
  var t;
  input.addEventListener('input', function(){
    clearTimeout(t);
    t = setTimeout(function(){ state.q = input.value; writeHash(); render(); }, 120);
  });
  window.addEventListener('hashchange', function(){ readHash(); render(); });
  render();
  if (state.q) input.focus();
}

/* A birthday (or due date) picks the age on the timeline. The date only lives
   in the box: it isn't saved or put in the address. */
function initAgeFinder(pick){
  var input = $('#kidDate'), out = $('#kidDateOut');
  if (!input || !out) return;
  input.addEventListener('change', function(){
    if (!input.value){ out.textContent = ''; return; }
    var p = input.value.split('-').map(Number);
    var born = new Date(p[0], p[1] - 1, p[2]);
    var now = new Date(); now.setHours(0, 0, 0, 0);
    if (isNaN(born.getTime())) { out.textContent = ''; return; }
    if (born > now){
      var weeksLeft = Math.round((born - now) / 6048e5);
      if (weeksLeft > 42){ out.textContent = 'That date is more than 9 months away.'; return; }
      out.textContent = 'Due in about ' + weeksLeft + (weeksLeft === 1 ? ' week' : ' weeks') + ': showing pregnancy.';
      pick('pregnancy');
      return;
    }
    var months = (now.getFullYear() - born.getFullYear()) * 12 + (now.getMonth() - born.getMonth()) - (now.getDate() < born.getDate() ? 1 : 0);
    var stage = months < 3 ? 'newborn' : months < 12 ? 'baby' : months < 36 ? 'toddler' : months < 72 ? 'preschool' : months < 156 ? 'school' : months < 228 ? 'teen' : '';
    var y = Math.floor(months / 12), m = months % 12;
    var age = months < 1 ? 'under a month' :
      (y ? y + (y === 1 ? ' year' : ' years') : '') + (y && m ? ' ' : '') + (m ? m + (m === 1 ? ' month' : ' months') : '');
    var btn = stage && $('.stage-btn[data-stage="' + stage + '"]');
    if (!btn){ out.textContent = 'About ' + age + ' old: past the ages this guide covers.'; return; }
    out.textContent = 'About ' + age + ' old: showing ' + btn.dataset.label + '.';
    pick(stage);
  });
}

/* ------------------------------------------------------------ article TOC */
function initToc(){
  var links = $$('.toc a');
  if (!links.length || !('IntersectionObserver' in window)) return;
  var map = {};
  links.forEach(function(a){ map[a.getAttribute('href').slice(1)] = a; });
  var heads = Object.keys(map).map(function(id){ return document.getElementById(id); }).filter(Boolean);
  var obs = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if (e.isIntersecting){
        links.forEach(function(a){ a.classList.remove('active'); });
        var a = map[e.target.id]; if (a) a.classList.add('active');
      }
    });
  }, { rootMargin: '0px 0px -70% 0px' });
  heads.forEach(function(el){ obs.observe(el); });
}

/* ------------------------------------------------------------ tools */
var TOOLS = {};
var TOOL_META = window.GUIDE_TOOLS || {};

function toolShell(el, id, title, tag){
  var icon = TOOL_META[id] && TOOL_META[id].icon || '';
  el.classList.add('tool');
  el.id = el.id || 'tool-' + id;
  el.innerHTML = '<div class="tool-head"><span class="tool-icon" aria-hidden="true">' + icon + '</span><h3>' + esc(title) +
    '</h3><span class="tool-tag">' + esc(tag || 'Interactive') + '</span></div><div class="tool-body"></div>';
  return $('.tool-body', el);
}

function initTools(){
  // Only the tool placeholders in article bodies (<div data-tool>), never links.
  $$('div[data-tool]').forEach(function(el){
    var fn = TOOLS[el.dataset.tool];
    if (!fn) return;
    try { fn(el); } catch (e) { if (window.console) console.error('tool ' + el.dataset.tool, e); }
  });
  if (location.hash.indexOf('#tool-') === 0){
    var target = document.getElementById(location.hash.slice(1));
    if (target) setTimeout(function(){ target.scrollIntoView(); }, 30);
  }
}

window.NaperGuide = { TOOLS: TOOLS, TOOL_META: TOOL_META, toolShell: toolShell, h: h, esc: esc, store: store, $: $, $$: $$ };

document.addEventListener('DOMContentLoaded', function(){
  initHub();
  initToc();
  initTools();
});
})();

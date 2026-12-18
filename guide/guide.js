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
  // With a child saved on My kids and nothing picked in the address, open on
  // that child's age. Picking "All ages" afterwards is remembered as #all.
  var kidStage = '', NK = window.NaperKids, kid = NK && NK.current();
  if (kid){
    var km = NK.months(kid.birth);
    if (km !== null) kidStage = km < 0 ? 'pregnancy' : km < 3 ? 'newborn' : km < 12 ? 'baby' : km < 36 ? 'toddler' : km < 72 ? 'preschool' : km < 156 ? 'school' : km < 228 ? 'teen' : '';
  }
  if (kidStage && !location.hash && !state.q){
    state.stage = kidStage;
    var kd = $('#kidDate'), ko = $('#kidDateOut'), kb = $('.stage-btn[data-stage="' + kidStage + '"]');
    if (kd && kid.birth) kd.value = kid.birth;
    if (ko && kb) ko.textContent = 'Showing ' + kid.name + '\u2019s age: ' + kb.dataset.label + '.';
  }

  function writeHash(){
    var hp = new URLSearchParams();
    if (state.stage) hp.set('stage', state.stage);
    if (state.topic) hp.set('topic', state.topic);
    var hs = hp.toString() || (kidStage ? 'all' : '');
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
        return '<li class="card" data-slug="' + esc(r.s) + '" data-age="' + esc(r.a || 'all') + '" style="--stage:' + esc(r.c) + '"><a href="' + esc(r.s) + '.html">' +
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
    markReadCards();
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

/* ------------------------------------------------------------ reading progress
   "Mark as read" on each article, a progress ring and achievements on the
   hub. Saved only in this browser (nk-read), like the growing-up quests: no
   accounts, nothing sent anywhere. */
var READ_KEY = 'nk-read';
var STAGES = window.GUIDE_STAGES || [];
function readState(){
  var s = store(READ_KEY);
  if (!s || typeof s !== 'object' || !s.read || typeof s.read !== 'object') s = { read: {}, seen: [] };
  if (!Array.isArray(s.seen)) s.seen = [];
  // Forget articles that no longer exist, so the percentage stays honest.
  var live = {};
  INDEX.forEach(function(r){ live[r.s] = 1; });
  Object.keys(s.read).forEach(function(k){ if (!live[k]) delete s.read[k]; });
  return s;
}
function readCount(s){ return Object.keys(s.read).length; }
function stageProgress(s){
  return STAGES.map(function(st){
    var all = INDEX.filter(function(r){ return r.st.indexOf(st.id) >= 0; });
    var done = all.filter(function(r){ return s.read[r.s]; }).length;
    return { id: st.id, label: st.label, color: st.color, done: done, total: all.length };
  }).filter(function(p){ return p.total > 0; });
}
var ACH_ICONS = {
  first: '<path d="M3 6c3-1.6 6-1.6 9 0v13c-3-1.6-6-1.6-9 0zM12 6c3-1.6 6-1.6 9 0v13c-3-1.6-6-1.6-9 0"/>',
  five: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5"/>',
  ten: '<path d="M4 4h4v16H4zM9.5 4h4v16h-4zM15 5.2l3.8-1 3.2 15.6-3.8 1z"/>',
  stage: '<circle cx="12" cy="12" r="9"/><path d="M7.5 12.5l3 3 6-6.5"/>',
  every: '<path d="M2 12h20"/><circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="12" r="2.2"/>',
  half: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>',
  all: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4.5M17 6h3a3 3 0 0 1-3 4.5M12 14v3.5M8 21h8M9.5 21v-3.5h5V21"/>'
};
function achievements(s){
  var n = readCount(s), total = INDEX.length, sp = stageProgress(s);
  var bestStage = sp.reduce(function(b, p){ return !b || p.done / p.total > b.done / b.total ? p : b; }, null);
  var touched = sp.filter(function(p){ return p.done > 0; }).length;
  return [
    { id: 'first', name: 'First page', desc: 'Read your first article', have: Math.min(n, 1), need: 1 },
    { id: 'five', name: 'Curious parent', desc: 'Read 5 articles', have: Math.min(n, 5), need: 5 },
    { id: 'ten', name: 'Bookworm', desc: 'Read 10 articles', have: Math.min(n, 10), need: 10 },
    { id: 'stage', name: 'Age expert', desc: 'Read every article for one age' + (bestStage && bestStage.done ? ' (closest: ' + bestStage.label + ')' : ''),
      have: bestStage ? bestStage.done : 0, need: bestStage ? bestStage.total : 1 },
    { id: 'every', name: 'Every age', desc: 'Read one article for each age', have: touched, need: sp.length || 1 },
    { id: 'half', name: 'Halfway there', desc: 'Read half the guide', have: Math.min(n, Math.ceil(total / 2)), need: Math.ceil(total / 2) || 1 },
    { id: 'all', name: 'Guide graduate', desc: 'Read every article', have: n, need: total || 1 }
  ];
}
function readToast(msg){
  var t = $('#readToast');
  if (!t){ t = h('div', { 'class': 'qs-toast', id: 'readToast', role: 'status', 'aria-live': 'polite' }); document.body.appendChild(t); }
  t.textContent = msg; t.classList.remove('on'); void t.offsetWidth; t.classList.add('on');
  clearTimeout(t._h); t._h = setTimeout(function(){ t.classList.remove('on'); }, 2800);
}
// Celebrate each achievement once, the first time it's earned.
function celebrate(s){
  var fresh = achievements(s).filter(function(a){ return a.have >= a.need && s.seen.indexOf(a.id) < 0; });
  fresh.forEach(function(a){ s.seen.push(a.id); });
  if (fresh.length) readToast('Achievement unlocked: ' + fresh[fresh.length - 1].name + '!');
  return fresh.length;
}
function ring(pct, r, cls){
  var C = 2 * Math.PI * r;
  return '<circle cx="30" cy="30" r="' + r + '" class="qs-ring-bg"/>' +
    '<circle cx="30" cy="30" r="' + r + '" class="qs-ring' + (cls || '') + '" stroke-dasharray="' + (C * Math.min(1, pct)).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 30 30)"/>';
}
function fmtDay(iso){
  var p = String(iso).split('-').map(Number);
  var d = new Date(p[0], p[1] - 1, p[2]);
  return isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
function today(){
  var d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function markReadCards(){
  var s = readState();
  $$('.card[data-slug]').forEach(function(c){
    var on = !!s.read[c.dataset.slug];
    c.classList.toggle('is-read', on);
    var foot = $('.card-foot', c), tag = $('.read-tag', c);
    if (on && !tag && foot) foot.insertAdjacentHTML('beforeend', '<span class="read-tag"><span aria-hidden="true">&#10003;</span> Read</span>');
    if (!on && tag) tag.remove();
  });
  var sp = {};
  stageProgress(s).forEach(function(p){ sp[p.id] = p; });
  $$('.stage-group[data-group]').forEach(function(g){
    var p = sp[g.dataset.group], title = $('.group-title', g);
    if (!p || !title) return;
    var el = $('.group-read', title);
    if (!el){ el = h('p', { 'class': 'group-read' }); title.appendChild(el); }
    el.hidden = !p.done;
    el.innerHTML = '<span class="group-read-bar" aria-hidden="true"><span style="width:' + Math.round(100 * p.done / p.total) + '%"></span></span>' +
      p.done + ' of ' + p.total + ' read';
  });
}

function initReadTracker(){
  var box = $('#readingTracker');
  if (!box || !INDEX.length) return;
  var confirming = false;
  function draw(){
    var s = readState(), n = readCount(s), total = INDEX.length, pct = total ? n / total : 0;
    var achs = achievements(s), got = achs.filter(function(a){ return a.have >= a.need; }).length;
    var next = achs.filter(function(a){ return a.have < a.need; })[0];
    var lead = n ? 'You\'ve read ' + n + ' of ' + total + ' articles.' :
      'Finish an article and tap Mark as read at the end. Your progress and achievements show up here.';
    var h2 = '<div class="rd-head"><svg class="rd-ring" viewBox="0 0 60 60" aria-hidden="true">' + ring(pct, 25) +
      '<text x="30" y="34.5" text-anchor="middle" class="rd-pct">' + Math.round(pct * 100) + '%</text></svg>' +
      '<div class="rd-who"><h2 id="reading-h" class="display">' + esc(box.dataset.title || 'Your reading') + '</h2><p class="rd-lead">' + esc(lead) + '</p>' +
      (n ? '<p class="rd-next">' + got + ' of ' + achs.length + ' achievements' +
        (next ? '. Next: <strong>' + esc(next.name) + '</strong>, ' + esc(next.desc.charAt(0).toLowerCase() + next.desc.slice(1)) + ' (' + next.have + '/' + next.need + ').' : '. You\'ve earned them all!') + '</p>' : '') +
      '</div></div>';
    h2 += '<ul class="rd-badges">' + achs.map(function(a){
      var done = a.have >= a.need, p = a.need ? a.have / a.need : 0;
      return '<li class="rd-badge' + (done ? ' done' : '') + '" aria-label="' + esc(a.name + ': ' + a.desc + '. ' + (done ? 'Earned' : a.have + ' of ' + a.need)) + '">' +
        '<svg viewBox="0 0 60 60" aria-hidden="true">' + ring(p, 24) +
        '<circle cx="30" cy="30" r="17" class="qs-core' + (done ? ' full' : '') + '"/>' +
        '<g transform="translate(19.2 19.2) scale(.9)" class="qs-ico">' + ACH_ICONS[a.id] + '</g></svg>' +
        '<span class="qs-badge-name">' + esc(a.name) + '</span>' +
        '<span class="rd-badge-desc">' + esc(a.desc) + '</span>' +
        '<span class="qs-badge-n">' + (done ? 'Earned' : a.have + '/' + a.need) + '</span></li>';
    }).join('') + '</ul>';
    h2 += '<p class="rd-foot">Saved only in this browser on this device; nothing is sent to us and there are no accounts.' +
      (n ? ' <button type="button" class="link-btn qs-danger" id="rdClear">' + (confirming ? 'Tap again to clear your reading progress' : 'Start over') + '</button>' : '') + '</p>';
    if (box.dataset.kid) h2 = kidRow() + h2;
    box.innerHTML = h2;
    box.hidden = false;
    var clr = $('#rdClear', box);
    if (clr) clr.addEventListener('click', function(){
      if (!confirming){ confirming = true; draw(); return; }
      confirming = false;
      store(READ_KEY, { read: {}, seen: [] });
      draw(); markReadCards();
    });
  }
  // On the hub the panel also shows the child saved on My kids, if any.
  function kidRow(){
    var NK = window.NaperKids, st = NK ? NK.load() : null, k = NK && NK.current(st);
    if (!NK) return '';
    if (!k) return '<div class="rd-kid rd-kid-empty"><p><strong>Make it a game for your child.</strong> Add them on My kids and the guide opens on their age, ' +
      'with their quests, milestones and to-dos to tick off. Saved only on this device.</p><a class="qs-btn" href="my-kids.html">Add your child</a></div>';
    var m = NK.months(k.birth), n = NK.count(k), lv = NK.level(k);
    var others = st.kids.length > 1 ? ' <span class="rd-kid-more">+' + (st.kids.length - 1) + ' more</span>' : '';
    return '<a class="rd-kid" href="my-kids.html"><span class="rd-kid-lv" aria-hidden="true"><span>Level</span><strong>' + lv + '</strong></span>' +
      '<span class="rd-kid-who"><strong>' + esc(k.name) + '</strong>' + others + '<span>' + esc(NK.ageText(m)) + ' &middot; ' + n + (n === 1 ? ' achievement' : ' achievements') + '</span>' +
      '<span class="ms-progress"><span style="width:' + ((n % 10) * 10) + '%"></span></span></span>' +
      '<span class="rd-kid-go">Open My kids <span aria-hidden="true">&rarr;</span></span></a>';
  }
  draw();
  if (window.NaperKids) window.NaperKids.on(draw);
  // Another tab (an article) may mark something read; keep the hub in step.
  window.addEventListener('storage', function(e){ if (e.key === READ_KEY){ draw(); markReadCards(); } });
}

function initReadMark(){
  var box = $('#readMark');
  if (!box || !box.dataset.slug) return;
  var slug = box.dataset.slug, pill = $('#aRead');
  function draw(){
    var s = readState(), when = s.read[slug], n = readCount(s), total = INDEX.length;
    if (pill){
      pill.hidden = !when;
      pill.innerHTML = when ? '<span aria-hidden="true">&#10003;</span> Read' : '';
    }
    box.classList.toggle('done', !!when);
    box.innerHTML = when ?
      '<p class="rm-h"><span class="rm-check" aria-hidden="true">&#10003;</span> You marked this as read on ' + esc(fmtDay(when)) + '.</p>' +
        '<p class="rm-sub">' + n + ' of ' + total + ' articles read. <a href="index.html#reading-h">See your progress</a> &middot; ' +
        '<button type="button" class="link-btn" id="rmUndo">Mark as unread</button></p>' :
      '<p class="rm-h">Finished reading?</p>' +
        '<p class="rm-sub">Mark it read to track your progress and earn achievements. Saved only in this browser.</p>' +
        '<button type="button" class="qs-btn rm-btn" id="rmDo"><span aria-hidden="true">&#10003;</span>&nbsp;Mark as read</button>';
    box.hidden = false;
    var b = $('#rmDo', box) || $('#rmUndo', box);
    b.addEventListener('click', function(){
      var st = readState();
      if (st.read[slug]) delete st.read[slug];
      else { st.read[slug] = today(); celebrate(st) || readToast('Marked as read. ' + readCount(st) + ' of ' + INDEX.length + ' done.'); }
      store(READ_KEY, st);
      draw();
      var nb = $('#rmDo', box) || $('#rmUndo', box); if (nb) nb.focus();
    });
  }
  draw();
}

/* ------------------------------------------------------------ article TOC */
function initToc(){
  var links = $$('.toc a');
  if (!links.length || !('IntersectionObserver' in window)) return;
  // The list is on the page twice (beside the text on wide screens, folded at the
  // top on narrow ones), so each heading id maps to every link that points to it.
  var map = {};
  links.forEach(function(a){ var id = a.getAttribute('href').slice(1); (map[id] = map[id] || []).push(a); });
  var heads = Object.keys(map).map(function(id){ return document.getElementById(id); }).filter(Boolean);
  var obs = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if (e.isIntersecting && map[e.target.id]){
        links.forEach(function(a){ a.classList.remove('active'); a.removeAttribute('aria-current'); });
        map[e.target.id].forEach(function(a){ a.classList.add('active'); a.setAttribute('aria-current', 'location'); });
      }
    });
  }, { rootMargin: '0px 0px -70% 0px' });
  // Picking a section in the folded list closes it, so the section shows.
  $$('.toc-fold a').forEach(function(a){ a.addEventListener('click', function(){ var d = a.closest('details'); if (d) d.open = false; }); });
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
  initReadTracker();
  initHub();
  initReadMark();
  initToc();
  initTools();
});
})();

/* NaperStars parenting guide: hub filtering + search, reading progress, the
   article's section list and reading bar, and the interactive tools' shell. Hand-written, no dependencies. Every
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

function icon(path){ return '<svg viewBox="0 0 24 24" aria-hidden="true">' + path + '</svg>'; }
function calm(){ return !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
function goTo(el){ if (el) el.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' }); }
// A row of ages or topics that scrolls sideways on a phone: if the picked one is out of sight,
// bring it to the middle. Only the row moves, never the page.
function showPicked(row, glide){
  var b = row && $('[aria-pressed="true"]', row);
  if (!b || row.scrollWidth <= row.clientWidth) return;
  var r = row.getBoundingClientRect(), c = b.getBoundingClientRect();
  if (c.left >= r.left && c.right <= r.right) return;
  row.scrollTo({ left: row.scrollLeft + c.left - r.left - (r.width - c.width) / 2, behavior: glide && !calm() ? 'smooth' : 'auto' });
}

/* ------------------------------------------------------------ search */
var INDEX = window.GUIDE_INDEX || [];
// Reading progress counts only what the hub lists, or nobody could reach 100%.
var LISTED = INDEX.filter(function(r){ return !r.u; });
var TOPICS = window.GUIDE_TOPICS || {};
var STAGES = window.GUIDE_STAGES || [];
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
// The stage for a whole number of months since birth ('' past the ages covered).
function stageOf(m){
  return m === null ? '' : m < 0 ? 'pregnancy' : m < 3 ? 'newborn' : m < 12 ? 'baby' : m < 36 ? 'toddler' : m < 72 ? 'preschool' : m < 156 ? 'school' : m < 228 ? 'teen' : '';
}
function labelOf(list, id){ for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].label; return ''; }
// A search result: the same card build_guide.py writes, with the words marked.
function cardHtml(r, q){
  return '<li class="card" data-slug="' + esc(r.s) + '" data-age="' + esc(r.a || 'all') + '" style="--stage:' + esc(r.c) + '"><a href="' + esc(r.s) + '.html">' +
    '<span class="ic" aria-hidden="true">' + ((TOPICS[r.tp[0]] || {}).icon || '') + '</span>' +
    '<span class="card-kicker">' + esc(r.sl) + '</span>' +
    '<span class="card-title">' + mark(r.t, q) + '</span>' +
    '<span class="card-sum">' + mark(r.d, q) + '</span>' +
    '<span class="card-foot"><span class="card-topics">' + esc(r.tl) + '</span>' + (r.i ? '<span class="badge-tool">Interactive</span>' : '') + '</span></a></li>';
}

function initHub(){
  var input = $('#hubSearch');
  if (!input) return;
  // Reading progress moved to My kids; old links to it on the hub still work.
  if (location.hash === '#reading-h'){ location.replace('my-kids.html#reading-h'); return; }
  var phone = window.matchMedia('(max-width: 860px)');
  var state = { stage: '', topic: '', q: '' }, toolsOpen = false;
  var params = new URLSearchParams(location.search);
  state.q = params.get('q') || '';
  function readHash(){
    var hp = new URLSearchParams(location.hash.replace(/^#/, ''));
    state.stage = hp.get('stage') || '';
    state.topic = hp.get('topic') || '';
    if (!labelOf(STAGES, state.stage)) state.stage = '';
    if (!TOPICS[state.topic]) state.topic = '';
  }
  readHash();
  input.value = state.q;
  // With a child saved on My kids and nothing picked in the address, open on
  // that child's age. Picking "All ages" afterwards is remembered as #all.
  var kidStage = '', NK = window.NaperKids, kid = NK && NK.current();
  if (kid) kidStage = stageOf(NK.months(kid.birth));
  if (kidStage && !location.hash && !state.q){
    state.stage = kidStage;
    var kd = $('#kidDate'), ko = $('#kidDateOut');
    if (kd && kid.birth) kd.value = kid.birth;
    if (ko) ko.textContent = 'Showing ' + kid.name + '\u2019s age.';
  }
  // Each saved child's initial is pinned to their own stop on the trail.
  function paintKids(){
    $$('.timeline .stage-btn').forEach(function(b){
      var kids = NK ? NK.load().kids.filter(function(k){ return stageOf(NK.months(k.birth)) === b.dataset.stage; }).slice(0, 4) : [];
      var old = $('.kid-dots', b); if (old) old.remove();
      if (!b.dataset.name) b.dataset.name = b.getAttribute('aria-label');
      b.setAttribute('aria-label', b.dataset.name + (kids.length ? ', ' + kids.map(function(k){ return k.name; }).join(' and ') + '\u2019s age' : ''));
      if (kids.length) b.appendChild(h('span', { 'class': 'kid-dots', 'aria-hidden': 'true' }, kids.map(function(k){
        return '<span class="kid-dot" title="' + esc(k.name) + '">' + esc(k.name.charAt(0).toUpperCase()) + '</span>';
      }).join('')));
    });
  }

  function writeHash(){
    var hp = new URLSearchParams();
    if (state.stage) hp.set('stage', state.stage);
    if (state.topic) hp.set('topic', state.topic);
    var hs = hp.toString() || (kidStage ? 'all' : '');
    var url = location.pathname + (state.q ? '?q=' + encodeURIComponent(state.q) : '') + (hs ? '#' + hs : '');
    history.replaceState(null, '', url);
  }
  function searching(){ return state.q.trim().length > 0; }
  function many(n, word){ return n + ' ' + word + (n === 1 ? '' : 's'); }

  // How many cards fit one row. With nothing picked, each age shows that many (three
  // on a phone) and a "See all" button, so the whole guide reads at a glance.
  function perRow(){
    if (phone.matches) return window.innerWidth >= 600 ? 4 : 3;
    var r = $('#results'), cs = getComputedStyle(r);
    return Math.max(3, Math.floor((r.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) + 12) / 276));
  }
  var lastRow = 0, drawn = false;

  function activeFilters(){
    var out = [];
    if (state.q.trim()) out.push(['\u201c' + state.q.trim() + '\u201d', 'q']);
    if (state.stage) out.push([labelOf(STAGES, state.stage), 'stage']);
    if (state.topic) out.push([TOPICS[state.topic].label, 'topic']);
    return out;
  }
  function clear(){ state.q = input.value = ''; state.stage = state.topic = ''; writeHash(); render(); }
  function renderActive(){
    var bar = $('#activeBar'), items = activeFilters(), at = Array.prototype.indexOf.call(bar.children, document.activeElement);
    bar.innerHTML = items.map(function(f){
      return '<button type="button" class="x-chip" data-drop="' + f[1] + '" aria-label="Remove filter: ' + esc(f[0]) + '">' + esc(f[0]) + icon('<path d="M7 7l10 10M17 7 7 17"/>') + '</button>';
    }).join('') + (items.length > 1 ? '<button type="button" class="x-chip all" data-drop="all">Clear all</button>' : '');
    if (at >= 0 && bar.children.length) bar.children[Math.min(at, bar.children.length - 1)].focus();
  }
  $('#activeBar').addEventListener('click', function(e){
    var b = e.target.closest('[data-drop]'); if (!b) return;
    var k = b.dataset.drop;
    if (k === 'all'){ clear(); return; }
    state[k] = ''; if (k === 'q') input.value = '';
    writeHash(); render();
  });
  $('#hubClear').addEventListener('click', function(){ clear(); input.focus(); });

  function render(){
    var q = searching(), overview = !q && !state.stage && !state.topic;
    $$('.stage-btn').forEach(function(b){ b.setAttribute('aria-pressed', String(b.dataset.stage === state.stage)); });
    $$('.topic-btn').forEach(function(b){ b.setAttribute('aria-pressed', String(b.dataset.topic === state.topic)); });
    showPicked($('#topicList'), drawn);
    // The trail is bright up to the age that's picked.
    var stops = $$('.timeline .stage-btn'), at = -1;
    stops.forEach(function(b, i){ if (b.dataset.stage === state.stage) at = i; });
    $('.timeline-box').style.setProperty('--at', at < 0 ? '-100vw' : (100 * (at + 0.5) / stops.length) + '%');
    lastRow = perRow();
    var count = 0;
    $('#searchResults').hidden = !q;
    if (q){
      $$('.stage-group').forEach(function(g){ g.hidden = true; });
      var res = search(state.q).filter(function(r){
        return (!state.stage || r.st.indexOf(state.stage) >= 0) && (!state.topic || r.tp.indexOf(state.topic) >= 0);
      });
      count = res.length;
      $('#searchList').innerHTML = res.map(function(r){ return cardHtml(r, state.q); }).join('');
    } else {
      $$('.stage-group').forEach(function(g){
        var showGroup = !state.stage || g.dataset.group === state.stage;
        var visible = 0, total = 0;
        // In the overview an article belongs to its first age; one from another age only
        // fills up a row that would be short.
        var fill = lastRow - $$('.card:not([data-secondary])', g).length;
        // Each group has up to two sets ("Mostly for this age", "Across many
        // ages"); a set with nothing left to show drops its heading too.
        $$('.card-set', g).forEach(function(set){
          var inSet = 0;
          $$('.card', set).forEach(function(c){
            total++;
            var ok = showGroup && (overview ? visible < lastRow && (!c.dataset.secondary || fill-- > 0) :
              (!state.topic || c.dataset.topics.split(' ').indexOf(state.topic) >= 0) && (state.stage || !c.dataset.secondary));
            c.hidden = !ok;
            if (ok){ inSet++; visible++; }
          });
          set.hidden = !inSet;
        });
        g.hidden = !visible;
        g.style.setProperty('--n', visible);
        $('.group-more', g).hidden = !overview || visible >= total;
        count += visible;
      });
    }
    // One age picked: its group is a panel with that age's tools, so the full tool
    // list further down would only repeat them.
    $('#results').classList.toggle('one-stage', !!state.stage && !q);
    $('#results').classList.toggle('overview', overview);
    $('#results').classList.toggle('flat', !!state.topic && !state.stage && !q);
    var tools = renderTools(q);
    $('#noResults').hidden = count > 0 || (q && tools > 0);
    $('#hubStatus').hidden = overview;
    $('#hubCount').textContent = many(count, 'article') + (q && tools ? ' and ' + many(tools, 'tool') : '');
    renderActive();
    // What a search found, right under the box where the quick links were.
    var found = $('#hubFound');
    $('#hubQuick').hidden = q;
    found.hidden = !q;
    found.innerHTML = !q ? '' : count || tools ? '<button type="button" class="link-btn" id="hubJump">' + esc($('#hubCount').textContent) + ' below' + icon('<path d="M12 5v14M6 13l6 6 6-6"/>') + '</button>' : 'Nothing matches yet. Try a simpler word.';
    markReadCards();
    drawn = true;
  }
  $('#hubFound').addEventListener('click', function(e){ if (e.target.closest('#hubJump')) goTo($('#hubStatus')); });

  // The tool list: the ones a search matches, or the first two rows until asked for
  // the rest. Links carry ?stage= so a tool opens set to that age where it can.
  // Returns how many match.
  function renderTools(q){
    var items = $$('.tool-grid li'), toks = q ? tokens(state.q) : [], hits = 0;
    var room = q || toolsOpen ? Infinity : phone.matches ? 6 : 8;
    items.forEach(function(li){
      var text = q ? norm(li.textContent) : '';
      var ok = (!state.stage || (li.dataset.stages || '').split(' ').indexOf(state.stage) >= 0) &&
        toks.every(function(w){ return text.indexOf(w) >= 0; });
      if (ok) hits++;
      li.hidden = !ok || hits > room;
      var a = $('a', li);
      if (a && a.dataset.page) a.href = a.dataset.page + (state.stage ? '?stage=' + state.stage : '') + '#tool-' + a.dataset.toolLink;
    });
    $('#toolsStrip').hidden = q ? !hits : !!state.stage || !!state.topic;
    var more = $('#toolsMore');
    more.hidden = q || hits <= 8;
    more.setAttribute('aria-expanded', String(toolsOpen));
    more.innerHTML = (toolsOpen ? 'Show fewer tools' : 'See all ' + hits + ' tools') + icon('<path d="M6 9.5l6 6 6-6"/>');
    return hits;
  }
  $('#toolsMore').addEventListener('click', function(){
    toolsOpen = !toolsOpen; render();
    if (!toolsOpen) $('#toolsStrip').scrollIntoView({ block: 'start' });
  });

  // Opens an age and, when asked, brings its panel to the top of the screen.
  function pickStage(stage, move){
    state.stage = stage;
    writeHash(); render();
    var g = stage && $('.stage-group[data-group="' + stage + '"]');
    if (!g || searching() || !move) return;
    goTo(phone.matches ? $('#hubStatus') : g);
    if (move === 'focus'){ var t = $('.group-h', g); t.tabIndex = -1; t.focus({ preventScroll: true }); }
  }
  $$('.stage-btn').forEach(function(b){
    b.addEventListener('click', function(){ pickStage(state.stage === b.dataset.stage ? '' : b.dataset.stage, phone.matches && 'scroll'); });
  });
  // "See all" under an age, and the "<- Baby  Preschool ->" steps in its panel.
  $$('[data-go]').forEach(function(b){ b.addEventListener('click', function(){ pickStage(b.dataset.go, 'focus'); }); });
  initAgeFinder(function(stage){ pickStage(stage, false); });
  $$('.topic-btn').forEach(function(b){
    b.addEventListener('click', function(){ state.topic = state.topic === b.dataset.topic ? '' : b.dataset.topic; writeHash(); render(); });
  });
  var t;
  function fromBox(){ clearTimeout(t); state.q = input.value; writeHash(); render(); }
  input.addEventListener('input', function(){ clearTimeout(t); t = setTimeout(fromBox, 120); });
  input.addEventListener('keydown', function(e){
    if (e.key !== 'Enter' || !input.value.trim()) return;
    input.blur();                       // puts a phone's keyboard away
    fromBox(); goTo($('#hubStatus'));
  });
  window.addEventListener('hashchange', function(){ if (location.hash !== '#main'){ readHash(); render(); } });
  // The number of cards in a row decides how many each age shows.
  window.addEventListener('resize', function(){ if (perRow() !== lastRow) render(); });
  paintKids();
  if (NK) NK.on(paintKids);
  render();
  // Came from an article's search box or, on a phone, from one of its age or topic
  // links: go to what they asked for, once the rest of the page above it is drawn. (On
  // the way back, or after a reload, the browser returns to where they were.)
  var nav = window.performance && performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  var linked = location.hash && (state.stage || state.topic);
  if ((state.q || (linked && phone.matches)) && (!nav || nav.type === 'navigate')) setTimeout(function(){ goTo($('#hubStatus')); }, 0);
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
      out.textContent = 'Due in about ' + weeksLeft + (weeksLeft === 1 ? ' week' : ' weeks') + '.';
      pick('pregnancy');
      return;
    }
    var months = (now.getFullYear() - born.getFullYear()) * 12 + (now.getMonth() - born.getMonth()) - (now.getDate() < born.getDate() ? 1 : 0);
    var stage = stageOf(months);
    var y = Math.floor(months / 12), m = months % 12;
    var age = months < 1 ? 'under a month' :
      (y ? y + (y === 1 ? ' year' : ' years') : '') + (y && m ? ' ' : '') + (m ? m + (m === 1 ? ' month' : ' months') : '');
    if (!stage){ out.textContent = 'About ' + age + ' old: past the ages this guide covers.'; return; }
    out.textContent = 'About ' + age + ' old: ' + labelOf(STAGES, stage) + '.';
    pick(stage);
  });
}

/* ------------------------------------------------------------ reading progress
   "Mark as read" on each article, a short line on the hub, and the ring and
   achievements on My kids. Saved only in this browser (nk-read), like the
   growing-up quests: no accounts, nothing sent anywhere. */
var READ_KEY = 'nk-read';
function readState(){
  var s = store(READ_KEY);
  if (!s || typeof s !== 'object' || !s.read || typeof s.read !== 'object') s = { read: {}, seen: [] };
  if (!Array.isArray(s.seen)) s.seen = [];
  // Forget articles that aren't in the guide any more, so the percentage stays honest.
  var live = {};
  LISTED.forEach(function(r){ live[r.s] = 1; });
  Object.keys(s.read).forEach(function(k){ if (!live[k]) delete s.read[k]; });
  return s;
}
function readCount(s){ return Object.keys(s.read).length; }
function stageProgress(s){
  return STAGES.map(function(st){
    var all = LISTED.filter(function(r){ return r.st.indexOf(st.id) >= 0; });
    var done = all.filter(function(r){ return s.read[r.s]; }).length;
    return { id: st.id, label: st.label, color: st.color, done: done, total: all.length };
  }).filter(function(p){ return p.total > 0; });
}
var ACH_ICONS = {
  first: '<path d="M3 6c3-1.6 6-1.6 9 0v13c-3-1.6-6-1.6-9 0zM12 6c3-1.6 6-1.6 9 0v13c-3-1.6-6-1.6-9 0"/>',
  five: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5"/>',
  ten: '<path d="M4 4h4v16H4zM9.5 4h4v16h-4zM15 5.2l3.8-1 3.2 15.6-3.8 1z"/>',
  stage: '<circle cx="12" cy="12" r="9"/><path d="M7.5 12.5l3 3 6-6.5"/>',
  every: '<path d="M3 20h4.5v-5H12v-5h4.5V5H21"/>',
  half: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>',
  all: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4.5M17 6h3a3 3 0 0 1-3 4.5M12 14v3.5M8 21h8M9.5 21v-3.5h5V21"/>'
};
function achievements(s){
  var n = readCount(s), total = LISTED.length, sp = stageProgress(s);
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
  return '<circle cx="30" cy="30" r="' + r + '" class="qs-ring-bg"/>' + (!pct ? '' :
    '<circle cx="30" cy="30" r="' + r + '" class="qs-ring' + (cls || '') + '" stroke-dasharray="' + (C * Math.min(1, pct)).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 30 30)"/>');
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
  if (!box || !LISTED.length) return;
  var confirming = false;
  function draw(){
    var s = readState(), n = readCount(s), total = LISTED.length, pct = total ? n / total : 0;
    var achs = achievements(s), got = achs.filter(function(a){ return a.have >= a.need; }).length;
    var next = achs.filter(function(a){ return a.have < a.need; })[0];
    var lead = n ? 'You\'ve read ' + n + ' of ' + total + ' articles.' :
      'Finish an article and tap Mark as read at the end. Your progress and achievements show up here.';
    var h2 = '<div class="rd-head"><svg class="rd-ring" viewBox="0 0 60 60" aria-hidden="true">' + ring(pct, 25) +
      '<text x="30" y="34.5" text-anchor="middle" class="rd-pct">' + Math.round(pct * 100) + '%</text></svg>' +
      '<div class="rd-who"><h2 id="reading-h" class="hub-h">' + esc(box.dataset.title || 'Your reading') + '</h2><p class="rd-lead">' + esc(lead) + '</p>' +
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
        '<span class="qs-badge-n">' + (done ? 'Earned' : a.have + ' of ' + a.need) + '</span></li>';
    }).join('') + '</ul>';
    if (n) h2 += '<p class="rd-foot"><button type="button" class="link-btn qs-danger" id="rdClear">' + (confirming ? 'Tap again to clear your reading progress' : 'Start over') + '</button></p>';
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
  draw();
  if (window.NaperKids) window.NaperKids.on(draw);
  // Another tab (an article) may mark something read.
  window.addEventListener('storage', function(e){ if (e.key === READ_KEY) draw(); });
  // "See your progress" on an article links here. The rest of the page is drawn by
  // tools.js first, so wait for it.
  if (location.hash === '#reading-h') window.addEventListener('load', function(){ setTimeout(function(){ box.scrollIntoView(); }, 60); });
}

/* The hub's line for a returning visitor: the child saved on My kids, the next thing
   on their to-do list, and how much of the guide is read. Someone new gets an invitation near the end instead. */
function initHubYou(){
  var box = $('#hubYou'), invite = $('#hubInvite');
  if (!box) return;
  function draw(){
    var NK = window.NaperKids, k = NK && NK.current(), s = readState(), n = readCount(s), out = '';
    if (k){
      var got = NK.count(k), age = NK.ageText(NK.months(k.birth));
      out += '<a class="you-card for-kid" href="my-kids.html"><span class="kid-dot" aria-hidden="true">' + esc(k.name.charAt(0).toUpperCase()) + '</span>' +
        '<span class="you-who"><strong>' + esc(k.name) + '</strong><span>' + esc([age, 'level ' + NK.level(k), got + (got === 1 ? ' achievement' : ' achievements')].filter(Boolean).join(' \u00b7 ')) + '</span></span>' +
        '<span class="you-go">My kids <span aria-hidden="true">&rarr;</span></span></a>';
      var up = window.NaperQuests && window.NaperQuests.next(k);
      if (up) out += '<a class="you-card" href="' + esc(up.href) + '"><span class="ic" aria-hidden="true">' +
        icon('<rect x="4" y="5.5" width="16" height="15" rx="3"/><path d="M8.5 3v4M15.5 3v4M4 10.5h16M9 15.5l2 2 4-4"/>') + '</span>' +
        '<span class="you-who"><strong>' + esc(up.title) + '</strong><span>' + (up.soon ? 'Due around now' : 'Coming up next') + ' for ' + esc(k.name) + '</span></span>' +
        '<span class="you-go">Read <span aria-hidden="true">&rarr;</span></span></a>';
    }
    if (n){
      var next = achievements(s).filter(function(a){ return a.have < a.need; })[0];
      out += '<a class="you-card" href="my-kids.html#reading-h"><svg class="you-ring" viewBox="0 0 60 60" aria-hidden="true">' + ring(n / LISTED.length, 25) +
        '<text x="30" y="35" text-anchor="middle" class="rd-pct">' + Math.round(100 * n / LISTED.length) + '%</text></svg>' +
        '<span class="you-who"><strong>' + n + ' of ' + LISTED.length + ' articles read</strong><span>' +
        (next ? 'Next: ' + esc(next.name) + ' (' + next.have + '/' + next.need + ')' : 'You\'ve earned every reading achievement!') + '</span></span>' +
        '<span class="you-go">Progress <span aria-hidden="true">&rarr;</span></span></a>';
    }
    box.innerHTML = out; box.hidden = !out;
    if (invite) invite.hidden = !!k;
  }
  draw();
  if (window.NaperKids) window.NaperKids.on(draw);
  window.addEventListener('storage', function(e){ if (e.key === READ_KEY){ draw(); markReadCards(); } });
}

function initReadMark(){
  var box = $('#readMark');
  if (!box || !box.dataset.slug) return;
  var slug = box.dataset.slug, pill = $('#aRead');
  function draw(){
    var s = readState(), when = s.read[slug], n = readCount(s), total = LISTED.length;
    if (pill){
      pill.hidden = !when;
      pill.innerHTML = when ? '<span aria-hidden="true">&#10003;</span> Read' : '';
    }
    box.classList.toggle('done', !!when);
    box.innerHTML = when ?
      '<p class="rm-h"><span class="rm-check" aria-hidden="true">&#10003;</span> You marked this as read on ' + esc(fmtDay(when)) + '.</p>' +
        '<p class="rm-sub">' + n + ' of ' + total + ' articles read. <a href="my-kids.html#reading-h">See your progress</a> &middot; ' +
        '<button type="button" class="link-btn" id="rmUndo">Mark as unread</button></p>' :
      '<p class="rm-h">Finished reading?</p>' +
        '<p class="rm-sub">Mark it read to track your progress and earn achievements. Saved only in this browser.</p>' +
        '<button type="button" class="qs-btn rm-btn" id="rmDo"><span aria-hidden="true">&#10003;</span>&nbsp;Mark as read</button>';
    box.hidden = false;
    var b = $('#rmDo', box) || $('#rmUndo', box);
    b.addEventListener('click', function(){
      var st = readState();
      if (st.read[slug]) delete st.read[slug];
      else { st.read[slug] = today(); celebrate(st) || readToast('Marked as read. ' + readCount(st) + ' of ' + LISTED.length + ' done.'); }
      store(READ_KEY, st);
      draw();
      var nb = $('#rmDo', box) || $('#rmUndo', box); if (nb) nb.focus();
    });
  }
  draw();
}

/* ------------------------------------------------------------ article: the
   section list marks the section you're in, and a gold bar along the top of the
   screen shows how far down the article you are. */
function initReading(){
  var links = $$('.toc a'), text = $('.a-body'), bar = $('#readBar');
  if (!text) return;
  // The list is on the page twice (beside the text on wide screens, folded at the
  // top on narrow ones), so each heading id maps to every link that points to it.
  var map = {}, now = '', waiting = false;
  links.forEach(function(a){ var id = a.getAttribute('href').slice(1); (map[id] = map[id] || []).push(a); });
  var heads = Object.keys(map).map(function(id){ return document.getElementById(id); }).filter(Boolean);
  function draw(){
    waiting = false;
    var view = window.innerHeight, box = text.getBoundingClientRect(), long = box.height - view;
    if (bar){
      bar.classList.toggle('on', long > 0 && box.top < 0);
      bar.style.setProperty('--p', long > 0 ? Math.max(0, Math.min(1, -box.top / long)).toFixed(4) : 0);
    }
    var cur = '';
    heads.forEach(function(el){ if (el.getBoundingClientRect().top < view * 0.3) cur = el.id; });
    if (cur === now) return;
    now = cur;
    links.forEach(function(a){ a.classList.remove('active'); a.removeAttribute('aria-current'); });
    (map[cur] || []).forEach(function(a){
      a.classList.add('active'); a.setAttribute('aria-current', 'location');
      // Keep it in sight in a list that's taller than the screen (scrolls the list, not the page).
      var list = a.closest('.toc');
      if (list && list.scrollHeight > list.clientHeight) list.scrollTop = Math.max(0, a.offsetTop - list.clientHeight / 2);
    });
  }
  function ask(){ if (!waiting){ waiting = true; requestAnimationFrame(draw); } }
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  draw();
  // Picking a section in the folded list closes it, so the section shows.
  $$('.toc-fold a').forEach(function(a){ a.addEventListener('click', function(){ var d = a.closest('details'); if (d) d.open = false; }); });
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

window.NaperGuide = { TOOLS: TOOLS, TOOL_META: TOOL_META, toolShell: toolShell, h: h, esc: esc, store: store, showPicked: showPicked, $: $, $$: $$ };

document.addEventListener('DOMContentLoaded', function(){
  initReadTracker();
  initHub();
  initHubYou();
  initReadMark();
  initReading();
  initTools();
});
})();

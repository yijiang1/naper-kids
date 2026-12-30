/* NaperStars: the children saved in this browser, shared by every page.

   The map page (inlined by build.py) and the guide pages (linked as ../kids.js)
   both read and write the same localStorage entry, nk-quests, through this
   file, so a child added on My kids shows in the header, the guide and the
   map. Nothing here is sent anywhere. Plain ES5 so it runs everywhere the
   guide does.

   nk-quests: {v:1, kids:[{id, name, birth, done:{key: date}, logs:{quest: [..]},
   foods:[{n, d}], visits:{venueId: {d, c, n}}}], cur}
   nk-read (guide.js): {read:{slug: date}, seen:[badge ids]} */
(function(){
  'use strict';
  var KEY = 'nk-quests', READ_KEY = 'nk-read';

  function pad(n){ return (n < 10 ? '0' : '') + n; }
  function isoDate(d){ return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseIso(s){
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    if (!m) return null;
    var d = new Date(+m[1], +m[2] - 1, +m[3]);
    return d.getMonth() === +m[2] - 1 ? d : null;
  }
  function today(){ var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function uid(){ return 'k' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); }
  function esc(s){
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function read(key){ try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; } }
  function write(key, val){ try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch (e) { return false; } }

  // Accept only the shape this site writes, so an imported file can't add anything else.
  function clean(raw){
    var out = { v: 1, kids: [], cur: null };
    if (!raw || !Array.isArray(raw.kids)) return out;
    raw.kids.forEach(function(k){
      if (!k || typeof k !== 'object') return;
      var kid = { id: String(k.id || uid()).slice(0, 40), name: String(k.name || 'My child').slice(0, 40),
        birth: parseIso(k.birth) ? k.birth : '', done: {}, logs: {}, foods: [], visits: {} };
      if (k.done && typeof k.done === 'object') Object.keys(k.done).forEach(function(key){
        if (/^[a-z0-9:_-]{1,80}$/i.test(key) && parseIso(k.done[key])) kid.done[key] = k.done[key];
      });
      if (k.logs && typeof k.logs === 'object') Object.keys(k.logs).forEach(function(q){
        if (!/^[a-z0-9-]{1,40}$/.test(q) || !Array.isArray(k.logs[q])) return;
        kid.logs[q] = k.logs[q].filter(function(e){ return e && parseIso(e.d); }).slice(0, 400).map(function(e){
          var m = {};
          if (e.m && typeof e.m === 'object') Object.keys(e.m).forEach(function(id){
            var n = Number(e.m[id]); if (/^[a-z0-9-]{1,30}$/.test(id) && isFinite(n)) m[id] = n;
          });
          return { d: e.d, m: m, note: String(e.note || '').slice(0, 200) };
        });
      });
      if (Array.isArray(k.foods)) kid.foods = k.foods.filter(function(f){ return f && f.n && parseIso(f.d); }).slice(0, 500)
        .map(function(f){ return { n: String(f.n).slice(0, 40), d: f.d }; });
      // Places visited on the map: venue id -> date, category and name (so My kids
      // can show them without loading the map's data).
      if (k.visits && typeof k.visits === 'object') Object.keys(k.visits).slice(0, 1000).forEach(function(id){
        var v = k.visits[id];
        if (!/^[a-z0-9-]{1,80}$/.test(id) || !v || !parseIso(v.d)) return;
        kid.visits[id] = { d: v.d, c: String(v.c || '').slice(0, 60), n: String(v.n || '').slice(0, 120) };
      });
      out.kids.push(kid);
    });
    out.cur = raw.cur && out.kids.some(function(k){ return k.id === raw.cur; }) ? raw.cur : (out.kids[0] ? out.kids[0].id : null);
    return out;
  }

  function load(){ return clean(read(KEY)); }
  // source names the part of the page that saved, so it can skip redrawing itself.
  function save(st, source){ var ok = write(KEY, st); paintNav(st); fire(source || ''); return ok; }
  function current(st){
    st = st || load();
    for (var i = 0; i < st.kids.length; i++) if (st.kids[i].id === st.cur) return st.kids[i];
    return null;
  }
  // Whole months old (negative before birth, null with no date).
  function months(birth, on){
    var b = parseIso(birth); if (!b) return null;
    var d = on || today();
    var m = (d.getFullYear() - b.getFullYear()) * 12 + (d.getMonth() - b.getMonth());
    if (d.getDate() < b.getDate()) m--;
    return m;
  }
  function ageText(m){
    if (m === null) return '';
    if (m < 0) return 'not born yet';
    if (m < 1) return 'newborn';
    if (m < 24) return m + (m === 1 ? ' month' : ' months') + ' old';
    var y = Math.floor(m / 12), r = m % 12;
    return y + ' years' + (y < 6 && r ? ', ' + r + (r === 1 ? ' month' : ' months') : '') + ' old';
  }
  // Achievements unlocked: ticks, foods tried, days logged and places visited.
  function count(k){
    if (!k) return 0;
    var n = Object.keys(k.done).length + k.foods.length + Object.keys(k.visits || {}).length;
    Object.keys(k.logs).forEach(function(q){ n += k.logs[q].length; });
    return n;
  }
  function level(k){ return 1 + Math.floor(count(k) / 10); }

  /* Explorer badges: one per kind of place on the map, lit by the first visit,
     with a second and third star at 3 and 10 visits. */
  // k and i are the category's color and glyph, as on the map (CATEGORY_COLORS and
  // CATEGORY_ICONS in index_template.html).
  var EXPLORE = [
    { c: 'Parks & Playgrounds', label: 'Playground explorer', k: '#3F6B4F', i: '<path d="M2 4h20M5 4 3 21M19 4l2 17M9 4v11M15 4v11M6.5 15h11"/>' },
    { c: 'Museums & Indoor Play', label: 'Museum explorer', k: '#8B5FBF', i: '<path d="M3 22h18M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 2l8 5H4z"/>' },
    { c: 'Libraries', label: 'Library explorer', k: '#B5622E', i: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2zM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>' },
    { c: 'Nature & Zoos', label: 'Animal explorer', k: '#5C7A3A', i: '<circle cx="5.5" cy="11" r="1.6"/><circle cx="9.5" cy="6" r="1.6"/><circle cx="14.5" cy="6" r="1.6"/><circle cx="18.5" cy="11" r="1.6"/><path d="M12 12c-3 0-5 3.2-5 5.2 0 1.6 1.3 2.3 2.7 2.3 1 0 1.5-.5 2.3-.5s1.3.5 2.3.5c1.4 0 2.7-.7 2.7-2.3 0-2-2-5.2-5-5.2z"/>' },
    { c: 'Forest Preserves & Trails', label: 'Trail explorer', k: '#2E5339', i: '<path d="M12 2.5 6.5 10H9l-4 6h14l-4-6h2.5z" fill="currentColor"/><path d="M12 16v5.5"/>' },
    { c: 'Farms & Seasonal Fun', label: 'Farm explorer', k: '#B08A1E', i: '<path d="M12 7c-2-1.5-6-1-7.5 2S4 17 7 19.5c1.6 1.3 3.4 1 5 0 1.6 1 3.4 1.3 5 0 3-2.5 4-7.5 2.5-10.5S14 5.5 12 7z"/><path d="M12 7c-1 3-1 9 0 12.5M12 7V3.5l2-1"/>' },
    { c: 'Splash Pads & Pools', label: 'Splash explorer', k: '#3E86A0', i: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>' },
    { c: 'Restaurants', label: 'Foodie explorer', k: '#C2417C', i: '<path d="M3 2v7a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6a2 2 0 0 0 2 2h3zm0 0v7"/>' },
    { c: 'Skating', label: 'Skating explorer', k: '#4A6FD1', i: '<path d="M5 3v10a2 2 0 0 0 2 2h10a3 3 0 0 0 3-3c0-1.1-.9-2-2-2l-6-1-1-6zM3 19h16a3 3 0 0 0 3-3M8 15v4M16 15v4"/>' },
    { c: 'Active Play', label: 'Active play explorer', k: '#E06A2C', i: '<circle cx="12" cy="4" r="2"/><path d="M6 8l6 3 6-3M12 11v4l-3 3M12 15l3 3M3 21h18"/>' },
    { c: 'Bowling & Arcades', label: 'Bowling explorer', k: '#C24E4E', i: '<path d="M6 11h4M8 9v4M15 12h.01M18 10h.01M17.3 5H6.7a4 4 0 0 0-4 3.6C2.6 9.4 2 14.5 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.4-1.4a2 2 0 0 1 1.4-.6h4.4a2 2 0 0 1 1.4.6L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.5-.6-6.6-.7-7.3A4 4 0 0 0 17.3 5z"/>' },
    { c: 'Mini Golf & Go-Karts', label: 'Mini golf explorer', k: '#2E9E6B', i: '<path d="M8 20V3l9 4-9 4"/><ellipse cx="11" cy="20" rx="7" ry="1.6"/>' }
  ];
  function explorer(k){
    var by = {};
    Object.keys((k && k.visits) || {}).forEach(function(id){ var c = k.visits[id].c; by[c] = (by[c] || 0) + 1; });
    return EXPLORE.map(function(e){
      var n = by[e.c] || 0;
      return { c: e.c, label: e.label, k: e.k, i: e.i, n: n, stars: n >= 10 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0 };
    });
  }
  function toggleVisit(venue){
    var st = load(), k = current(st);
    if (!k || !venue || !venue.id) return null;
    var was = !!k.visits[venue.id];
    if (was) delete k.visits[venue.id];
    else k.visits[venue.id] = { d: isoDate(today()), c: String(venue.category || ''), n: String(venue.name || '') };
    save(st, 'map');
    return { kid: k, on: !was };
  }
  function toggleDone(key, source){
    var st = load(), k = current(st);
    if (!k) return null;
    if (k.done[key]) delete k.done[key]; else k.done[key] = isoDate(today());
    save(st, source);
    return { kid: k, on: !!k.done[key] };
  }
  function setCurrent(id, source){ var st = load(); if (st.kids.some(function(k){ return k.id === id; })){ st.cur = id; save(st, source); } }

  /* One backup file for everything this site keeps on the device: the
     children (quests, achievements, logs, foods, places visited) and the
     guide's reading progress. Older quests-only files still restore. */
  function backup(){
    var st = load();
    return { app: 'naper-kids', saved: isoDate(today()), v: 2, kids: st.kids, cur: st.cur, read: read(READ_KEY) || null };
  }
  function cleanRead(r){
    var out = { read: {}, seen: [] };
    if (!r || typeof r !== 'object') return out;
    if (r.read && typeof r.read === 'object') Object.keys(r.read).slice(0, 500).forEach(function(s){
      if (/^[a-z0-9-]{1,80}$/.test(s) && parseIso(r.read[s])) out.read[s] = r.read[s];
    });
    if (Array.isArray(r.seen)) out.seen = r.seen.filter(function(x){ return /^[a-z0-9-]{1,40}$/.test(String(x)); }).slice(0, 100);
    return out;
  }
  // Merges a backup into what's saved: children by id (the file's copy wins),
  // read articles kept from both, the earlier date where both have one.
  function restore(raw){
    var inc = clean(raw), st = load(), res = { kids: inc.kids.length, read: 0 };
    inc.kids.forEach(function(nk){
      var i = st.kids.map(function(k){ return k.id; }).indexOf(nk.id);
      if (i >= 0) st.kids[i] = nk; else st.kids.push(nk);
    });
    if (inc.kids.length){ st.cur = inc.cur || st.cur; write(KEY, st); paintNav(st); }
    if (raw && raw.read){
      var mine = cleanRead(read(READ_KEY)), theirs = cleanRead(raw.read);
      Object.keys(theirs.read).forEach(function(s){
        if (!mine.read[s] || theirs.read[s] < mine.read[s]) mine.read[s] = theirs.read[s];
      });
      theirs.seen.forEach(function(x){ if (mine.seen.indexOf(x) < 0) mine.seen.push(x); });
      res.read = Object.keys(theirs.read).length;
      write(READ_KEY, mine);
    }
    fire('restore');
    return res;
  }
  function download(){
    var blob = new Blob([JSON.stringify(backup(), null, 1)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'naper-kids-backup-' + isoDate(today()) + '.json';
    document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  /* Listeners: pages redraw their kid bits when another part of the page (or
     another tab) changes what's saved. */
  var subs = [];
  function on(fn){ subs.push(fn); }
  function fire(source){ subs.forEach(function(fn){ try { fn(source); } catch (e) {} }); }
  window.addEventListener('storage', function(e){
    if (e.key === KEY || e.key === READ_KEY || e.key === null){ paintNav(); fire('other-tab'); }
  });

  /* The header's "My kids" item shows the current child's name and level. */
  function paintNav(st){
    var a = document.querySelector('.nav-kids'); if (!a) return;
    st = st || load();
    var k = current(st), chip = a.querySelector('.nav-kid'), label = a.querySelector('.nav-kids-label');
    if (!chip || !label) return;
    if (!k){ chip.hidden = true; label.hidden = false; a.removeAttribute('title'); a.removeAttribute('aria-label'); return; }
    var lv = level(k);
    chip.innerHTML = '<span class="nav-kid-dot" aria-hidden="true">' + esc(k.name.charAt(0).toUpperCase()) + '</span>' +
      '<span class="nav-kid-name">' + esc(k.name) + '</span><span class="nav-kid-lv">Lv ' + lv + '</span>';
    chip.hidden = false; label.hidden = true;
    a.title = 'My kids: ' + k.name + ', level ' + lv;
    a.setAttribute('aria-label', 'My kids: ' + k.name + ', level ' + lv);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ paintNav(); });
  else paintNav();

  window.NaperKids = {
    KEY: KEY, READ_KEY: READ_KEY, load: load, save: save, clean: clean, current: current, setCurrent: setCurrent,
    months: months, ageText: ageText, count: count, level: level, explorer: explorer,
    toggleVisit: toggleVisit, toggleDone: toggleDone, backup: backup, restore: restore, download: download,
    on: on, paintNav: paintNav, isoDate: isoDate, parseIso: parseIso, today: today, uid: uid, esc: esc
  };
})();

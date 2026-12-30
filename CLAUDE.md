# NaperStars — dev notes

A single-file personal dashboard of kid-friendly places. Started as a
Naperville, IL-only list; as of Sep 2026 the scope is the whole Chicago
metro area (`update_venues.py`'s `CENTER` is still Naperville — it's just
the personal reference point for distance-sort/"near me", not a scope
limit — with a ~55 mi `MAX_CANDIDATE_DISTANCE_M` covering the six-county
metro). Renamed from "Naper Kids" to **NaperStars** in Dec 2026, with a
night-sky redesign (navy, star gold, indigo; see DESIGN.md). Only what visitors
read was renamed: the repo, the Pages URL, the `naperkids_*` `localStorage`
keys, the bot and the Worker (`naper-kids-sound`, D1 `naper-kids`) keep the old
name on purpose, since changing them would lose saved favorites or break the
ratings. No build system beyond a tiny Python script — this stays plain
HTML/CSS/JS on purpose so it keeps working as one portable, offline-capable
file.

## Read DESIGN.md first

`DESIGN.md` is the design guide: page width and layout, the shared header and
how to add a page to the nav, color tokens, type, spacing, cards, buttons,
chips, badges, filters, drawings and animation, phone rules, accessibility, and
a checklist for any new page. Follow it for every page or component you add,
and update it when you add a shared component or change a token.

## How the pieces fit together

- **`venues.json`** — the actual content. `venues` is the curated list (158
  entries as of Dec 2026: id, name, category, lat/lng, address, rating, phone, website,
  hours, cost, age, note, plus `place_id` once the updater has matched it
  to Google). Also hand-curated, and always optional (missing = the
  default): `season` (`"year-round"` (default) / `"summer"` / `"winter"` /
  `{"from": M, "to": M}`, generous month ranges — see 1.1 in ROADMAP.md),
  `tags` (fixed vocabulary — `restrooms`, `fenced`, `shade`, `stroller`,
  `food`, `water-play`, `picnic`, `parking`, `sensory`), `indoor` (`true` /
  `"partly"` / omitted for outdoor), and `kids_menu` (see below; *required*
  for the `Restaurants` category, optional for anything else). `candidates` is a holding pen for
  places the updater found that nobody has curated yet; the page ignores
  it. This is what changes most often. A third list, `care`, holds the
  **Kids' care** providers (see below): hand-researched, never searched
  for by category; the updater looks each entry up by name + address
  (`refresh_care()`, accepted only within `CARE_MATCH_RADIUS_M` with a
  `CARE_MATCH_NAME_SCORE` name overlap) and fills in only `place_id`,
  `rating` and `rating_count`. Google's phone/address/website are never
  copied onto care entries (they disagreed with the providers' own sites);
  care results never become candidates.
- **`site.css` + `site_shell.py`** — the one shared design for every page
  (Dec 2026): color/radius/font tokens and the one page width (`--wrap-w`), base type, the header (star logo +
  "NaperStars", the Map / Parenting guide pill nav, a
  search slot), the page intro (`.page-intro` title + lede), `.chip`,
  `.search-input` and the footer band. `site_shell.site_header()` writes the
  header markup for both builds, so the nav can't drift between pages. Change
  the look here, not per page. Both nav items are plain links on every page.
  `.seg`/`.seg-item` is the small segmented switch (the map page's "Show"
  switch) in the same pill look.
- **`index_template.html`** — the real source of the page: markup, CSS, and
  all JS logic (filtering, sorting, the map, favorites, voting). Placeholders:
  `/*__SITE_CSS__*/` (site.css is inlined there, so `index.html` stays one
  self-contained file), `__SITE_HEADER__` and `__VENUES_JSON__`. Its own CSS
  only adds the map page's parts and keeps its denser 15px body text; the
  intro's title (`#pageTitle`) and blurb switch with the mode.
- **`build.py`** — reads `venues.json` + `index_template.html`, fills in the
  shared CSS and header and the data, writes `index.html`. Run this after
  editing any of those files (site.css too).
- **`index.html`** — the generated, self-contained output. This is what
  actually gets opened / hosted / shared. **Don't hand-edit this file** —
  edits get overwritten on the next build. Edit `index_template.html` or
  `venues.json` instead, then rebuild.
- **`update_venues.py`** — refreshes `venues.json` from the Google Places
  API (needs a `GOOGLE_PLACES_API_KEY` env var). It never removes a venue,
  never changes a venue's category or name, and never touches the
  hand-curated `note`, `hours`, `cost`, `age`, `season`, `tags`, `indoor`,
  `kids_menu`, `sound`, or `sensory_support` fields; it only refreshes rating/address/phone/website/lat/lng, and only
  when Google actually returns a value. Google results are matched to
  existing venues by `place_id`, then by id slug (only within 2 km and only
  if the venue has no different `place_id`; see `SLUG_MATCH_RADIUS_M`), then
  by "within 150 m and names mostly overlap" (see `MATCH_RADIUS_M` /
  `MATCH_NAME_SCORE`). If every search fails, it exits 1 without touching
  `venues.json`, so the weekly run shows red instead of a fake fresh date.
  Unmatched results go to `candidates`, except second Google listings of an
  already-matched venue and anything beyond `MAX_CANDIDATE_DISTANCE_M`
  (~55 mi, covering the Chicago six-county metro) from `CENTER`, which are
  dropped. Google's raw formatting is
  tidied on the way in (`clean_*` helpers): no trailing ", USA", phones as
  `(630) 555-1234`, `utm_*` stripped from websites, coordinates rounded to
  7 decimals. Keep hand-entered data in those same shapes so diffs stay
  quiet.
- **`test_update_venues.py`** — runs the updater against a fake Places API
  on a temp copy of the data and asserts nothing curated is lost or
  duplicated. Stdlib only. Run it after any change to the updater.
- **`check_data.py`** — validates `venues.json`: required fields present,
  ids unique clean slugs, coordinates within ~90 km of `center`, rating in
  0–5, `season`/`tags`/`indoor` restricted to their vocabularies, and
  `kids_menu` well-formed (and, separately, the `care` list — see the Kids'
  care bullet below) (http(s) `url`, `checked` date, non-empty sections
  and items, no unknown keys — so a typo like `prise` fails loudly instead of
  silently not rendering; every `Restaurants` venue must have one). Only
  checks `venues`, not `candidates` (those are allowed to be incomplete).
  Runs in the weekly workflow right before `build.py` so a bad hand edit
  never gets baked into `index.html`; also worth running by hand after
  editing `venues.json`.
- **`CARE.md`** — the Kids' care research log (source conflicts, gaps on
  first-party pages, leads, backlog). Same idea as `RESTAURANTS.md`: update it
  when you add or rule out a provider.
- **`RESTAURANTS.md`** — the restaurant research log: confirmed "no kids menu"
  verdicts, closed/not-in-Naperville dead ends, leads that need another
  attempt, and a backlog. Not read by any script; it exists so research isn't
  repeated. Update it whenever a restaurant is added, ruled out, or retried.
- **`ROADMAP.md`** — prioritised ideas with the data fields each one needs.
  Check it before adding fields to `venues.json` so new work lines up with
  what's planned; tick items off there as they land.
- **`.github/workflows/update-venues.yml`** — GitHub Actions job that runs
  `update_venues.py`, then `check_data.py`, then `build.py` every Monday
  and commits both `venues.json` and the rebuilt `index.html`. Skips itself
  if the `GOOGLE_PLACES_API_KEY` secret is missing. Because the bot commits
  `index.html`, always `git pull` before local work; if `index.html` ever
  conflicts, don't merge it by hand — run `build.py` and take that.

## Parenting guide (`guide/`)

A second kind of content, separate from the map: a sourced knowledge base on
raising kids, from planning a pregnancy to the teen years. It is a set of
static pages, linked from the "Parenting guide" pill in the header (next to
"Map").

- **Sources live in `guide/src/`.** `site.json` lists the 7 life stages
  (pregnancy, newborn, baby, toddler, preschool, school, teen; each with a
  color and a white-stroke SVG icon), the 8 topics and the interactive tools.
  Each article is `guide/src/articles/<slug>.html`: a JSON header in a
  `<!--meta {...} -->` comment (`title`, `summary`, `stages`, `topics`,
  `reviewed`, `sources`, optional `keywords`, `order`, `medical`), then body
  HTML. The first stage is the article's home: on the hub's "All ages" view
  it shows only there; picking a stage shows every article tagged with it,
  split into "Mostly for this age" (tagged with at most `FOCUS_MAX_STAGES`
  stages) and "Across many ages". Card kickers show the stage range
  ("Toddler – Teen"), not every stage.
- **Hub age view:** `ol.timeline#stageList` is a dot-on-a-line timeline that
  fits all 7 stages on a phone (short labels). "All ages" resets it, and a
  birthday/due-date box (`initAgeFinder` in guide.js, never saved) picks the
  stage. With one age picked, `#results` gets `.one-stage`: its panel shows
  previous/next age buttons and "Tools for this age" chips, and the bottom
  tools strip (`#toolsStrip`) hides. The `#stage=…&topic=…` hash still works.
  Under 520px the stage names alternate above and below the line (no
  wrapping, age ranges hidden); keep phone overrides after the base rules
  they change, or the base rule wins. Check widths down to 320px.
- **Citations are `[[key]]` or `[[a,b]]`** in the body, where each key is in
  `sources` (`org`, `title`, `url` (https), `accessed` date, optional `date`
  and `note`). `build_guide.py` numbers them in order of first use and writes
  the Sources list. It fails on an unknown key, an uncited source, an unknown
  stage/topic/tool, or a bad date, so a typo can't ship.
- **`python3 build_guide.py`** writes `guide/index.html` (hub: search box,
  age timeline, topic chips, cards, tools list), `guide/<slug>.html` and
  `guide/search-index.js`, and deletes pages whose source is gone. Those are
  generated: edit `guide/src` and rerun. `--check` validates without writing.
  `guide/guide.css` (guide-only styles on top of `../site.css`), `guide/guide.js`
  (hub filters/search, table of contents) and `guide/tools.js` (the tools) are
  hand-written. After editing `site.css` or `site_shell.py`, rerun
  `build.py`, `build_guide.py` and `build_classes.py`. Also rerun `build_guide.py` after editing
  `guide.css`, `guide.js` or `tools.js`: pages link them with a hash of their
  contents (`tools.js?v=...`) so browsers don't keep a cached old copy, and
  `--check` fails while those hashes are stale.
- **`guide/ms-anim.js`** holds the small looping drawings for the milestone
  "How to help" tips, one per tip, lined up with `MS_HELP` in `tools.js`. It is
  hand-written too, and stamped like the others, but pages only name it in a
  `<script type="text/x-lazy" id="ms-anim-js">` tag: `tools.js` loads it the
  first time someone opens a How to help, so other visits don't download it.
  Rerun `build_guide.py` after editing it.
  It also holds `MS_ANIM.art`, looping drawings for articles: an article puts
  `<figure class="art-anim"><span class="ms-anim-slot" data-a="art NAME I"></span><figcaption>...`
  (in a `div.anim-row`), and `tools.js` loads `ms-anim.js` when one of those
  figures comes near the screen.
- **`guide/newborn-day.js`** is the newborn day practice simulator (tool
  `newborn-day`, hosted by `newborn-day-simulator.html`): one scripted day 5 at
  home as a list of scenes, each choice with a verdict, a short "why", source
  keys and a guide link. It loads lazily like `ms-anim.js` (a
  `text/x-lazy` tag `#newborn-day-js`; `T['newborn-day']` in `tools.js` loads it
  when the tool nears the screen) and draws its pictures from
  `MS_ANIM.art.nb` in `ms-anim.js` (`window.NaperMsAnimLoad()` asks for that
  file). Its `SRC` keys and URLs must match the host article's sources;
  `build_guide.py --check` compares them. "What if" scenes (`drill: true`) are
  practice and never change the care log. Progress stays in `localStorage`
  (`nk-newborn-day`). Change the scenes and the article's text together.
- **Tools** are `<div data-tool="id"></div>` in an article body; `tools.js`
  draws them into every `div[data-tool]` (the hub's links to them use
  `data-tool-link`: before Dec 2026 they used `data-tool` too and every tool
  got drawn, squashed, inside its link card on the hub). Charts go through
  `chartInto(host, min, draw)`, which draws the SVG at the width it actually
  gets (up to 820px) so text stays at real size, redraws when the width
  changes, and lets a chart that needs more than `min` scroll sideways with a
  hint (due date 640, prenatal 680, checkups 560). Range bars (weight gain,
  sleep, formula) share `rangeBars()`, which stacks each label above its bar
  under 560px. Tools are SVG built in JS (no libraries, no network), and every number they
  use is cited in the article that hosts them, named in a comment above each
  data block. Change the article and the tool together. Anything a visitor
  types (dates, weights, milestone ticks) stays in `localStorage`.
- **Content rules.** Primary sources first (AAP/HealthyChildren, ACOG, CDC,
  NIH, NHTSA, CPSC, FDA, USDA, HHS, Illinois statutes and agencies, the two
  Naperville districts); every factual claim cited; own words, no copied
  passages; every diagram drawn for this site (inline SVG in the article or
  generated in `tools.js` or `ms-anim.js`), never copied from a source. Each page shows
  "Last reviewed" and a not-medical-advice note (set `"medical": false` to
  drop the note on non-health pages). When bodies disagree (the 2025-26
  federal vs AAP vaccine schedules), show both and say so, without taking
  sides. Re-review pages when their sources change and bump `reviewed`.
- No image renderer is available in the cloud sessions (no rsvg, cairo or
  browser), so SVG layouts were checked by coordinates, not by eye; worth a
  look in a real browser after large diagram changes.

## Classes & lessons (`classes.html`)

A directory of places that run kids' classes, lessons, camps and leagues
(dance, swim, martial arts, music, STEM, sports and more), linked from the
"Classes" pill in the header. Built Dec 2026 from naperkids.com's listings,
used only as leads: every entry was confirmed on the provider's own site and
written in our own words; no text, ratings or images were copied. The
research log, with every lead left out and why, is `CLASSES.md`.

- **`classes.json`** holds `updated` and `programs`. Each program has `id`
  (slug), `name`, `category` (one of `CATEGORIES` in `build_classes.py`),
  `offers` (short tags), `formats` (any of classes, private lessons, camps,
  teams & leagues), `town`, `website`, `note` (our own words) and `checked`
  (date read on its own site); optional `ages` (the site's own wording),
  `age_min`/`age_max` (rough numbers for the age filter), `address`,
  `phone` ("(630) 555-1234"), `cost`, `special_needs`, `free_trial`, `lead`.
  Unknown keys fail the build.
- **`python3 build_classes.py`** validates it and writes `classes.html` from
  `classes_template.html`, inlining `site.css`, `kids.js` and the data.
  `--check` validates and fails if `classes.html` is stale. Rerun it after
  editing `classes.json`, the template, `site.css` or `site_shell.py`.
- The page filters by category, age band (an overlap test; entries without
  numeric ages always match), town, kind, free trial, special needs and a
  text search, and keeps the state in the URL hash (`#cat=Dance&age=preschool`).
- Programs change by season: re-check an entry on its own site and bump
  `checked` before trusting old dates in a `note`.

## Workflow

```bash
# after hand-editing venues.json:
python3 check_data.py

# after editing venues.json or index_template.html:
python3 build.py

# then check it locally:
python3 -m http.server 8000   # visit http://localhost:8000

# after editing guide/src (articles, site.json):
python3 build_guide.py

# after editing classes.json or classes_template.html:
python3 build_classes.py

# after editing update_venues.py:
python3 test_update_venues.py
```

A quick way to catch a JS syntax slip in the template without opening a
browser: pull the inline `<script>` out, swap `__VENUES_JSON__` for `{}`,
and run `node --check` on it. (The first commit shipped with a missing
`function ageOverlaps(v){` line and nothing rendered — cheap to prevent.)

## Constraints worth keeping in mind

- **Zero build tooling** (no npm, no bundler) — keep it that way. It should
  always be openable by just double-clicking `index.html`.
- **Python scripts must run on 3.6.** On the dev machine, plain `python3`
  is Anaconda's 3.6 with an ASCII default locale, so: always pass
  `encoding="utf-8"` when opening files, and avoid 3.7+ syntax (walrus,
  `dict | dict`, positional-only params, etc.). The GitHub Action uses 3.12.
- **Works fully offline.** All venue data is embedded inline in
  `index.html` as a JS fallback (`VENUES_FALLBACK`). When hosted, the page
  tries `fetch('./venues.json')` first and only falls back to the embedded
  copy if that fails (e.g. opened via `file://`, where fetch of a sibling
  file is blocked). Consequence: after running the updater, `build.py` has
  to be run too or the double-click copy won't see the new data.
- **Venue text is untrusted once the updater runs.** Everything rendered
  from a venue goes through `esc()` in the template; keep it that way when
  adding fields, since names/addresses come straight from Google.
- **Map tiles are fragile — pick providers carefully.** Currently using
  Esri's keyless World Street Map tiles (`server.arcgisonline.com`). We've
  already been burned twice by "free" tile providers changing terms:
  OpenStreetMap's own tile server blocked direct hotlinking, then CARTO
  started requiring an API key shortly after. If Esri breaks too, swap the
  `L.tileLayer(...)` call inside `index_template.html` (not `index.html`),
  then rebuild.
- **Map fitting is deferred while the map is hidden.** On phones the map is
  `display:none` in list view; `fitMapTo()` parks the request in
  `pendingFitBounds` and `showView('map')` applies it. The map is also only
  re-fitted when the *set* of visible venues changes, so starring/voting
  doesn't move it.
- **Every page fills the browser's width (Yi, Dec 2026).** `--wrap-w` in
  `site.css` is `none` and `--gutter` is the side margin, for every page (see
  DESIGN.md). On the map page `--page-w` is an alias for it,
  used by the toolbars, banners and the list + map; side padding is
  `var(--gutter)`. Change them in `site.css`, never per page or per
  container. (On desktop the map itself is
  *not* bound by it — see the next bullet.) The footer's paragraphs are capped
  at 900px so the fine print stays readable.
- **Desktop (> 860px) is map-first: no list, the card opens in the map.**
  `#list` is `display:none` there and the map runs edge to edge
  (`@media (min-width: 861px)` block, before the phone block). The same
  `buildCard(v, inPopup)` that makes the phone's list cards is the content of
  the Leaflet popup (`renderMarkers()` binds `() => buildCard(v, true)`; phones
  open it as a bottom sheet instead, see the phone-layout bullet). Things that
  bit while building it:
  - **Don't rebuild the pins unless the set of places changed.** Starring or
    voting calls `refresh()`; `renderMarkers()` now returns early when the
    visible ids are unchanged (and the layout hasn't flipped between phone and
    desktop), so the open popup survives. `refreshOpenPopup()` then calls
    `popup.update()` to redraw the card in place, keeping its scroll position.
    A filter/search that changes the set still closes the popup — expected.
  - Leaflet gives popup `<p>`s a 1.3em margin that beats the card's single-class
    rules; the `.card-popup .card .card-name/.card-note/.menu-sum/.menu-foot`
    overrides undo that. New `<p>` classes inside a card need the same.
  - A tall card scrolls inside the popup (`max-height:var(--popup-max)`, set from
    the map's height in `updatePopupMax()`); opening the kids menu or "Best age?"
    calls `keepPopupInView()` (`map.panInside`) so the title isn't pushed off the
    top. Leaflet's own `maxHeight` option isn't used because it only measures
    when the popup opens, not when a `<details>` grows.
  - Selection follows the popup (`popupopen`/`popupclose` → `selectVenue`), not
    the other way round. Tooltips (pin name on hover) are unbound while a popup
    is open because Leaflet re-opens them on click. The "nothing matches"
    message floats over the map (`#mapEmpty`) since there's no list to hold it.
  - `popupAnchor` (-20) is sized for the 1.5x selected pin; change them together.
  - "Sort" is hidden on desktop (nothing to sort); "Near me" instead centers the
    map on you (if you're within 60 mi of `center`).
  - **The filters are a dropdown over the map, not rows above it.** A floating
    `#mapBar` (top-left, clear of Leaflet's zoom buttons) holds a **Filters**
    button with the active-count badge, the three "Where" chips and the result
    count; the button toggles `#filterPanel`, which is the *same element* as the
    phone's full-screen sheet (it lives inside `<main>` so it can be positioned
    over the map). It stays open while you pick filters and closes on Esc, ×, the
    button, a click on empty map, or a place card opening (`closeFilters(false)`
    skips the focus-return). `openFilters()` only locks page scroll and sets
    `aria-modal` on phones. The area chips are rendered twice (`#areaChips` in the
    panel, `#areaBar` in the bar) and `#areaToolbar` is hidden on desktop, so
    only one set shows per layout; `refresh()` updates both badges
    (`#filterBadge` phone, `#filterBadgeDesk`). The map is `--map-h` tall
    (`max(560px, 100vh - 150px)`) so it fits under the ~170px header.
  - Popups leave room for the bar: `autoPanPaddingTopLeft` top is 76 and
    `keepPopupInView()` / `updatePopupMax()` allow for it. If the bar gets
    taller, change those numbers too.
- **The phone layout (≤ 860px) is a different UI, not just a squeezed
  desktop.** A sticky `.appbar` holds the search box and a **Filters**
  button (with an active-count badge); the `.toolbar`s live in
  `#filterPanel`, which is a dropdown over the map on desktop and a
  full-screen sheet on phones; a floating pill (`#btnViewSwitch`) flips List/Map; in map view the
  header/footer hide and the map fills the screen under the bar. Gotchas:
  - There is one `.search-wrap`; `placeSearch()` moves it between the header
    (desktop) and `#appbar` (phone), also on breakpoint change. `isMobile()`
    mirrors the CSS 860px breakpoint — change them together.
  - Call `applyFilters()` (not `refresh()`) from anything that changes the
    set of places (filters, sort, search): it also scrolls the page back to
    the top on phones. Star/vote handlers keep using `refresh()` so the page
    doesn't jump. `showView()` remembers `listScrollY` so leaving the list for
    the map and coming back lands in the same spot.
  - Links inside a card must stop click propagation (the card's own click
    handler used to flip the phone to the map). On phones a tap on the card
    body only highlights it; the "On map" button is the way to the map.
  - Tap targets are 44px and inputs 16px (stops iOS zooming on focus) in the
    `(max-width: 860px), (pointer: coarse)` block, so they also apply to an
    iPad in landscape.
  - The sheet and sticky bar use z-indexes (500/600/2000) that Leaflet's own
    (up to 1000) would otherwise beat — `#map{position:relative;z-index:0}`
    keeps the map in its own stacking context. Keep that line.
  - The List/Map pill is lifted in map view so it doesn't cover Esri's
    attribution line, which their terms require us to show.
  - **The phone's map view is the desktop idea scaled down.** Tapping a pin
    doesn't open a Leaflet popup (a 380px bubble doesn't fit a 390px screen);
    `renderMarkers()` wires `marker.on('click')` to `openMapCard()`, which fills
    `#mapCard` with the same `buildCard(v, true)` and slides it up over the bottom
    of the map. `keepPinAboveCard()` pans so the pin sits in what's left (above
    the sheet; beside it when the card is docked left on a small tablet >= 600px
    or right on a phone in landscape, per the CSS) and is also what
    `keepPopupInView()` does when a menu opens. The card closes with the x,
    Esc, a tap on empty map, a downward drag on its handle, leaving for the list,
    or any change to the set of places (the map re-fits then). While it's open
    the List/Map pill is hidden (`body.card-open`). Don't call `marker.openPopup()`
    on a phone; there's no popup bound.
  - The three "Where" chips float over the top of the phone's map in the same
    `#mapBar` the desktop uses (Filters button and count hidden, since the sticky bar
    has them), with the Leaflet zoom buttons pushed to `top:56px` beneath. They
    carry two labels (`.long`/`.short`; "Naperville", "+ Neighbors", "Chicago area"
    under 520px) because the full wording is wider than a 360px phone. The row
    is `pointer-events:none` except for the chips so it doesn't eat map drags.
  - In Kids' care the 911 note is squeezed to one line in map view
    (`--care-h`) and the map is shortened by it. Before that the map overflowed
    the screen by the banner's height, which hid the attribution and the card.
    `#mapEmpty` (nothing matches) is shown over the phone map too.
- **Map pins are clustered via `leaflet.markercluster`** (cdnjs, next to
  Leaflet). If it fails to load the page falls back to plain pins
  (`L.layerGroup`), so it degrades the same way the tiles do. Selecting a
  venue goes through `focusVenue()`, which zooms to `FOCUS_ZOOM` and lets
  the cluster layer unfold the pin before opening its popup — don't call
  `marker.openPopup()` directly, a clustered pin has no map to open on.
  Each pin is a category-colored circle with a white inline-SVG glyph
  (`CATEGORY_ICONS`, next to `CATEGORY_COLORS` in the template; 24x24 box,
  stroke-based, styled by `.pin svg`). A new category needs an entry in both
  maps — without an icon it falls back to a plain dot. Glyphs were checked at
  the real 14px size, where fine outlines turn to mush (a stroked pine tree
  read as a triangle, so it's filled).
- **Places and Kids' care share one map (Dec 2026, Yi's request).**
  `venues.json` has a `care` array (10 entries as of Oct 2026: 4 hospital
  ERs, 2 urgent care, 4 pediatric dentists). The "Show" switch under the
  title (`#modeSwitch`: Everything / Things to do / Kids' care) calls
  `setMode('all'|'places'|'care')`; `mode` starts as `'all'`, where
  `allVenues = placesData.concat(careData)` (care entries sort after the
  places in the default order, and their categories come last in the chips).
  It clears the filters and search, re-renders chips, list and map, and writes
  the hash: none for Everything, `#places`, `#care` (`modeFromHash()`; old
  `#care` links from the former Kids' care tab still open care alone, and
  `hashchange` is honored). The switch hides itself if there's no `care` list
  (e.g. an older hosted `venues.json`). On load each care entry gets
  `_care = true`, and every per-card choice goes by `isCare(v)`, not the mode,
  because Everything mixes both kinds. What differs by mode: `.places-only`
  controls (free toggle, indoor, out-of-season, age chips, rain hint, the
  places footer) hide in care mode (`body.mode-care`); `.care-only` ones (the
  care footer) hide in places mode (`body.mode-places`); in Everything both
  show, and care entries simply don't match Free/Indoor/Quiet. The 911 banner
  shows in care mode only. Tag chips use `tagLabels()`/`tagOrder()` (care,
  places, or both merged); a card's own tag pills use its kind's labels;
  cards get a Call button (`telHref()`), an "Insurance" fold-out
  (`insuranceHtml()`, see below) and a "Checked <date>" line, a star rating with the review count that links to the place's Google
  page when it has a `place_id` (`ratingHtml()`; the count is shown for care
  only for now — ROADMAP 2.3 would extend it to places), and no "Best age?" votes; search also matches the insurance summary and plan names
  (`insuranceSearchText()`) and the tag labels in care mode only. Care entries have different required fields than
  venues (`phone`, `website`, `checked` required; no `cost`/`age` needed) —
  `check_data.py`'s `check_care()` enforces them, a fixed category list
  (`Hospitals & ER`, `Urgent Care`, `Pediatric Dentists`), the tag vocabulary
  (`CARE_TAG_VOCAB`, keep in step with `CARE_TAG_LABELS`) and that ids don't
  collide with `venues`. Ids are shared across both lists, since favorites are
  keyed by id. A new care category needs entries in `CATEGORY_COLORS` and
  `CATEGORY_ICONS`.
  **Medical data rules:** every fact comes from the provider's own site and
  `checked` is the day it was read; leave a field out rather than guess
  (insurance in particular — only set where a page said something concrete).
  **Insurance** is an object, not text: `summary`, `medicaid` (`listed` /
  `none-listed` / `not-accepted` / `unknown`, kept in step between
  `check_data.py`'s `INSURANCE_MEDICAID` and the template's `MEDICAID_LABELS`),
  optional `plans`, `medicaid_plans` (Illinois Medicaid / HealthChoice
  Illinois plans the page names), `not_accepted` and `note`, plus `source`
  (the provider's or its health system's own page), `source_label` and its
  own `checked` date. A provider that publishes no list still gets an object
  that says so (`medicaid: "unknown"`). It's hand-curated: the updater never
  touches it, and `test_update_venues.py` asserts that.
  **Costs** (`costs`, Dec 2026) is a second fold-out under Insurance
  (`costsHtml()`, `check_costs()`): `summary`, `source`, `source_label`,
  `checked`, plus optional `estimator` (+`estimator_label`), `phone`
  (+`phone_label`), `self_pay` (uninsured discount as the provider states it),
  `charges_file` (+`charges_label`, the hospital's federally required
  standard-charges file), `note` (+`note_source`) and `prices` (a list of
  `{service, price, basis}`). Only put dollar figures in `prices` when they were
  read off the provider's own estimator or file, with `basis` saying exactly
  what the figure is (self-pay estimate, gross charge, range...). Urgent cares
  aren't covered by the hospital price rule; where one publishes no prices the
  card says so and points to the good faith estimate right (CMS page). Same
  hand-curated rules as insurance; the updater test asserts it's untouched.
  Directories were wrong on first contact (Small Smiles' address, Tic Tac
  Tooth's phone), so use them only to find leads. The page carries a "call
  911" banner and a not-medical-advice footer in care mode; keep both.
  See `CARE.md` for conflicts, gaps and leads.
- **The "Where" filter is three nested rings, not a stored field.** `AREAS` /
  `inArea()` in the template: *Naperville only* = the address says
  `, Naperville, IL`; *Naperville + neighbors* = that, or within
  `AREA_NEAR_MILES` (15) of `center`; *Greater Chicago area* = everything, and
  it's the unfiltered default (so it doesn't count toward the filter badge).
  It's by address city rather than radius on purpose — Naperville's limits are
  ragged (Tic Tac Tooth is Naperville at 5.4 mi, IHOP is Aurora at 2.7 mi),
  and a hand-entered `address` is already required. Consequence: a venue's
  address must keep the `City, IL` shape (see the `clean_*` notes above) or
  it falls through to the radius test. 15 mi sits in the empty stretch between
  Blackberry Farm (12.3) and St. Charles (15.7); recheck it if venues land in
  that gap. It applies in both modes (care providers have addresses too) and
  resets with the other filters on a mode switch.
- **"Music volume" (1 = no background music ... 5 = bar-loud) is the one
  shared-across-visitors feature.** Each place card has a second fold-out under
  "Best age?" with five buttons (`soundRowHtml()`, `castSound()`; places only,
  not Kids' care). Ratings go to a Cloudflare D1 database through the Worker in
  `worker/` (setup in `worker/README.md`); the page's `SOUND_API`
  constant holds the Worker's URL and **is empty until someone deploys it**, in
  which case a rating just stays in `localStorage` (`naperkids_sound_v1`) and
  the footer note stays hidden. One row per (place, browser) in a `ratings` table: the browser's
  random id is `naperkids_voter_v1`, so it is anonymous but not tamper-proof
  (clear site data = new voter; the Worker accepts writes only from
  `ALLOWED_ORIGINS` in `worker/wrangler.toml`, only for places in
  `worker/src/venue_ids.js` (written by `build.py`; redeploy after adding a
  place), and lets one IP start at most 5 new voter ids a day). POSTs are
  `text/plain`, so there's no CORS preflight. The last summary is cached in
  `naperkids_soundstats_v1` so averages show instantly on the next visit.
  The summary shown is the visitors' average once there's at least one rating;
  an optional hand-researched `sound` (whole number 1-5, validated by
  `check_data.py`, never touched by the updater) is shown as "~N/5" until then,
  and only where a source actually says so. `worker/test.mjs` (Node 22+) runs the
  Worker's SQL against in-memory SQLite.
  The **Quiet** chip (`quietOnly`, `isQuiet()`) keeps places whose visitor average is
  2.5 or lower, or, with no ratings yet, whose `sound` seed is 2 or lower; unrated
  places are deliberately left out, so it shows little until ratings accumulate.
- **"Sensory support" is a tag plus a sourced note.** `tags` has `sensory` and the
  venue has `sensory_support: {note, url, checked}` (`check_data.py` requires both
  together, http(s) `url`, a date, and no unknown keys). The note says what the
  venue's *own* accessibility page states it offers (headphones, quiet room,
  sensory-friendly hours, sensory bags/maps/social stories), copied by hand like
  a kids' menu; it renders as a blue box under the tags (`sensoryHtml()`) and is
  searchable. 8 venues as of 2026-10-25: DuPage Children's Museum, Shedd, Field
  Museum, Chicago Children's Museum, Brookfield Zoo, Lincoln Park Zoo, Morton
  Arboretum, Griffin MSI. Checked and found *nothing stated*: Adler Planetarium,
  Chicago Botanic Garden, Naperville Public Library's accessibility statement.
  LEGOLAND Chicago's own pages have no sensory page (other LEGOLAND centers do; don't
  carry theirs over). Not yet looked at: Naper Settlement (403 to scripts), Cosley
  Zoo, Peggy Notebaert, nature centers, Urban Air, Main Event, Lucky Strike, the
  libraries' separate Accessibility Services page. Phone-sized facts like hours of
  sensory sessions change often, so notes say "check dates" rather than listing them.
- **Favorites and "Best age?" votes are per-browser only** (`localStorage`
  keys `naperkids_favs_v1` and `naperkids_votes_v1`, no backend). This was
  an explicit choice to avoid standing up a server. The "Music volume"
  rating (above) is the exception and shows the upgrade path if these two ever
  need to be shared: a Cloudflare Worker + D1 like `worker/`.
- **"Near me" needs a secure context** for `navigator.geolocation`: fine on
  GitHub Pages (https), `localhost`, and `file://` in current browsers. The
  button hides itself if the API is missing; permission errors show in the
  status line under the toolbar.
- **Kids menus are copied by hand from the restaurant's own site, never
  guessed.** Shape: `kids_menu: {url, checked, summary?, sections: [{title?,
  note?, items: [{name, price?, desc?}]}]}` — `url` is the restaurant's own
  menu page (shown as "Full menu →"), `checked` is the YYYY-MM-DD you copied
  it (shown on the card — menus rot, so keep it honest), and `price`/`desc`
  are optional because some chains (Culver's, Portillo's) don't post kids'
  prices. Don't trust listicles or search-result summaries for *which*
  restaurants have kids menus: while seeding the first four, aggregator
  results put 2Toots in Naperville (it's Bartlett/Glen Ellyn), listed
  Everdine's (closed 2020), and Lou Malnati's has no dedicated kids menu.
  What worked: Next.js sites embed the menu as JSON in `__NEXT_DATA__`
  (Ramsay's, Culver's locations); Egg Harbor's site 403s curl but renders in a
  real browser. Coordinates come from the restaurant's own page when it
  publishes them, otherwise the US Census geocoder (keyless). In the page,
  `menuHtml()` renders it as a "Kids menu" `<details>` on the card (open
  state kept in `openMenus` like `openVotes`; the click must not bubble to the
  card), search also matches menu item names/descriptions
  (`menuSearchText()`), and a place that matched *only* through its menu opens
  that menu automatically (`matchedOnlyByMenu()`) so it's clear why it showed.
  The `Restaurants` category has its own search in `update_venues.py`, but
  Google can't say what's on a kids menu, so results only ever land in
  `candidates` until someone adds a `kids_menu`.

  The 13 chains (Texas Roadhouse, Cheesecake Factory, Chili's, Chick-fil-A,
  McDonald's, Red Robin, Buffalo Wild Wings, Noodles & Co, Cooper's Hawk,
  Lazy Dog, Panera, Wendy's, Cracker Barrel) were added as **one location per
  chain, the one nearest downtown Naperville** — a dozen identical McDonald's
  cards would just be noise. Their kids menus are the chains' national lists,
  mostly without prices (each entry says so); Lazy Dog, Cooper's Hawk and
  Egg Harbor/Ramsay's post prices. Phone and hours are included only when the
  chain's own location page published them.

  A second batch (same day) added 11 more — Outback, IHOP, MISSION BBQ,
  Steak 'n Shake, McAlister's, Smashburger, Rock Bottom, Uncle Julio's, Honey
  Berry, Home Run Inn and Colonial Cafe — for 28 restaurants in all (32 after
  four Bolingbrook-area picks in Dec 2026: White Fence Farm, Wholey Granoly,
  Honey-Jam Cafe, Tasty Biscuit). Same
  rules, plus what that batch taught: many chains build their menu only after
  you pick a store, so open the *store-specific* menu URL in the browser (Outback:
  `/menu/naperville/category/<id>`; Rock Bottom's Popmenu site: the "Kid's
  Menu" tab, then "Show all items"); some publish a printable PDF or an image
  (McAlister's, Steak 'n Shake, Colonial Cafe) — render PDF pages to PNG with
  PDFKit and *look* at them, because extracted PDF text interleaves columns.
  Never push through a CAPTCHA or bot wall (Red Lobster's ShieldSquare): log
  it in RESTAURANTS.md and move on.

  **`RESTAURANTS.md` is the research log: read it before researching a
  restaurant, and keep it current.** It records what's *not* on the page —
  the one confirmed "no kids menu" (Lou Malnati's), places that aren't (or
  are no longer) in Naperville (2Toots, Everdine's), the leads that do have a
  kids menu but couldn't be read yet (Olive Garden, Maggiano's, Giordano's,
  Panda Express, Jason's Deli, Denny's, Chipotle, Dairy Queen, Red Lobster,
  Biaggi's, ...) with what to try next, a not-yet-researched backlog, and how the research was done
  (OpenStreetMap pool, per-chain verification, PDF text via macOS PDFKit).
  Two lessons from it worth repeating here: OpenStreetMap has stale entries,
  so confirm every store on the chain's own page, and the Census geocoder can
  return the wrong ZIP (McDonald's 516 N River Rd: geocoder 60563, the
  chain's own page 60540), so take address details from the chain.
- **`cost` and `age` are hand-researched fields** — the Places API returns
  neither, so `update_venues.py` is written to never overwrite them. Same
  goes for `season`, `tags`, `indoor`, and `sound`.
- **A CSS class that sets `display` beats the browser's own `[hidden]`
  rule.** `.chip{display:inline-flex}` silently overrode `hidden` on any
  chip (this bit the out-of-season toggle, and had been quietly true of
  the "Near me" button's no-geolocation case too). Fixed with a blanket
  `[hidden]{display:none !important;}`, kept near the top of the
  stylesheet — keep it there if you add more elements that toggle
  `hidden` from JS.
- **The rainy-day hint calls Open-Meteo** (`api.open-meteo.com`, keyless,
  no key/quota to manage) for today's precipitation chance at `center`.
  It's wrapped in try/catch with a 5s abort timeout, so it fails silent on
  `file://`, offline, or if that host ever changes terms — same posture as
  the map tiles, just lower stakes since the page works fine without it.

## Not yet done

- Pushed to a **public** GitHub repo (`origin` = github.com/yijiang1/naper-kids,
  branch `main`; these notes used to say "private", but `gh repo view` reports
  public as of 2026-10-03, so assume everything committed and every Actions
  log is world-readable). The key is never in the repo: `GOOGLE_PLACES_API_KEY` is only
  an Actions secret (and the script sends it in a header, so it can't leak via
  a URL); keep it that way, and restrict the key to "Places API (New)" in
  Google Cloud (not verified that it is). The secret is set and the weekly
  workflow has run successfully against the real API (first run
  2026-09-18: 19 of 22 venues refreshed; Winding Creek Park, DuPage
  Children's Museum and Urban Air weren't in Google's top results, which is
  fine — they just keep their existing data).
- The `candidates` list was fully reviewed and cleared in the Sep 2026
  content pass (ROADMAP.md 2.1/2.2): 26 promoted into `venues`, 18 low-value
  ones deleted (duplicate library branches, a little free library, generic
  distant pools, redundant bowling alleys), plus 13 brand-new Chicago-area
  landmarks hand-added (Shedd Aquarium, Field Museum, Griffin Museum of
  Science and Industry, Lincoln Park Zoo, Chicago Children's Museum,
  Chicago Botanic Garden, Adler Planetarium, Peggy Notebaert Nature Museum,
  LEGOLAND Discovery Center, Naper Settlement, Cantigny Park, Fermilab's
  Lederman Science Center, Phillips Park Zoo). The weekly runs have since
  refilled `candidates` (178 unreviewed entries as of 2026-10-03), so another
  review-and-clear pass is due; the page ignores them meanwhile. Hours/prices for all of these were
  researched, not guessed, but weren't independently re-verified by a human
  after the fact — worth a spot-check before relying on the pricier/less
  obvious ones (Morton Arboretum and Ball Factory in particular have no
  fixed per-visit price, so `cost` says "Check website" for those).
- Shared voting exists only for "Music volume" (see above), and only once `SOUND_API` is set; "Best age?" votes and favorites stay per-browser.
- **Hosted on GitHub Pages** at https://yijiang1.github.io/naper-kids/ (legacy
  "deploy from a branch": `main`, `/`, HTTPS enforced; checked 2026-10-04, the
  latest build matched the latest commit). Every push to `main`, including the
  Monday bot commit, rebuilds it in under a minute. Because it's served over
  https the page fetches `./venues.json` live rather than using the baked-in copy.
- Cosley Zoo's `note` says "~$8 admission" while its `cost` says $12 — one
  of them is stale; check the zoo's site.

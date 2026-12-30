# NaperStars design guide

How every NaperStars page should look and behave. Read this before you add a
page, a section or a component, and check new work against the checklist at the
end. It describes what the site actually uses (December 2026); where pages
disagreed, it says which way is the standard.

The rule behind all of it: **one shared look, set once.** Colors, widths, type,
the header and the footer live in `site.css` and `site_shell.py`. A page's own
CSS only adds the parts that page needs. If you find yourself setting a width,
a color or a font size that the shared files already have, use theirs.

## Where the design lives

| File | What it holds | Used by |
|---|---|---|
| `site.css` | Tokens (colors, radii, shadows, fonts, page width), base type, header and nav, page intro, `.chip`, `.seg`, `.search-input`, footer | Every page. Inlined into `index.html` and `classes.html` by their builds; linked as `../site.css?v=hash` by guide pages |
| `site_shell.py` | `site_header()`: the header markup and the nav list | `build.py`, `build_guide.py`, `build_classes.py` |
| `index_template.html` | The map page's own CSS (toolbars, cards, popups, phone sheet) | Map |
| `classes_template.html` | The Classes page's own CSS (`.cl-*`) | Classes |
| `guide/guide.css` | Guide hub, articles, tools, quests, My kids, age looks | Guide pages and My kids |
| `guide/ms-anim.js`, `guide/tools.js` | The looping drawings and the interactive charts | Guide pages |

After editing `site.css` or `site_shell.py`, rerun all three builds:
`python3 build.py && python3 build_guide.py && python3 build_classes.py`.

## Page width and layout

- **Every page fills the browser's width.** There is no centered column:
  `--wrap-w` is `none` in `site.css`, so `.site-wrap` is as wide as the
  window. The header, the intro, the page's content and the footer all sit in
  `.site-wrap`, so their left and right edges line up on every page. **Never
  set `--wrap-w` or a fixed page width in a page's own CSS.** Before Dec 2026
  each page set its own, and the Classes page shipped narrower than the rest
  because its value was missing. The map page's `--page-w` is only an alias
  (`var(--wrap-w)`) for its own toolbars and banners.
- **Side margin:** `--gutter` is the one side margin: 32px on screens 1440px
  and wider, 20px below that, 16px at 640px and below. Use it for any
  page-level side padding instead of a fixed number.
- **Reading width inside the full width:** long running text keeps a
  comfortable line even on a very wide screen.
  Article paragraphs, lists, headings and callouts are capped at 900px
  (`guide.css`); the page lede at 780px; the footer's paragraphs at 900px; the
  Classes "about" text at 820px. Tables, card grids, tools and diagrams use
  the full width of their column. Where the reading width leaves room beside
  the text, put something useful there, like the guide's section list (see
  "Article section list"), rather than leaving it empty.
- **Card grids** use `repeat(auto-fill, minmax(N, 1fr))` so the column count
  follows the width: 320px for Classes cards, 260px for guide cards and tools,
  220px for small cards. One column on phones.
- **The map runs edge to edge** on desktop (> 860px), with no side margin at
  all. Everything around it (toolbars, banners, the intro, the footer) uses
  `.site-wrap` and the gutter.
- Page skeleton, in this order:

```html
<a class="skip" href="#main">Skip to content</a>
__SITE_HEADER__                      <!-- site_shell.site_header(...) -->
<section class="page-intro">         <!-- add class "compact" only if the page needs height, like the map -->
  <div class="site-wrap">
    <h1 class="page-title">Title</h1>
    <p class="page-lede">One or two plain sentences on what the page is.</p>
  </div>
</section>
<main id="main" class="site-wrap"> ... </main>
<footer class="site-footer"><div class="site-wrap"> ... </div></footer>
```

- **`<head>` on every page:** `lang="en"`, `charset UTF-8`,
  `<meta name="viewport" content="width=device-width, initial-scale=1.0">`
  (never turn off zoom), a `<title>` ending in `| NaperStars`, a one-sentence
  `<meta name="description">`, `<meta name="theme-color" content="#1E2A4A">`,
  the inline gold-star SVG favicon, and the Google Fonts link for Bricolage
  Grotesque (500-800) and Inter 400/500/600. Copy these lines from an existing page.

## Header and nav

- The header is always `site_shell.site_header(current, root, search=...)`.
  Never write header markup by hand; that is how the nav drifted before.
- Layout: the brand (`BRAND`: smiling gold star + "NaperStars" in Bricolage
  Grotesque 800, 25px, "Stars" in gold), the pill nav, and a search box on the
  right (`.site-search`, up to 320px). The tagline, "Big adventures for little
  stars.", sits under the name above 1120px, and opens every footer
  (`SIGN_OFF`).
- The header is a night sky: navy with small CSS stars that fade in to the
  right, never behind the brand. On it, text is white or `--sky-soft`, and the
  current page's pill is `--star` gold with navy text (`aria-current="page"`).
- Under 800px the nav takes its own full-width row with equal pills, 44px
  tall. Under 560px "Parenting guide" shows its short label "Guide".
- **To add a page to the nav:** add `(id, label)` to `NAV` and the file to
  `PAGES` in `site_shell.py`; add a short label to `SHORT` if the label is
  longer than about 8 characters; pass the new id as `current` from the page's
  build; rerun all three builds. Four pills fit one row at 320px today. A
  fifth needs a check at 320px and probably shorter labels for every pill.
- The search slot is optional. Search inputs always use `.search-input`.

## Colors

Use the tokens. A new hex value in a page's CSS needs a reason (a category
color, a drawing), not "close to an existing one".

| Token | Value | Use |
|---|---|---|
| `--bg` | `#F4F5FB` | Page background, the inside of pill groups |
| `--panel` | `#FFFFFF` | Cards, panels, header, footer |
| `--ink` | `#1E2A4A` | Text, the header; also the "selected" fill of pills and chips |
| `--ink-soft` | `#5C6580` | Secondary text, labels, counts, dates |
| `--line` / `--line-strong` | `#DFE2EF` / `#C6CBE0` | Borders; `--line-strong` on hover |
| `--accent` / `--accent-hover` | `#4549B0` / `#363A94` | The brand indigo: a card's main link-out button, focus rings, progress bars |
| `--accent-ink` | `#FFFFFF` | Text on accent |
| `--accent-tint` | `#ECEDFA` | Soft indigo fills (offer tags, tool icons) |
| `--gold` | `#E9A31B` | Star ratings and favorites on white |
| `--star` / `--sky-soft` | `#FFC94A` / `#C9CFE6` | Only on navy (logo, header, map clusters), or `--star` as a fill with navy text. Too pale for text on white |
| `--link` / `--link-hover` | `#3A3FA3` / `#272B78` | Text links |
| `--info-bg` / `--info-line` / `--info-ink` | blue tints | Medical notes, special needs, sensory notes |
| `--warn-bg` / `--warn-line` | amber tints | Cautions |
| `--danger-bg` / `--danger-line` / `--danger-ink` | red tints | Urgent boxes, "call 911" |
| `--done-bg` / `--done-line` | green tints | Ticked, read, visited, done |
| `--gold-bg` / `--gold-ink` | amber badge | Small badges: "Free trial", "Interactive" |
| `--ok` / `--bad` | `#2F7A4A` / `#B23A3A` | Yes/no and right/wrong marks |

**Category and stage colors** are data, kept next to their data:
map categories in `CATEGORY_COLORS` (`index_template.html`), Classes
categories in the template's category map, guide age stages in
`guide/src/site.json` (each page gets its stage as `--stage`). A category
color shows as a dot beside its name, a card's 4px top border, or a map pin.
It is never the only way something is told apart: the name is always written
next to it. White text goes on category colors only at 600 weight and 12px or
larger (pins, stage dots).

Selected state is dark ink (`--ink` fill, white text), not indigo, on chips and
segmented switches. The header nav is the exception: it sits on navy, so its
selected pill is `--star` gold. The accent fill is kept for a
card's main link out, and `--stage` for the guide's age color (see Buttons).

## Type

- **Inter** for everything you read: body 16px / 1.55 (`site.css`). The map
  page is denser, 15px / 1.5, and keeps that. Guide article bodies are 16.5px.
- **Bricolage Grotesque 600** (`--font-display`; 800 for the brand) for display only: the brand, page titles, section headings
  (h2), card titles in the guide, big result numbers. Never for body text,
  buttons or labels.
- Only Inter 400, 500 and 600 are loaded. Use 600 for bold. (The teen age
  look and a few quest labels ask for 700, which the browser fakes; don't add
  more.)
- Sizes in use, desktop / phone (640px and below):

| Role | Size |
|---|---|
| Page title `.page-title` | 34 / 28 (compact intro 28 / 24) |
| Article title | 36 / 29 |
| Section h2 (display) | 22-26 / 20-21 |
| Page lede | 17 / 15.5 |
| Card name | 15.5 (map), 18 (Classes), 19 display (guide) |
| Card body, notes | 13.5-14.5 |
| Chips, buttons, nav | 13.5-14 (inputs 16 on phones) |
| Small print, dates, counts | 12-13 |
| Kicker / small caps label | 12-12.5, uppercase, letter-spacing .05-.08em, 600 |

- Write in sentence case ("Classes & lessons", "Show more"), plain words, no
  ALL CAPS except the small kicker labels done in CSS.

## Shape, spacing and depth

- Radii: `--r-sm` 10px (inputs, selects, small boxes), `--r-md` 14px (cards),
  `--r-lg` 16px (panels, filter boxes, articles, tools), `--r-pill` 999px
  (nav, chips, buttons, badges, search). Boxes inside an article use 12px.
- Shadows: `--shadow-1` for resting panels and cards, `--shadow-2` for hover
  and floating things (toasts, popups). Nothing heavier.
- Borders are 1px `--line`. A colored 4px top border marks a card's category
  or stage; the guide article uses 6px (varies by age, see "Age looks").
- Spacing is in small steps: 4-6px inside tags, 8-10px between chips and
  buttons, 12-14px between cards and inside card padding (14-16px), 18-30px
  between sections. Don't invent a 37px.

## Components

Reuse these before making a new one. If you need a new one, build it from the
same tokens and add it here.

- **Chip** (`.chip`, site.css): a filter or topic button. Pill, 36px tall
  (44px on touch), white with a `--line` border; selected is dark ink with
  white text, set by `aria-pressed="true"` (or `.active`). A count goes in a
  smaller `.n` span after the label; a category goes as a 9px color dot before
  it.
- **Segmented switch** (`.seg` / `.seg-item`, site.css): two to four
  exclusive options in one pill group (the map's Show switch). Selected is
  dark ink. Guide tools draw their own `.seg` with plain buttons
  (`guide.css`), same look.
- **Nav pill** (`.nav-item`): only in the header.
- **Search box** (`.search-input`): pill, `--bg` fill turning white on focus,
  16px text on phones.
- **Buttons:** the standard is a pill, 38px tall (44px on touch), 14px 600,
  white with a `--line` border (`.cl-btn` on Classes, `.step-btn` and
  `.stage-all` in the guide). Two filled kinds, each for one job, at most one
  filled button per card or tool:
  - the main action of a tool or form ("Add your first child", "Add" a plan) is
    a filled **dark ink** pill, white text (`.qs-btn`, `.pc-btn`); in a guide
    article it may take the age's `--stage` color ("Mark as read");
  - a card's main link out ("Website" on Classes) is filled **accent indigo**,
    `--accent-hover` on hover (`.cl-btn.primary`).

  Don't add other fills. Text-only actions ("Clear filters") are
  link-colored and underlined. The map card's
  square-cornered `.act` buttons are an older exception; don't copy them to
  new pages.
- **Cards:** white panel, 1px `--line` border, `--r-md` corners, a 4px top
  border in the category or stage color, 14-16px padding, `--shadow-1`. A
  card that is a link lifts on hover (`--shadow-2`, `translateY(-1px)`). Inside,
  top to bottom: a small kicker line (category · town), the name, tags, one
  note in our own words, facts as a `dt`/`dd` grid, actions, then a small
  "Checked <date>" line. Long names wrap (`overflow-wrap:anywhere`), never
  overflow.
- **Tags and badges:** small pills, 12-12.5px. Descriptive tags (what a place
  offers) use `--accent-tint`. A status badge ("Free trial", "Interactive")
  uses `--gold-bg` / `--gold-ink`. A done or read mark uses `--done-bg` with
  `--ok` text. Keep badges to one or two words.
- **Filters:** a white panel (`--r-lg`) holding labeled rows: a short label
  ("What", "Age", "More") then chips or selects. Every filter shows its result
  count, has a way to clear, and is kept in the URL hash (`#cat=Dance&age=preschool`)
  so a filtered view can be shared. On phones, a row of chips scrolls sideways
  instead of wrapping into a tall block (Classes), or the filters move into a
  full-screen sheet (map).
- **Selects and checkboxes:** selects are `--r-sm` boxes with the drawn
  chevron (see `.cl-select`); checkboxes are 18px with
  `accent-color: var(--accent)`.
- **Notes and callouts:** a tinted box, 12px corners, 12-18px padding, with
  the status tokens: `--info-*` for "not medical advice" and special needs,
  `--warn-*` for cautions, `--danger-*` for urgent ("call 911"), a plain
  `--bg`-ish callout for tips. The map's care banner and the guide's
  not-medical-advice note must stay wherever they are now.
- **Empty state:** a dashed `--line-strong` box saying what matched nothing
  and how to widen it.
- **Toast:** dark ink pill fixed near the bottom, white 600 text, fades in.
- **Tables:** full width, `--line` row borders, `--bg` header row, wrapped in
  `.table-wrap` so they scroll sideways on phones instead of breaking the page.

- **Answer options** (`.nd-opt`, guide.css, the newborn day simulator): for a
  question with one best answer, each answer is a full-width box (`--r-sm`,
  `--line-strong` border, 44px tall, text left-aligned), not a pill. After a
  pick, the chosen box shows its verdict with the status tokens (`--done-*` and
  `--ok` for the recommended answer, `--warn-*` for "okay" or "not the best",
  `--danger-*` and `--bad` for "not safe"); the others turn `--bg` and can still
  be tapped to read about them. The verdict and its sources sit in a tinted box
  under the options. Name the verdict in words too ("Not safe"), never by color
  alone.

### Article section list ("On this page")

Every guide article has a list of its sections, so the space beside the text
is useful on a wide screen. `build_guide.py` writes it twice from the
article's h2s, plus "Sources" at the end:

- **Wide screens (over 960px):** inside the article card, right beside the text.
  The card is a two-column grid: the text column (`.a-main`) stops at 940px,
  and the list (`.a-side .toc`) sits next to it, up to 400px wide, and stays in
  view while you scroll (`position:sticky`). The section you're reading is
  highlighted (`.active`, `aria-current="location"`, set by `initToc()` in
  `guide.js`).
- **Narrow screens (960px and below):** the side column hides and the same list
  shows folded at the top of the article, under the title, as a
  `details.toc-fold` ("On this page", 44px tall). Picking a section closes it.

Use the same pattern for any other long page with several sections: text on
the left, a sticky list beside it, folded at the top on phones. Don't put
other things in the side column; it is for finding your place.

## Drawings, icons and animation

Every picture on the site is drawn for it. Never copy an image, icon or
diagram from a source, and never load an image or icon library.

- **Icons** are inline SVG in a 24x24 box, stroke only, 2px round caps and
  joins, no fill (map pins, tool icons, stage icons). On a colored circle they
  are white; on a tint they take the accent or stage color. Check them at the
  size they are shown: fine detail turns to mush at 14px.
- **Diagrams** (`figure.diagram`) are inline SVG in the article, text in Inter
  at real size (the SVG is drawn at the width it gets, not scaled down), a
  caption under it, and `role="img"` with a title and description.
- **Charts** in tools go through `chartInto()` in `tools.js` (drawn at the real
  width up to 820px; a chart that needs more room scrolls sideways with a
  hint). No chart libraries.
- **Looping drawings** (`ms-anim.js`) are small flat scenes in a 240x150 box
  with 12px corners: a warm room or park background, simple rounded figures
  built from the helper functions (`maRoom`, `maBabyHead`, `maKid` ...), the
  shared palette `MA` (soft skin tones, teal, green, gold, pink), no outlines
  except thin dark features, and an optional speech bubble with a few words.
  Motion is CSS only (`.mv`, `.lp`, `.sh`, `.fa`/`.fb`, `.fl`, `.t1`/`.t2` in
  `guide.css`): gentle, a few seconds a loop, one or two things moving. In an
  article they sit two to a row in `div.anim-row`, each a `figure.art-anim`
  with a caption, and load only when they come near the screen.
- **Reduced motion:** every animation stops under
  `prefers-reduced-motion: reduce` and shows a still frame (`.rm-hide` /
  `.rm-show`). Hover lifts and fades are 0.15-0.2s and can stay.

## Age looks (guide only)

Guide pages keep the same layout, fonts and colors at every age, but each
stage tunes a few knobs through `[data-age]` (set by `build_guide.py`): corner
roundness (`--age-r`, round and bubbly for newborns down to near-square for
teens), the pattern behind the article title, the icon's shape and tilt,
sparkles for the youngest ages, and the h2 decoration (dots, wavy underline,
notebook margin, plain rule for teens). New guide components should read
`--stage` for their color and `--age-r` for their corners so they follow along.

## Phones and other widths

- **Breakpoints in use:** 860px (map switches to its phone UI; touch-size
  rules), 800px (header nav gets its own row), 640px (phone type and gutter,
  one-column grids), 560px (short nav labels), 520px and 380px (the guide
  timeline). New rules should use these, not new numbers.
- A phone layout is designed, not squeezed: decide what moves into a sheet,
  what scrolls sideways and what hides.
- **Tap targets are at least 44px** and inputs 16px text on phones, in a
  `@media (max-width: 860px), (pointer: coarse)` block so tablets get them too.
- **Put phone overrides after the base rules they change**, or the base rule
  wins (this has bitten the guide twice).
- **No sideways scroll on the page itself**, at any width down to 320px. Wide
  things (tables, charts, chip rows) scroll inside their own box.
- Pinch zoom stays on. `html{touch-action:manipulation}` only stops accidental
  double-tap zoom.

## Accessibility basics

- A skip link to `#main`, a `<header>`, one `<main id="main">`, a `<footer>`,
  and one `h1` per page, with headings in order.
- Toggle buttons use `aria-pressed`; the current nav item uses
  `aria-current="page"`; groups of chips have `role="group"` with a label.
- Keep the shared `:focus-visible` outline (2px accent). Don't remove outlines.
- `[hidden]{display:none !important}` is in `site.css` because a class that
  sets `display` beats `hidden`. Keep it, and toggle visibility with `hidden`.
- Every input has a label (visible or `aria-label`). Every drawing that carries
  meaning has `role="img"` and a description; decorative ones `aria-hidden`.
- Text on tints and white uses `--ink` or `--ink-soft`; don't go lighter than
  `--ink-soft` for anything people need to read.
- Links that leave the site open the provider's own page; phone numbers are
  `tel:` links written as `(630) 555-1234`.

## Checklist for a new page or a big change

1. Header from `site_header()`, nav entry in `site_shell.py` if it's a new
   page, `<head>` lines copied from an existing page (title, description,
   theme color, favicon, fonts).
2. Content inside `.site-wrap`, filling the window; no `--wrap-w` or fixed
   page width in the page's own CSS; side padding uses `var(--gutter)`; long
   paragraphs capped at the reading width.
3. Colors, radii, shadows and fonts come from the tokens; selected states are
   dark ink; any new hex is a category or drawing color with a comment.
4. Components reused from this guide (chips, pills, cards, badges, notes); a
   new component is added to this file.
5. Phone layout: 44px targets, 16px inputs, overrides after base rules,
   nothing wider than the screen.
6. Accessibility: skip link, landmarks, one h1, labels, `aria-pressed`,
   focus outline, reduced motion.
7. Rebuild (`build.py`, `build_guide.py`, `build_classes.py`), run the
   `--check`s, then look at the live page **at desktop (about 1440px wide)
   and phone (about 375px) widths**, plus one very wide window (1900px or
   more), side by side with an existing page:
   the header, the title and the content's left and right edges should line
   up with the other pages at both widths.

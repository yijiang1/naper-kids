# NaperStars design guide

How every NaperStars page should look and behave. Read this before you add a
page, a section or a component, and check new work against the checklist at the
end. It describes what the site actually uses (December 2026).

**The idea.** It is an evening over Naperville. Every page opens under the same
night sky. The four main ones have a small scene of their own (the Riverwalk on
the map, a street of studios on Classes, a bedtime story in the guide, a
backyard campout on My kids); an article keeps the sky plain and brings its
age's look instead. Every page ends on the little town with its windows lit. Below the sky it is
bright and plain: white cards on pale blue, dark text, room to read. Stars are
the thread through all of it: the logo, the clusters on the map, a favorite, a
tick, a level.

**The rule behind it: one shared look, set once.** Colors, widths, type, the
sky, the header, the footer and the common parts live in `site.css`,
`site_shell.py` and `art/`. A page's own CSS only adds the parts that page
needs. If you find yourself setting a width, a color or a font size that the
shared files already have, use theirs.

**Friendly means fewer, clearer choices.** Ask one plain question at a time
("How old is your child?"), put the likeliest answers one tap away, show how
many results a choice gives, and always leave a visible way to undo it.

## Where the design lives

| File | What it holds | Used by |
|---|---|---|
| `site.css` | Tokens (colors, radii, shadows, fonts, page width), base type, the sky, header, nav and tab bar, page title, scenes' movement, `.btn`, `.chip`, `.ic`, `.kid-dot`, `.select`, `.x-chip`, `.seg`, `.search-input`, `.hero-search`, `.list-status`, `.card.row`, `.empty`, `.float-btn`, footer | Every page. Inlined into `index.html` and `classes.html` by their builds; linked as `../site.css?v=hash` by guide pages |
| `site_shell.py` | `site_header()`, `scene()`, `site_footer()`, `fill_shell()`; the nav list, its icons, the star and the tagline | `build.py`, `build_guide.py`, `build_classes.py` |
| `art/*.svg` | The scenes (`riverwalk`, `mainstreet`, `bedtime`, `campout`) and the footer's town (`hills`), inlined by `scene()` and `site_footer()` | Every page |
| `kids.js` | The current child: their name in the nav, and `EXPLORE` (the explorer badges' colors and icons) | Every page |
| `index_template.html` | The map page's own CSS (quick picks, map bar, filters, list, popups, phone sheet) | Map |
| `classes_template.html` | The Classes page's own CSS (`.cl-*`) | Classes |
| `guide/guide.css` | Guide hub, articles, tools, quests, My kids, age looks | Guide pages and My kids |
| `guide/ms-anim.js`, `guide/tools.js` | The looping drawings and the interactive charts | Guide pages |

After editing `site.css`, `site_shell.py`, `kids.js` or `art/`, rerun all three
builds: `python3 build.py && python3 build_guide.py && python3 build_classes.py`.

## Page width and layout

- **Every page fills the browser's width.** There is no centered column:
  `--wrap-w` is `none` in `site.css`, so `.site-wrap` is as wide as the
  window. The header, the title, the page's content and the footer all sit in
  `.site-wrap`, so their left and right edges line up on every page. **Never
  set `--wrap-w` or a fixed page width in a page's own CSS.** Before Dec 2026
  each page set its own, and the Classes page shipped narrower than the rest
  because its value was missing.
- **Side margin:** `--gutter` is the one side margin: 32px on screens 1440px
  and wider, 20px below that, 16px at 640px and below. Use it for any
  page-level side padding instead of a fixed number.
- **Reading width inside the full width:** long running text keeps a
  comfortable line even on a very wide screen. Article paragraphs, lists,
  headings and callouts are capped at 900px (`guide.css`) and the page lede at
  620px. The footer's fine print runs in two columns instead. Tables, card
  grids, tools and diagrams use the full width of their column. Where the
  reading width leaves room beside the text, put something useful there, like
  the guide's section list (see "Article section list"), rather than leaving it
  empty.
- **Card grids** use `repeat(auto-fill, minmax(N, 1fr))` so the column count
  follows the width: 330px for Classes cards, 290px for tools, 264px for guide
  cards. One column on phones. A section that is only a taste of a longer list
  shows full rows, never a row with a hole in it.
- **The map runs edge to edge**, with no side margin at all. Everything around
  it uses `.site-wrap` and the gutter.
- Page skeleton, in this order (a template has the `__...__` placeholders and
  keeps its fine print between the two footer comments; `fill_shell()` fills
  them in):

```html
<a class="skip" href="#main">Skip to content</a>
<div class="sky">
__SCENE__                            <!-- site_shell.scene("mainstreet") -->
__SITE_HEADER__                      <!-- site_shell.site_header(...) -->
<section class="page-intro">
  <div class="site-wrap">
    <h1 class="page-title">Title</h1>
    <p class="page-lede">One or two plain sentences on what the page is.</p>
    <!-- optional: .hero-search, then a row of .chip quick picks -->
  </div>
</section>
</div>
<main id="main" class="site-wrap"> ... </main>
<!--footer-->
<p><strong>Fine print.</strong> ...</p>
<!--/footer-->
```

- **`<head>` on every page:** `lang="en"`, `charset UTF-8`,
  `<meta name="viewport" content="width=device-width, initial-scale=1.0">`
  (never turn off zoom), a `<title>` ending in `| NaperStars` (the map page
  leads with the name), a one-sentence `<meta name="description">`,
  `<meta name="theme-color" content="#161F42">`, the inline gold-star SVG
  favicon, and the Google Fonts link for Bricolage Grotesque (500-800) and
  Figtree (400-700). Copy these lines from an existing page.

## The sky, the scenes and the footer

- `.sky` wraps the scene, the header and the title, in that order, so they are
  one picture. It draws the gradient (`--sky-1` to `--sky-4`), a quiet tile of
  small stars that fades out behind the words, and a hill along the bottom in
  `--ground`. `--hill` is the hill's height; `--hill-up` lifts it when a row
  stands on the ground below it (the map's quick picks).
- **Never give `.sky`, `.site-header` or `.site-header-row` a `z-index`,
  `transform` or `filter`.** The phone's tab bar is `position:fixed` inside
  them and would be trapped. A block that overlaps the sky with a negative
  margin (the Classes filters, an article, the game on My kids) needs
  `position:relative`, or the sky paints over it.
- **What goes on the sky:** the title, one or two sentences, the search, and
  the first choice the page offers. Text there is white, `#DDE1F3` or
  `--sky-soft`. Chips on it are glass and turn star gold when picked.
- **Scenes** (`art/<name>.svg`) stand on the ground at the right and are
  decoration: `aria-hidden`, no words, nothing you need to read. They are drawn
  flat, lit from windows and lamps, with people of different skin tones and one
  or two small movements (a swing, a flame, a page turning), using the `sc-*`
  classes in `site.css`. The ground in the drawing is the same hex as
  `--ground` and runs a few units past the bottom edge, where it is cut off
  (otherwise a hairline shows at the join). On a phone the scene moves under the words.
- A scene shares its space with the title, so check it at 861, 940, 1100 and
  1440px as well as on phones. Parts that can go when it's tight have a class:
  `sc-side1` and `sc-side2` (the map's swings and fountain), `sc-moon`.
- **The footer** is `site_footer(fine)`: the town at night, the brand and
  tagline, the pages again, "Need help now?" (911, Poison Help, 988, the ERs
  on the map), then the page's own fine print. Don't write footer markup by
  hand.

## Header and nav

- The header is always `site_shell.site_header(current, root, search=...)`.
  Never write header markup by hand; that is how the nav drifted before.
- **Over 860px:** the brand (smiling star + "NaperStars" in Bricolage Grotesque
  800, 26px, "Stars" in gold), the pill nav, and a search box on the right
  (`.site-search`, up to 320px). The current page's pill is `--star` gold with
  navy text (`aria-current="page"`). Each item gets its icon from 1280px, and
  the tagline ("Big adventures for little stars.") shows above 1180px.
- **860px and under:** the same nav is a tab bar fixed to the bottom of the
  screen, icon over label, and the header is just the brand and the search.
  `--tabbar-h` is its height (0 on desktop): add it to the bottom of anything
  you fix to the bottom of the screen. "Parenting guide" becomes "Guide".
- With a child saved on My kids, that item shows their initial, name and level
  (`kids.js`).
- **To add a page to the nav:** add `(id, label)` to `NAV`, the file to `PAGES`
  and an icon to `NAV_ICONS` in `site_shell.py`; add a short label to `SHORT`
  if the label is longer than about 8 characters; pass the new id as `current`
  from the page's build; rerun all three builds. The tab bar has four columns;
  a fifth needs a check at 320px.
- The search slot is optional. Where search is the first thing to try (Classes,
  the guide hub), it goes in the title instead as a `.hero-search`.

## Colors

Use the tokens. A new hex value in a page's CSS needs a reason (a category
color, a drawing), not "close to an existing one".

| Token | Value | Use |
|---|---|---|
| `--bg` | `#F5F6FC` | Page background, the inside of pill groups |
| `--panel` | `#FFFFFF` | Cards, panels |
| `--ink` | `#1E2A4A` | Text, the footer; the fill of picked chips and switches |
| `--ink-soft` | `#586180` | Secondary text, labels, counts, dates |
| `--line` / `--line-strong` | `#DFE2EF` / `#C3C8E0` | Borders; `--line-strong` on hover |
| `--accent` / `--accent-hover` | `#4549B0` / `#363A94` | Indigo: a card's main link out, focus rings, progress, topic badges |
| `--accent-ink` | `#FFFFFF` | Text on accent |
| `--accent-tint` | `#ECEDFA` | Soft indigo fills |
| `--star` / `--star-hover` | `#FFC94A` / `#FFD773` | On navy, or as a fill with navy text. Too pale for text on white |
| `--gold` | `#E9A31B` | Star ratings and favorites on white |
| `--sky-1` ... `--sky-4` | `#161F42` ... `#4C50A0` | The night sky, top to horizon; `--sky-1` is also the tab bar |
| `--ground` | `#202A5A` | The hill the scenes stand on, and the guide's trail of ages |
| `--sky-soft` | `#C9CFE6` | Secondary text on navy |
| `--link` / `--link-hover` | `#3A3FA3` / `#272B78` | Text links |
| `--info-bg` / `--info-line` / `--info-ink` | blue tints | Medical notes, special needs, sensory notes, age badges |
| `--warn-bg` / `--warn-line` | amber tints | Cautions |
| `--danger-bg` / `--danger-line` / `--danger-ink` | red tints | Urgent boxes, "call 911" |
| `--done-bg` / `--done-line` | green tints | Read, visited, done; "Free" |
| `--gold-bg` / `--gold-line` / `--gold-ink` | gold tints | The child's own things, invitations, small badges ("Paid", "Interactive") |
| `--ok` / `--bad` | `#2F7A4A` / `#B23A3A` | Yes/no and right/wrong marks |

**Gold means something.** It is where you are (the nav), what you picked on the
sky, the one big invitation on a page (`.btn.star`, "Surprise me", the floating
pill), and anything that is your child's (their initial, their ticks, their
card). Don't use it as plain decoration on the white part of a page.

**Category and stage colors** are data, kept next to their data: map categories
in `CATEGORY_COLORS` and `CATEGORY_ICONS` (`index_template.html`; the explorer
badges in `kids.js` use the same ones, keep them in step), Classes categories
in its template, guide ages and topics in `guide/src/site.json` (each page gets
its age as `--stage`). A category always shows as a round badge (`.ic`): a
white icon on its color, with the name written next to it, so color is never
the only way two things are told apart. In the guide, a card's badge takes its
color from the age and its icon from the topic.

**Picked:** a plain chip or switch turns dark ink; a chip with a category badge
turns its own color; on the sky a chip turns gold and a switch turns white.

## Type

- **Figtree** for everything you read: body 16px / 1.55. The map page is
  denser, 15px / 1.5, and keeps that. Article bodies are 17px / 1.62.
- **Bricolage Grotesque** (`--font-display`, 700; 800 for the brand) for
  display: the brand, page titles, section headings, card names, the short
  questions above filters, big numbers. Never for body text, buttons or labels.
- Figtree is loaded from 400 to 700. Use 500 for chips, 600 for buttons and
  emphasis, 700 for small bold words.
- Sizes in use, desktop / phone:

| Role | Size |
|---|---|
| Page title `.page-title` | 42 / 30 (the map page 34 / 27) |
| Section heading | 23-24 / 20-21 |
| The question above a filter | 18-21 |
| Page lede | 17.5 / 16 |
| Card name | 17-18 |
| Card text, notes | 14-15 |
| Chips 14, buttons 14.5, nav 15 | inputs 16 on phones |
| Facts, badges, dates, counts | 12.5-13.5 |

- Write in sentence case ("Classes & lessons", "Show more"), in plain words. No
  ALL CAPS labels: a small label is `--ink-soft` or the stage color at 600. (The
  one exception is the teen age look's h3.)
- A lede can hold two wordings: `<span class="long">` for wide screens and
  `<span class="short">` for phones.

## Shape, spacing and depth

- Radii: `--r-sm` 12px (inputs, small boxes), `--r-md` 18px (cards), `--r-lg`
  22px (panels, filter boxes, articles, tools), `--r-pill` 999px (nav, chips,
  buttons, badges, search).
- Shadows: `--shadow-1` for resting cards, `--shadow-2` for hover and for
  things that float (popups, the map's bar, the filter panels).
- Borders are 1px `--line`.
- Spacing is in small steps: 4-6px inside tags, 7-8px between chips and
  buttons, 12-14px between cards, 13-16px inside a card, 20-34px between
  sections.
- Hover lifts, tilts and springy badges are small and quick (0.15-0.3s). Put a
  hover look on a control in `@media (hover:hover)`: a touch screen leaves
  `:hover` on the last thing tapped, which reads as half picked.

## Components

Reuse these before making a new one. If you need a new one, build it from the
same tokens and add it here.

- **Icon badge** (`.ic`): a round badge, `--c` its color and `--ic` its size
  (24px in a chip, 42-46px on a card), with a white 24x24 stroke icon.
- **Chip** (`.chip`): a filter, topic or quick pick. Pill, 38px tall (44px on
  touch); picked is set by `aria-pressed="true"`. `.has-ic` starts with a
  badge, `.has-kid` with a child's initial; a count goes in a smaller `.n`.
- **Quick picks:** one row of chips for the likeliest wishes ("Free",
  "Indoors", "Potty training"), under the search or on the sky. On phones the
  row scrolls sideways. They flip the same filters as the full panel, so both
  always agree.
- **Active filters** (`.x-chip`): everything narrowing a list is shown beside
  its count as a dark chip with an x, and "Clear all" (`.x-chip.all`) once
  there are two or more.
- **Segmented switch** (`.seg` / `.seg-item`): two to four exclusive options in
  one pill group. Guide tools draw their own `.seg` with plain buttons
  (`guide.css`), same look.
- **Select** (`.select`): a dropdown shaped like a chip, for long or rarely
  used lists (town, sort). Form fields in tools (`.field`) are `--r-sm` boxes.
  Both use the drawn `--select-arrow`. In JS-drawn folds use `--chev` as a mask.
- **Search box** (`.search-input`): pill, white, 16px text on phones, a gold
  ring on focus. `.hero-search` is the big one in a title.
- **Buttons** (`.btn`): white pill, 40px tall (44px on touch). `.primary` is
  indigo, a card's one main link out ("Directions", "Website"). `.star` is
  gold, the one big invitation on a page. In tools and the game the main action
  is a dark ink pill (`.qs-btn`, `.pc-btn`), which may take the age's color.
  At most one filled button per card. Text-only actions are `.link-btn`.
- **Floating pill** (`.float-btn`): one gold pill above the tab bar for the
  next step that is off the screen: Map/List on the phone's map page; on
  Classes "Show 23 places" once you've picked something and the results are
  still below, or "Filters" when you're far down the list.
- **Rows** (`.card.row`): one place on the map page, one provider on Classes:
  badge, name, a line about where, small badges (`.cost-badge`, `.age-badge`,
  `.in-badge`, `.been-badge`). On phones the row opens in place (`.open`,
  `.card-more`): the name is a button that covers the whole row
  (`.row-open::after`) with `aria-expanded`. Inside: `.card-note` in our own
  words, `.info` facts with an icon each, `.card-actions`, folds, then a small
  "Checked <date>" line.
- **Place card** (the map's popup and the phone's sheet): the same content
  under a band in the category's color (`.card-band`) with its icon.
- **Link cards** (guide articles, tools): white, `--r-md` or the age's corners,
  the whole card is the link and lifts on hover.
- **List status** (`.list-status`): the count (`.list-count`, `aria-live`) and
  the active filters above a list. `.more-btn` ("Show all 23") opens the rest
  of a section. Browsing shows one row of each kind; picking a kind shows all.
- **Filters:** ask in plain questions ("What do they want to try?", "How
  old?"), each with its own row. Every filter shows its result count, has a way
  to clear, and is kept in the URL hash (`#cat=Dance&age=preschool`) so a
  filtered view can be shared. A choice with nothing behind it is dimmed, not
  hidden.
- **The child's things:** `.kid-dot` is a child's initial on gold; it marks
  their age wherever ages are listed. A box about them is `--gold-bg` with a
  `--gold-line` border. A tick that counts for them is a star, not a checkbox
  tick (`.qs-item`, `.star-ticks`). A tool that opened on their age says so in
  its head ("Set for Maya", `kidTag()` in `tools.js`).
- **Notes and callouts:** a tinted box with the status tokens: `--info-*` for
  "not medical advice" and special needs, `--warn-*` for cautions, `--danger-*`
  for urgent ("call 911"). The map's care banner and the guide's
  not-medical-advice note must stay wherever they are now.
- **Empty state** (`.empty`): the star, what matched nothing, and a button that
  widens it.
- **Toast:** dark ink pill near the bottom, white text, fades in.
- **Tables:** full width, `--line` row borders, `--bg` header row, wrapped in
  `.table-wrap` so they scroll sideways on phones instead of breaking the page.
- **Answer options** (`.nd-opt`, the newborn day simulator): for a question
  with one best answer, each answer is a full-width box (44px tall, text left
  aligned), not a pill. After a pick, the chosen box shows its verdict with the
  status tokens (`--done-*` and `--ok` for the recommended answer, `--warn-*`
  for "okay" or "not the best", `--danger-*` and `--bad` for "not safe"); the
  others turn `--bg` and can still be tapped to read about them. Name the
  verdict in words too ("Not safe"), never by color alone.

### The guide's hub

- **The trail of ages** (`.trail`): seven stops along a dotted path on the
  ground right under the sky; the path lights up to the age you picked. It
  answers "How old is your child?", with "All ages" and a birthday box beside
  it. Under 520px the names alternate above and below the path (each stop's
  column is only 40-60px wide), and the age ranges hide.
- `#results` has one class for what it's showing: `overview` (nothing picked:
  one full row per age and "See all N"), `one-stage` (one age, in a panel with
  the ages before and after), `flat` (a topic and no age: one grid). A search
  shows its own list.

### Article section list ("On this page")

Every guide article has a list of its sections, so the space beside the text
is useful on a wide screen. `build_guide.py` writes it twice from the
article's h2s, plus "Sources" at the end:

- **Wide screens (over 960px):** inside the article card, right beside the text.
  The text column (`.a-main`) stops at 940px, and the list (`.a-side .toc`)
  sits next to it, up to 400px wide, and stays in view while you scroll. The
  section you're reading is highlighted (`aria-current="location"`, set by
  `initReading()` in `guide.js`).
- **Narrow screens (960px and below):** the side column hides and the same list
  shows folded at the top of the article, under the title, as a
  `details.toc-fold`. Picking a section closes it.
- A thin gold bar along the top of the screen shows how far down the article
  you are (`.read-bar`).

Use the same pattern for any other long page with several sections. Don't put
other things in the side column; it is for finding your place.

## Drawings, icons and animation

Every picture on the site is drawn for it. Never copy an image, icon or
diagram from a source, and never load an image or icon library.

- **Icons** are inline SVG in a 24x24 box, stroke only, 2px round caps and
  joins, no fill, sharing one hand. On a colored badge they are white; on a
  tint they take the accent or stage color. Check them at the size they are
  shown: fine detail turns to mush at 14px.
- **Diagrams** (`figure.diagram`) are inline SVG in the article, text at real
  size (the SVG is drawn at the width it gets, not scaled down), a caption
  under it, and `role="img"` with a title and description.
- **Charts** in tools go through `chartInto()` in `tools.js` (drawn at the real
  width up to 820px; a chart that needs more room scrolls sideways with a
  hint). `textW()` estimates how wide a label is. No chart libraries.
- **Progress rings** draw no arc at zero: a round line cap would leave a dot.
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
  `prefers-reduced-motion: reduce` and shows a still frame, and scrolling jumps
  instead of gliding (`calm()` in the scripts). Hover lifts can stay.

## Age looks (guide only)

Guide pages keep the same layout, fonts and colors at every age, but each
stage tunes a few knobs through `[data-age]` (set by `build_guide.py`): corner
roundness (`--age-r`, round and bubbly for newborns down to near-square for
teens), the pattern in the corner of an article or a card, the badge's shape
and tilt (`--age-dot-r`), sparkles for the youngest ages, and the h2 decoration
(dots, wavy underline, notebook margin, plain rule for teens). New guide
components should read `--stage` for their color and `--age-r` for their
corners so they follow along.

## Phones and other widths

- **The breakpoint is 860px**, on every page: below it the nav is a tab bar,
  rows open in place, the map's filters are a full-screen sheet and the map is
  its own view. `isMobile()` and the `mq` in each script use the same number.
- Others in use: 640px (the gutter, one-column grids inside articles and
  tools), 520px (the trail of ages), 960px (the article's section list), 1000px
  (the game's two columns, the hub's date box), 1180 and 1280px (tagline and
  nav icons), 861-1240px (the map's shorter labels). Small fixes for the
  narrowest phones sit at 360-430px. New rules should use these.
- A phone layout is designed, not squeezed: decide what moves into a sheet,
  what scrolls sideways and what hides. A row of like things (ages, tiles) can
  scroll sideways if the next one peeks in; a row of different controls wraps,
  so none is hidden or cut off.
- **A row that scrolls sideways shows what's picked.** It opens with the picked
  item in view, and an item tapped half off the edge slides in: call
  `showPicked(row)` (in `guide.js` for the guide, in `classes_template.html` for
  Classes) after setting `aria-pressed`. It moves the row, never the page.
- **Say what a tap did.** If the result of a choice is below the screen, either
  go there (the hub does, also when someone arrives from an article's age or
  topic link) or show the floating pill with the new count (Classes does).
- **Tap targets are at least 44px** and inputs 16px text on phones, in a
  `@media (max-width: 860px), (pointer: coarse)` block so tablets get them too.
- **Put phone overrides after the base rules they change**, or the base rule
  wins (this has bitten the guide twice).
- **No sideways scroll on the page itself**, at any width down to 320px. Wide
  things (tables, charts, chip rows) scroll inside their own box. On a phone
  anything that sticks out also widens the page's layout and pushes the tab bar
  off the screen.
- Pinch zoom stays on. `html{touch-action:manipulation}` only stops accidental
  double-tap zoom.

## Accessibility basics

- A skip link to `#main`, a `<header>`, one `<main id="main">`, a `<footer>`,
  and one `h1` per page, with headings in order. A page that reads the hash
  must ignore `#main`.
- Toggle buttons use `aria-pressed`; the current nav item uses
  `aria-current="page"`; groups of chips have `role="group"` with a label.
- Keep the shared `:focus-visible` outline (2px accent; gold on navy). Don't
  remove outlines, and keep the focus where it was when a list redraws.
- `[hidden]{display:none !important}` is in `site.css` because a class that
  sets `display` beats `hidden`. Keep it, and toggle visibility with `hidden`.
- Every input has a label (visible or `aria-label`). Every drawing that carries
  meaning has `role="img"` and a description; decorative ones `aria-hidden`.
- Text on tints and white uses `--ink` or `--ink-soft`; don't go lighter than
  `--ink-soft` for anything people need to read.
- Links that leave the site open the provider's own page; phone numbers are
  `tel:` links written as `(630) 555-1234`.

## Checklist for a new page or a big change

1. The skeleton above: sky, scene, header from `site_header()`, footer from
   `site_footer()`, nav entry in `site_shell.py` if it's a new page, `<head>`
   lines copied from an existing page (title, description, theme color,
   favicon, fonts).
2. Content inside `.site-wrap`, filling the window; no `--wrap-w` or fixed
   page width in the page's own CSS; side padding uses `var(--gutter)`; long
   paragraphs capped at the reading width.
3. Colors, radii, shadows and fonts come from the tokens; any new hex is a
   category or drawing color with a comment.
4. Components reused from this guide; a new component is added to this file.
5. Phone layout: 44px targets, 16px inputs, room for the tab bar, overrides
   after base rules, nothing wider than the screen.
6. Accessibility: skip link, landmarks, one h1, labels, `aria-pressed`,
   focus outline, reduced motion.
7. Rebuild (`build.py`, `build_guide.py`, `build_classes.py`), run the
   `--check`s, then look at the live page **at 1440, 1024, 768, 390 and 320px**,
   plus one very wide window (1900px or more), side by side with an existing
   page: the header, the title and the content's left and right edges should
   line up with the other pages at every width.

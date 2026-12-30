#!/usr/bin/env python3
"""
Builds the parenting guide (guide/*.html) from guide/src/.

    python3 build_guide.py          # build
    python3 build_guide.py --check  # validate only, write nothing

Sources:
  guide/src/site.json         stages, topics and tools (order = display order)
  guide/src/articles/*.html   one article each: a JSON header in an
                              <!--meta ... --> comment, then the body HTML

Citations in a body are written [[key]] or [[key1,key2]], where each key is in
the article's "sources". They become numbered superscripts that link to the
References list, numbered in order of first use. Every source must be cited at
least once and every citation must resolve, or the build fails.

The output is plain static HTML that also works when opened from disk:
guide/index.html (the hub), guide/<slug>.html (articles) and
guide/search-index.js (what the search box searches). Like index.html, these
are generated: edit guide/src, then run this script. guide/guide.css and
guide/guide.js are hand-written and not generated.

Python 3.6 compatible (see CLAUDE.md), stdlib only.
"""

import datetime
import hashlib
import html
import json
import pathlib
import re
import sys

from site_shell import STAR, scene, site_footer, site_header

ROOT = pathlib.Path(__file__).parent
GUIDE = ROOT / "guide"
SRC = GUIDE / "src"
ARTICLES = SRC / "articles"

SLUG_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
CITE_RE = re.compile(r"\[\[([a-z0-9,\- ]+)\]\]")
META_RE = re.compile(r"^\s*<!--meta\s*(\{.*?\})\s*-->", re.S)
H2_RE = re.compile(r"<h2(?P<attrs>[^>]*)>(?P<text>.*?)</h2>", re.S)
TOOL_RE = re.compile(r'data-tool="([a-z0-9-]+)"')
TAG_RE = re.compile(r"<[^>]+>")

REQUIRED = ("title", "summary", "stages", "topics", "reviewed", "sources")
# unlisted: kept out of the hub's lists and "Keep reading" (still searchable).
OPTIONAL = ("keywords", "order", "illinois", "medical", "unlisted")
SOURCE_KEYS = ("org", "title", "url", "accessed")
SOURCE_OPTIONAL = ("note", "date")


class GuideError(Exception):
    pass


def esc(s):
    return html.escape(str(s), quote=True)


def slugify(text):
    text = TAG_RE.sub("", text).lower()
    text = re.sub(r"&[a-z]+;", "", text)
    text = re.sub(r"[^a-z0-9]+", "-", text).strip("-")
    return text or "section"


def plain(text):
    text = TAG_RE.sub(" ", text)
    text = html.unescape(text)
    return re.sub(r"\s+", " ", text).strip()


def fmt_date(iso):
    d = datetime.datetime.strptime(iso, "%Y-%m-%d").date()
    return "%s %d, %d" % (d.strftime("%B"), d.day, d.year)


def load_site():
    site = json.loads((SRC / "site.json").read_text(encoding="utf-8"))
    for key in ("stages", "topics", "tools", "quick"):
        if key not in site:
            raise GuideError("site.json is missing %r" % key)
    return site


def load_article(path, site, errors):
    raw = path.read_text(encoding="utf-8")
    m = META_RE.match(raw)
    slug = path.stem
    where = "articles/%s" % path.name
    if not SLUG_RE.match(slug):
        errors.append("%s: file name must be a lowercase slug" % where)
    if not m:
        errors.append("%s: missing <!--meta {...} --> header" % where)
        return None
    try:
        meta = json.loads(m.group(1))
    except ValueError as e:
        errors.append("%s: meta is not valid JSON (%s)" % (where, e))
        return None
    body = raw[m.end():].strip()

    for k in REQUIRED:
        if k not in meta:
            errors.append("%s: meta is missing %r" % (where, k))
    for k in meta:
        if k not in REQUIRED and k not in OPTIONAL:
            errors.append("%s: unknown meta key %r" % (where, k))
    stage_ids = [s["id"] for s in site["stages"]]
    topic_ids = [t["id"] for t in site["topics"]]
    for s in meta.get("stages", []):
        if s not in stage_ids:
            errors.append("%s: unknown stage %r" % (where, s))
    for t in meta.get("topics", []):
        if t not in topic_ids:
            errors.append("%s: unknown topic %r" % (where, t))
    if not meta.get("stages") or not meta.get("topics"):
        errors.append("%s: needs at least one stage and one topic" % where)
    if not DATE_RE.match(str(meta.get("reviewed", ""))):
        errors.append("%s: reviewed must be YYYY-MM-DD" % where)

    sources = meta.get("sources", {})
    for key, src in sources.items():
        for k in SOURCE_KEYS:
            if not src.get(k):
                errors.append("%s: source %r is missing %r" % (where, key, k))
        for k in src:
            if k not in SOURCE_KEYS and k not in SOURCE_OPTIONAL:
                errors.append("%s: source %r has unknown key %r" % (where, key, k))
        if not str(src.get("url", "")).startswith("https://"):
            errors.append("%s: source %r url must be https" % (where, key))
        if not DATE_RE.match(str(src.get("accessed", ""))):
            errors.append("%s: source %r accessed must be YYYY-MM-DD" % (where, key))

    # Number citations in order of first use.
    order = []

    def number(match):
        keys = [k.strip() for k in match.group(1).split(",") if k.strip()]
        links = []
        for k in keys:
            if k not in sources:
                errors.append("%s: citation [[%s]] has no matching source" % (where, k))
                continue
            if k not in order:
                order.append(k)
            n = order.index(k) + 1
            links.append('<a href="#ref-%d" aria-label="Source %d">%d</a>' % (n, n, n))
        return '<sup class="ref">%s</sup>' % ",".join(links) if links else ""

    body = CITE_RE.sub(number, body)
    if "[[" in body:
        errors.append("%s: malformed citation near %r" % (where, body[body.index("[["):][:40]))
    for key in sources:
        if key not in order:
            errors.append("%s: source %r is never cited" % (where, key))

    # Give every h2 an id and collect the table of contents.
    toc = []
    seen = set()

    def add_id(match):
        attrs, text = match.group("attrs"), match.group("text")
        idm = re.search(r'id="([^"]+)"', attrs)
        hid = idm.group(1) if idm else slugify(text)
        base, i = hid, 2
        while hid in seen:
            hid = "%s-%d" % (base, i)
            i += 1
        seen.add(hid)
        toc.append((hid, plain(text)))
        if idm:
            return match.group(0)
        return '<h2 id="%s"%s>%s</h2>' % (hid, attrs, text)

    body = H2_RE.sub(add_id, body)

    tools = TOOL_RE.findall(body)
    tool_ids = [t["id"] for t in site["tools"]]
    for t in tools:
        if t not in tool_ids:
            errors.append("%s: unknown tool %r (add it to site.json)" % (where, t))

    return {
        "slug": slug,
        "meta": meta,
        "body": body,
        "toc": toc,
        "refs": [(k, sources[k]) for k in order if k in sources],
        "tools": tools,
        "text": plain(body),
    }


# ---------------------------------------------------------------- templates

HEAD = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#161F42">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%231E2A4A'/%3E%3Cpath d='M32 12l5.9 12.6 13.8 1.7-10.2 9.5 2.6 13.7L32 42.8l-12.1 6.7 2.6-13.7-10.2-9.5 13.8-1.7z' fill='%23FFC94A' stroke='%23FFC94A' stroke-width='4' stroke-linejoin='round'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=Figtree:wght@400..700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../site.css">
<link rel="stylesheet" href="guide.css">
</head>
<body class="{body_class}">
<a class="skip" href="#main">Skip to content</a>
"""

# The guide's search box in the header of an article. It opens the hub with the
# search filled in; the hub has its own big box in the title instead.
GUIDE_SEARCH = ('<form class="site-search g-search" action="index.html" role="search">'
                '<input type="search" name="q" class="search-input" placeholder="Search guide" '
                'aria-label="Search the parenting guide" autocomplete="off"></form>')


def head(**kw):
    """The page's <head>, up to the skip link."""
    return stamp_assets(HEAD.format(**kw))


def sky(current, inside, scene_name="", search=""):
    """The night sky at the top of a page: its scene (if it has one), the shared
    header (site_shell.py), then the page's own title or breadcrumbs."""
    return '<div class="sky">\n%s%s%s\n</div>' % (
        scene(scene_name) + "\n" if scene_name else "",
        site_header(current, root="../", search=search), inside)


CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg>'


# The hand-written CSS and JS get a short hash of their contents in the URL, so
# a browser fetches the new file as soon as it changes instead of showing a
# cached old one next to new pages.
ASSETS = {"../site.css": ROOT / "site.css", "../kids.js": ROOT / "kids.js", "guide.css": GUIDE / "guide.css",
          "guide.js": GUIDE / "guide.js", "tools.js": GUIDE / "tools.js",
          "ms-anim.js": GUIDE / "ms-anim.js", "newborn-day.js": GUIDE / "newborn-day.js"}


def stamp_assets(text):
    for href, path in ASSETS.items():
        v = hashlib.sha1(path.read_bytes()).hexdigest()[:8]
        for attr in ('href="%s"', 'src="%s"'):
            text = text.replace(attr % href, (attr % href)[:-1] + '?v=' + v + '"')
    return text


def stale_asset_links(pages):
    """Pages whose CSS/JS links don't carry the current hash (rerun the build)."""
    want = stamp_assets(HEAD + FOOT)
    links = re.findall(r'(?:href|src)="[^"]*\?v=[0-9a-f]+"', want)
    out = []
    for page in pages:
        if not page.exists():
            out.append("%s is missing; run python3 build_guide.py" % page.name)
            continue
        text = page.read_text(encoding="utf-8")
        if any(l not in text for l in links):
            out.append("%s links an old copy of the CSS or JS; run python3 build_guide.py" % page.name)
    return out

FINE = """<p><strong>Not medical advice.</strong> This guide is general information for families, written from the public sources cited on each page. It isn't a substitute for your own doctor, nurse, midwife or your child's pediatrician, who know your situation. In an emergency call 911. For a possible poisoning call Poison Help at 1-800-222-1222. In a mental health crisis call or text 988.</p>
<p><strong>Sources and drawings.</strong> Every article lists its sources and the date it was last reviewed. Diagrams and tools are our own, drawn from those sources; no images were copied.</p>
<p><strong>Spot something wrong?</strong> Guidance changes, so check the linked source if a page is getting old. If something is wrong or out of date, open an issue on <a href="https://github.com/yijiang1/naperstars/issues">GitHub</a>.</p>"""

FOOT = site_footer(FINE, root="../") + """
<script src="search-index.js"></script>
<script src="../kids.js"></script>
<script src="guide.js"></script>
<script type="text/x-lazy" id="ms-anim-js" src="ms-anim.js"></script>
<script type="text/x-lazy" id="newborn-day-js" src="newborn-day.js"></script>
<script src="tools.js"></script>
</body>
</html>
"""


def stage_map(site):
    return dict((s["id"], s) for s in site["stages"])


def topic_map(site):
    return dict((t["id"], t) for t in site["topics"])


# Articles that cover this many stages or fewer are "mostly for" each of them;
# wider ones (checkups, vaccines, insurance...) are listed as "across many ages".
FOCUS_MAX_STAGES = 4


def stage_range(site, ids):
    """'Toddler', or 'Toddler – Teen' for an article that spans several stages."""
    order = [s["id"] for s in site["stages"]]
    stages = stage_map(site)
    ids = sorted(ids, key=order.index)
    if len(ids) == 1:
        return stages[ids[0]]["short"]
    return "%s \u2013 %s" % (stages[ids[0]]["short"], stages[ids[-1]]["short"])


def age_look(meta, site):
    """Which age look a page or card gets (guide.css [data-age]): playful for
    the youngest stages, calmer for teens. A two-stage article takes the older
    stage's look; one that spans more than two stages gets the neutral 'all'."""
    if len(meta["stages"]) > 2:
        return "all"
    order = [s["id"] for s in site["stages"]]
    return max(meta["stages"], key=order.index)


def pill(kind, item):
    """An age (in its own color) or a topic under an article's title: opens the hub on it."""
    color = ' style="--pill:%s"' % item["color"] if item.get("color") else ""
    return '<a class="pill"%s href="index.html#%s=%s"><span class="ic" aria-hidden="true">%s</span>%s</a>' % (
        color, kind, item["id"], item["icon"], esc(item["short"] if kind == "topic" else item["label"]))


def render_article(a, site, articles):
    meta = a["meta"]
    stages = stage_map(site)
    topics = topic_map(site)
    first_stage = stages[meta["stages"][0]]
    words = len(a["text"].split())
    minutes = max(1, int(round(words / 220.0)))

    out = [head(title=esc(meta["title"] + " | NaperStars parenting guide"),
                       desc=esc(meta["summary"]), body_class="g-article-page")]
    out.append(sky("guide", '<div class="site-wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Parenting guide</a>'
                            '<span aria-hidden="true">/</span><a href="index.html#stage=%s">%s</a></nav></div>'
                            % (first_stage["id"], esc(first_stage["label"])), search=GUIDE_SEARCH))
    # How far down the page you are: a gold line with a star at its tip (guide.js).
    out.append('<div class="read-bar" id="readBar" aria-hidden="true"><span>%s</span></div>' % STAR)
    out.append('<main id="main" class="site-wrap g-article-layout">')
    out.append('<article class="g-article" data-age="%s" style="--stage:%s">' % (age_look(meta, site), first_stage["color"]))
    # Inside the article: the text column (.a-main) and, on wide screens, the
    # section list beside it (.a-side, sticky). Narrow screens get the same list
    # folded at the top instead (.toc-fold). See DESIGN.md, "Article section list".
    toc_items = ['<li><a href="#%s">%s</a></li>' % (hid, esc(text)) for hid, text in a["toc"]]
    toc_items.append('<li><a href="#refs-h">Sources</a></li>')
    out.append('<div class="a-main">')
    out.append('<header class="a-head">')
    out.append('<span class="a-art" aria-hidden="true">%s</span>' % first_stage["icon"])
    out.append('<h1 class="display">%s</h1>' % esc(meta["title"]))
    out.append('<p class="a-summary">%s</p>' % esc(meta["summary"]))
    out.append('<div class="a-meta">')
    out.append("".join(pill("stage", stages[s]) for s in meta["stages"]))
    out.append("".join(pill("topic", topics[t]) for t in meta["topics"]))
    out.append('</div>')
    out.append('<p class="a-dates">Last reviewed <time datetime="%s">%s</time> &middot; %d min read &middot; %d sources'
               '<span class="a-read" id="aRead" hidden></span></p>'
               % (meta["reviewed"], fmt_date(meta["reviewed"]), minutes, len(a["refs"])))
    out.append('</header>')
    if meta.get("medical", True):
        out.append('<aside class="note-box note-medical" role="note"><strong>General information, not medical advice.</strong> '
                   'Ask your own doctor or your child\'s pediatrician about your situation. Emergency? Call 911.</aside>')
    # The current child's quest steps and to-dos for this page (tools.js fills it
    # in from what's saved on this device; hidden with no child saved).
    out.append('<aside class="kid-box" id="kidBox" aria-label="Your child\'s quests" hidden></aside>')
    out.append('<details class="toc toc-fold"><summary class="toc-h">On this page</summary><ol>%s</ol></details>'
               % "".join(toc_items))
    out.append('<div class="a-body">')
    out.append(a["body"])
    out.append('</div>')
    # Mark as read: guide.js fills this in and saves it in this browser only.
    if not meta.get("unlisted"):
        out.append('<div class="read-mark" id="readMark" data-slug="%s" hidden></div>' % a["slug"])

    # References
    out.append('<section class="refs" aria-labelledby="refs-h"><h2 id="refs-h">Sources</h2>')
    out.append('<p class="refs-intro">Numbers in the text point to these. Each was read on the date shown; follow the link for the full, current guidance.</p><ol>')
    for i, (key, src) in enumerate(a["refs"], 1):
        extra = ""
        if src.get("date"):
            extra += " (%s)" % esc(src["date"])
        note = ' <span class="ref-note">%s</span>' % esc(src["note"]) if src.get("note") else ""
        out.append('<li id="ref-%d"><span class="ref-org">%s.</span> <a href="%s" rel="noopener">%s</a>%s. '
                   'Accessed %s.%s</li>'
                   % (i, esc(src["org"]), esc(src["url"]), esc(src["title"]), extra,
                      fmt_date(src["accessed"]), note))
    out.append('</ol></section>')

    # Related: same topic, other articles; then same stage.
    related = []
    for b in articles:
        if b is a or b["meta"].get("unlisted"):
            continue
        score = len(set(b["meta"]["topics"]) & set(meta["topics"])) * 2 + \
            len(set(b["meta"]["stages"]) & set(meta["stages"]))
        if score:
            related.append((-score, b["meta"].get("order", 50), b["slug"], b))
    related.sort(key=lambda r: r[:3])
    if related:
        out.append('<section class="related" aria-labelledby="rel-h"><h2 id="rel-h">Keep reading</h2><ul class="card-grid small">')
        for r in related[:4]:
            out.append(card(r[3], site))
        out.append('</ul></section>')
    out.append('</div>')   # .a-main
    out.append('<aside class="a-side"><nav class="toc" aria-label="On this page"><p class="toc-h">On this page</p><ol>%s</ol></nav></aside>'
               % "".join(toc_items))
    out.append('</article>')
    out.append('</main>')
    out.append(stamp_assets(FOOT))
    return "\n".join(out)


def topic_icon(site, ids):
    """The icon of an article's first topic. On cards the badge's color is the age
    and its icon is the topic."""
    return topic_map(site)[ids[0]]["icon"]


def card(a, site, group=None):
    meta = a["meta"]
    topics = topic_map(site)
    st = stage_map(site)[meta["stages"][0]]
    tool_badge = '<span class="badge-tool">Interactive</span>' if a["tools"] else ""
    topic_labels = " &middot; ".join(esc(topics[t]["short"]) for t in meta["topics"])
    primary = "" if group is None or group == meta["stages"][0] else ' data-secondary="1"'
    return ('<li class="card" data-age="%s" style="--stage:%s" data-slug="%s" data-topics="%s"%s><a href="%s.html">'
            '<span class="ic" aria-hidden="true">%s</span>'
            '<span class="card-kicker">%s</span>'
            '<span class="card-title">%s</span>'
            '<span class="card-sum">%s</span>'
            '<span class="card-foot"><span class="card-topics">%s</span>%s</span></a></li>'
            % (age_look(meta, site), st["color"], a["slug"], " ".join(meta["topics"]), primary, a["slug"],
               topic_icon(site, meta["topics"]), esc(stage_range(site, meta["stages"])), esc(meta["title"]),
               esc(meta["summary"]), topic_labels, tool_badge))


# The dotted trail behind the ages: a wave through the seven stops, which sit at
# x = 50, 150 ... 650, up (y 8) and down (y 32) in turn, running on past both ends.
# guide.css sizes it so the stops land on it.
TRAIL = "M-50 32C0 32 0 8 50 8S100 32 150 32 200 8 250 8 300 32 350 32 400 8 450 8 500 32 550 32 600 8 650 8 700 32 750 32 800 8 850 8"


def render_hub(site, articles):
    newest = max(a["meta"]["reviewed"] for a in articles)
    articles = [a for a in articles if not a["meta"].get("unlisted")]
    stages = site["stages"]
    out = [head(title="Parenting guide | NaperStars",
                desc="A sourced, plain-language guide to raising kids, from planning a pregnancy to the teen years, with interactive tools.",
                body_class="g-hub-page")]

    # The title on the sky: search first, then links to a few articles.
    hero = ['<section class="page-intro hub-hero"><div class="site-wrap">',
            '<h1 class="page-title">Parenting guide</h1>',
            '<p class="page-lede">Plain-language answers from planning a pregnancy to the teen years, each one sourced '
            'from pediatric and public health experts.</p>',
            '<div class="hero-search"><label class="sr-only" for="hubSearch">Search the guide</label>'
            '<input type="search" id="hubSearch" class="search-input" placeholder="Try &quot;fever&quot; or &quot;car seat&quot;" '
            'enterkeyhint="search" autocomplete="off"></div>',
            '<p class="hub-quick" id="hubQuick">%s</p>' % "".join(
                '<a class="chip" href="%s.html">%s</a>' % (q["slug"], esc(q["label"])) for q in site["quick"]),
            '<p class="hub-count" id="hubFound" aria-live="polite" hidden></p>',
            '</div></section>']
    out.append(sky("guide", "\n".join(hero), "bedtime"))

    out.append('<main id="main">')
    # The age trail on the hill under the scene: one stop per stage, an "All ages"
    # reset and a birthday box that picks the stage for you. guide.js wires them up,
    # and pins each saved child's initial to their own stop.
    out.append('<section class="trail page-intro" aria-labelledby="ageQ"><div class="site-wrap">'
                '<div class="trail-head"><h2 class="trail-q" id="ageQ">How old is your child?</h2>'
                '<button type="button" class="chip stage-btn stage-all" data-stage="" aria-pressed="true">All ages</button>'
                '</div>')
    path = '<svg class="trail-path%s" viewBox="0 0 700 40" preserveAspectRatio="none" aria-hidden="true"><path d="' + TRAIL + '"/></svg>'
    out.append('<div class="timeline-box">%s%s<ol class="timeline" id="stageList" aria-labelledby="ageQ">' % (path % "", path % " walked"))
    for s in stages:
        n = sum(1 for a in articles if s["id"] in a["meta"]["stages"])
        out.append('<li data-age="%s"><button type="button" class="stage-btn" data-stage="%s" data-label="%s" aria-pressed="false" style="--stage:%s" '
                    'aria-label="%s, %s, %d articles">'
                    '<span class="ic stage-dot" aria-hidden="true">%s</span><span class="stage-name" aria-hidden="true">%s</span>'
                    '<span class="stage-age" aria-hidden="true">%s</span></button></li>'
                    % (s["id"], s["id"], esc(s["label"]), s["color"], esc(s["label"]), esc(s["ages"]), n,
                       s["icon"], esc(s["short"]), esc(s["ages"])))
    out.append('</ol></div>'
                '<div class="age-finder"><label for="kidDate"><span class="wide-only">or enter a </span>birthday or due date</label>'
                '<input type="date" id="kidDate" class="date-input">'
                '<span class="age-finder-out" id="kidDateOut" aria-live="polite"></span></div></div></section>')
    out.append('<section class="site-wrap hub-topics"><h2 class="strip-q" id="topicQ">What about?</h2>'
               '<div class="topics" id="topicList" role="group" aria-labelledby="topicQ">')
    out.append('<button type="button" class="chip topic-btn" data-topic="" aria-pressed="true">Everything</button>')
    for t in site["topics"]:
        out.append('<button type="button" class="chip has-ic topic-btn" data-topic="%s" data-label="%s" aria-pressed="false">'
                   '<span class="ic" aria-hidden="true">%s</span>%s</button>'
                   % (t["id"], esc(t["label"]), t["icon"], esc(t["short"])))
    out.append('</div></section>')
    # The saved child, their next to-do and how much has been read: guide.js fills this
    # in, and only once there is something to show.
    out.append('<section class="site-wrap hub-you" id="hubYou" aria-label="Your progress" hidden></section>')

    # Results, grouped by stage. JS filters them; without JS everything shows. With
    # nothing picked, each age shows a first row and a button for the rest. With one
    # age picked, its group becomes a panel: steps to the ages either side, the
    # articles mostly for it, its tools and quests, then ones that cover many ages.
    tools_for = {}
    by_tool = {}
    for a in articles:
        for t in a["tools"]:
            by_tool.setdefault(t, a)
    for t in site["tools"]:
        if t["id"] in by_tool:
            for sid in t.get("stages", []):
                tools_for.setdefault(sid, []).append((t, by_tool[t["id"]]))
    out.append('<div class="site-wrap list-status" id="hubStatus" hidden><p class="list-count" id="hubCount" aria-live="polite"></p>'
               '<div class="list-active" id="activeBar" role="group" aria-label="Active filters"></div></div>')
    out.append('<section class="site-wrap results" id="results" aria-label="Articles">')
    for i, s in enumerate(stages):
        group = [a for a in articles if s["id"] in a["meta"]["stages"]]
        if not group:
            continue
        elsewhere = lambda a: a["meta"]["stages"][0] != s["id"]
        rest = lambda a: (a["meta"].get("order", 50), a["meta"]["title"])
        prev_s = stages[i - 1] if i > 0 else None
        next_s = stages[i + 1] if i + 1 < len(stages) else None
        out.append('<div class="stage-group" data-group="%s" data-age="%s" style="--stage:%s">' % (s["id"], s["id"], s["color"]))
        out.append('<div class="group-head"><span class="ic stage-dot" aria-hidden="true">%s</span><div class="group-title">'
                   '<h2 class="group-h">%s <span class="group-age">%s</span></h2>'
                   '<p class="group-sum">%s</p></div>' % (s["icon"], esc(s["label"]), esc(s["ages"]), esc(s["blurb"])))
        out.append('<div class="stage-steps">')
        if prev_s:
            out.append('<button type="button" class="btn step-btn" data-go="%s"><span aria-hidden="true">&larr;</span> %s</button>'
                       % (prev_s["id"], esc(prev_s["short"])))
        if next_s:
            out.append('<button type="button" class="btn step-btn" data-go="%s">%s <span aria-hidden="true">&rarr;</span></button>'
                       % (next_s["id"], esc(next_s["short"])))
        out.append('</div></div>')
        # "Mostly for this age" runs from the most specific to the widest.
        focus = sorted((a for a in group if len(a["meta"]["stages"]) <= FOCUS_MAX_STAGES),
                       key=lambda a: (len(a["meta"]["stages"]), elsewhere(a)) + rest(a))
        wide = sorted((a for a in group if len(a["meta"]["stages"]) > FOCUS_MAX_STAGES),
                      key=lambda a: (elsewhere(a),) + rest(a))

        def card_set(kind, title, items):
            if items:
                out.append('<div class="card-set" data-set="%s"><h3 class="sub-h">%s</h3><ul class="card-grid">' % (kind, title))
                out.extend(card(a, site, s["id"]) for a in items)
                out.append('</ul></div>')

        card_set("focus", "Mostly for this age", focus)
        tl = tools_for.get(s["id"], [])
        if tl:
            out.append('<div class="group-tools"><h3 class="sub-h">Tools for this age</h3><ul class="tool-chips">')
            for t, a in tl:
                out.append('<li><a href="%s.html?stage=%s#tool-%s"><span class="ic" aria-hidden="true">%s</span>%s</a></li>'
                           % (a["slug"], s["id"], t["id"], t["icon"], esc(t["label"])))
            out.append('</ul></div>')
        if s["id"] != "pregnancy":
            # "Quests for this age": tools.js fills it from the quests data.
            out.append('<div class="group-tools group-quests" data-stage="%s" hidden></div>' % s["id"])
        card_set("wide", "Across many ages", wide)
        out.append('<button type="button" class="btn more-btn group-more" data-go="%s" hidden>See all %d<span class="sr-only"> for %s</span>%s</button>'
                   % (s["id"], len(group), esc(s["label"]), CHEV))
        out.append('</div>')
    out.append('<div class="search-results" id="searchResults" hidden><ul class="card-grid" id="searchList"></ul></div>')
    out.append('<div class="empty" id="noResults" hidden><span class="brand-logo" aria-hidden="true">%s</span>'
               'Nothing matches yet. Try a simpler word, or drop a filter.<br><button type="button" class="btn" id="hubClear">Clear all</button></div>' % STAR)
    out.append('</section>')

    # Tools. A tool for one or two ages wears that age's color.
    colors = dict((s["id"], s["color"]) for s in stages)
    out.append('<section class="site-wrap tools-strip" id="toolsStrip" aria-labelledby="tools-h"><h2 id="tools-h" class="hub-h">Interactive tools</h2>'
               '<ul class="tool-grid">')
    for t in site["tools"]:
        a = by_tool.get(t["id"])
        if not a:
            continue
        tool_stages = t.get("stages", [])
        tint = ' style="--c:%s"' % colors[tool_stages[0]] if 0 < len(tool_stages) <= 2 else ""
        out.append('<li data-stages="%s"%s><a href="%s.html#tool-%s" data-page="%s.html" data-tool-link="%s"><span class="ic" aria-hidden="true">%s</span>'
                   '<span class="tool-name">%s</span><span class="tool-desc">%s</span></a></li>'
                   % (esc(" ".join(tool_stages)), tint, a["slug"], t["id"], a["slug"], t["id"], t["icon"], esc(t["label"]), esc(t["desc"])))
    out.append('</ul><button type="button" class="btn more-btn" id="toolsMore" aria-expanded="false" hidden></button></section>')

    # For a visitor with no child saved: what My kids adds (guide.js shows it).
    out.append('<section class="site-wrap hub-invite" id="hubInvite" hidden><div class="invite-card"><span class="brand-logo" aria-hidden="true">%s</span>'
               '<div><h2 class="hub-h">Make it a game for your child</h2><p>Add them on My kids and the guide opens on their age, '
               'with their quests, milestones and to-dos to tick off. Saved only on this device.</p></div>'
               '<a class="btn star" href="my-kids.html">Add your child</a></div></section>' % STAR)

    icons = dict((t["id"], t["icon"]) for t in site["topics"])
    out.append('<section class="site-wrap about-sources" aria-labelledby="about-h"><h2 id="about-h" class="hub-h">How this guide is made</h2>'
               '<ul class="about-grid">'
               '<li><span class="ic" aria-hidden="true">' + icons["safety"] + '</span><div><strong>Primary sources first.</strong> Facts come from professional medical bodies (such as the American Academy of Pediatrics and the American College of Obstetricians and Gynecologists), government health and safety agencies (such as the CDC, NIH and NHTSA), and Illinois state agencies and laws for anything local.</div></li>'
               '<li><span class="ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9.5 4 7 20M17 4l-2.5 16M4.5 9h16M3.5 15h16"/></svg></span><div><strong>Every claim is numbered.</strong> Each article lists its sources with links and the date we read them, and shows when the page was last reviewed.</div></li>'
               '<li><span class="ic" aria-hidden="true">' + icons["learning"] + '</span><div><strong>Our own words and pictures.</strong> Text is written in plain language, and every diagram, chart and tool was made for this site from the cited numbers.</div></li>'
               '<li><span class="ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 4v16.5M7.5 20.5h9M5 7.5h14M5 7.5 2.5 14h5zM19 7.5 16.5 14h5z"/></svg></span><div><strong>Where experts disagree, we say so.</strong> For example, federal and pediatric vaccine schedules diverged in 2025 and 2026, and the guide shows both.</div></li>'
               '</ul><p class="hub-updated">Newest review: %s. %d articles.</p></section>' % (fmt_date(newest), len(articles)))
    out.append('</main>')
    out.append(stamp_assets(FOOT))
    return "\n".join(out)


def render_kids(site, articles):
    """My kids: each child's game (the quests tool), today's to-dos, places
    explored on the map and the parent's reading achievements. Everything on it
    is drawn by guide.js and tools.js from what's saved in this browser."""
    out = [head(title="My kids | NaperStars",
                desc="Each child's milestones, checkups and big steps as a game, plus the places you've explored together. Saved only on your device.",
                body_class="g-kids-page")]
    out.append(sky("kids", '<section class="page-intro"><div class="site-wrap">\n'
                   '<h1 class="page-title">My kids</h1>\n'
                   '<p class="page-lede">Milestones, checkups, big steps and places explored, as a game you play together. '
                   'Ticks on the map and in the guide count here too. <a href="growing-up-quests.html">How the quests work</a></p>\n'
                   '</div></section>', "campout"))
    out.append('<main id="main">')
    out.append('<section class="site-wrap kids-game"><div data-tool="quests"></div></section>')
    out.append('<section class="site-wrap kids-explore" id="kidsExplore" hidden></section>')
    out.append('<section class="site-wrap reading kids-reading" id="readingTracker" data-title="Parent achievements" aria-labelledby="reading-h" hidden></section>')
    out.append('<section class="site-wrap kids-privacy"><p><strong>Saved only on this device.</strong> Names, birth dates, ticks, logs and places stay in this browser. '
               'Nothing is sent to us or anyone else, and there are no accounts. Use <strong>Save a backup file</strong> in the game now and then: one file holds '
               'your children, their quests and places, and your reading.</p></section>')
    out.append('</main>')
    out.append(stamp_assets(FOOT))
    return "\n".join(out)


def search_index(site, articles):
    stages = stage_map(site)
    topics = topic_map(site)
    rows = []
    for a in articles:
        m = a["meta"]
        rows.append({
            "s": a["slug"],
            "t": m["title"],
            "d": m["summary"],
            "k": " ".join(m.get("keywords", [])),
            "h": " ".join(t for _, t in a["toc"]),
            "x": a["text"][:6000],
            "st": m["stages"],
            "tp": m["topics"],
            "sl": stage_range(site, m["stages"]),
            "tl": " · ".join(topics[t]["short"] for t in m["topics"]),
            "c": stages[m["stages"][0]]["color"],
            "i": bool(a["tools"]),
            "a": age_look(m, site),
        })
        if m.get("unlisted"):
            rows[-1]["u"] = 1    # found by search, but not counted in reading progress
    return ("// Generated by build_guide.py from guide/src. Don't edit by hand.\n"
            "window.GUIDE_INDEX = " + json.dumps(rows, ensure_ascii=False, separators=(",", ":")) + ";\n"
            "window.GUIDE_TOOLS = " + json.dumps(dict((t["id"], {"label": t["label"], "icon": t["icon"]}) for t in site["tools"]),
                                                 ensure_ascii=False, separators=(",", ":")) + ";\n"
            "window.GUIDE_TOPICS = " + json.dumps(dict((t["id"], {"label": t["label"], "icon": t["icon"]}) for t in site["topics"]),
                                                  ensure_ascii=False, separators=(",", ":")) + ";\n"
            "window.GUIDE_STAGES = " + json.dumps([{"id": s["id"], "label": s["label"], "color": s["color"]} for s in site["stages"]],
                                                  ensure_ascii=False, separators=(",", ":")) + ";\n")


def check_newborn_day(articles, errors):
    """newborn-day.js cites sources by key: each must be one of its host
    article's sources, with the same URL, so the tool can't cite what the page
    doesn't list."""
    js = GUIDE / "newborn-day.js"
    host = [a for a in articles if a["slug"] == "newborn-day-simulator"]
    if not js.exists() or not host:
        return
    src = host[0]["meta"]["sources"]
    text = js.read_text(encoding="utf-8")
    block = re.search(r"var SRC = \{(.*?)\n\};", text, re.S)
    if not block:
        errors.append("newborn-day.js: can't find the SRC block")
        return
    keys = set()
    for key, url in re.findall(r"'([a-z0-9-]+)': \[.*?'(https://[^']+)'\]", block.group(1)):
        keys.add(key)
        if key not in src:
            errors.append("newborn-day.js: source %r is not in newborn-day-simulator's sources" % key)
        elif src[key]["url"] != url:
            errors.append("newborn-day.js: source %r has a different URL than the article" % key)
    for key in set(re.findall(r"src: \[([^\]]*)\]", text)):
        for k in re.findall(r"'([a-z0-9-]+)'", key):
            if k not in keys:
                errors.append("newborn-day.js: a choice cites %r, which isn't in SRC" % k)


def main():
    check_only = "--check" in sys.argv
    site = load_site()
    errors = []
    articles = []
    for path in sorted(ARTICLES.glob("*.html")):
        a = load_article(path, site, errors)
        if a:
            articles.append(a)
    if not articles:
        errors.append("no articles found in %s" % ARTICLES)
    check_newborn_day(articles, errors)
    slugs = set(a["slug"] for a in articles)
    for q in site["quick"]:
        if q.get("slug") not in slugs or not q.get("label"):
            errors.append("site.json: quick link %r needs a label and an article's slug" % q)
    if errors:
        for e in errors:
            print("ERROR: " + e)
        raise SystemExit(1)
    articles.sort(key=lambda a: ([s["id"] for s in site["stages"]].index(a["meta"]["stages"][0]),
                                 a["meta"].get("order", 50), a["meta"]["title"]))
    if check_only:
        stale = stale_asset_links([GUIDE / "index.html", GUIDE / "my-kids.html"] + [GUIDE / (a["slug"] + ".html") for a in articles])
        if stale:
            for e in stale:
                print("ERROR: " + e)
            raise SystemExit(1)
        print("guide OK: %d articles, %d sources" % (len(articles), sum(len(a["refs"]) for a in articles)))
        return
    written = 0
    for a in articles:
        (GUIDE / (a["slug"] + ".html")).write_text(render_article(a, site, articles), encoding="utf-8")
        written += 1
    (GUIDE / "index.html").write_text(render_hub(site, articles), encoding="utf-8")
    (GUIDE / "my-kids.html").write_text(render_kids(site, articles), encoding="utf-8")
    (GUIDE / "search-index.js").write_text(search_index(site, articles), encoding="utf-8")
    # Drop pages whose source article was removed or renamed.
    keep = set(a["slug"] + ".html" for a in articles) | {"index.html", "my-kids.html"}
    for old in GUIDE.glob("*.html"):
        if old.name not in keep:
            old.unlink()
            print("Removed stale %s" % old.name)
    print("Wrote guide: %d articles + index.html + my-kids.html + search-index.js" % written)


if __name__ == "__main__":
    try:
        main()
    except GuideError as e:
        raise SystemExit("ERROR: %s" % e)

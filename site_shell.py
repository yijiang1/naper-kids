"""What every NaperStars page shares outside its own content: the header and nav,
the hand-drawn scene behind the page title, and the footer. build.py (map),
build_classes.py and build_guide.py all call these, so the pages can't drift
apart. Styles are in site.css; the drawings are in art/.

Python 3.6 compatible (no f-string = or walrus); stdlib only.
"""

import pathlib
import re

ROOT = pathlib.Path(__file__).parent
SITE_CSS = ROOT / "site.css"
ART = ROOT / "art"

# (id, label). "map" is index.html: places to go and kids' care on one map, with
# a "Show" switch on that page (Everything / Things to do / Kids' care).
# "classes" is classes.html (build_classes.py): kids' classes, lessons, camps and
# teams around Naperville, from classes.json.
# "kids" is My kids (guide/my-kids.html): each child's quests, achievements and
# places visited, saved only in the browser. kids.js shows the current child's
# name and level in that nav item.
NAV = [
    ("map", "Map"),
    ("classes", "Classes"),
    ("guide", "Parenting guide"),
    ("kids", "My kids"),
]
PAGES = {"map": "index.html", "classes": "classes.html", "guide": "guide/index.html",
         "kids": "guide/my-kids.html"}
# A shorter label for phones, where the nav is a tab bar (site.css swaps them).
SHORT = {"guide": "Guide"}
# One icon per nav item, 24x24, stroke only: a folded map, a paint palette, an
# open book, a smiling kid. Shown in the phone's tab bar and on wide screens.
NAV_ICONS = {
    "map": '<path d="M9 4.5 3.5 6.7v12.8L9 17.3l6 2.2 5.5-2.2V4.5L15 6.7z"/><path d="M9 4.5v12.8M15 6.7v12.8"/>',
    "classes": '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.3 0 1.9-.9 1.9-1.8 0-1.5-1.2-1.7-1.2-2.9 0-.9.7-1.4 1.6-1.4h2.2a4 4 0 0 0 4-4c0-3.9-3.8-6.9-8.5-6.9z"/>'
               '<path d="M7.5 12h.01M9.8 8h.01M14.5 7.8h.01"/>',
    "guide": '<path d="M12 6.5C10 5 7 4.5 3.5 5v13.3c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v13.3"/>',
    "kids": '<circle cx="12" cy="13" r="7.8"/><path d="M9.2 15.2c1.5 1.8 4.1 1.8 5.6 0M9.3 11.5h.01M14.7 11.5h.01M12 5.2c-.2-1.5.8-2.6 2.3-2.7"/>',
}

TAGLINE = "Big adventures for little stars."
# The smiling star is drawn in a 24x24 box; the favicon (in each page's <head>) is
# the same star without the face, which is too small to read at 16px.
STAR = (
    '<svg viewBox="0 0 24 24">'
    '<path d="M12 3.2l2.5 5.3 5.8.7-4.3 4 1.1 5.8L12 16.1 6.9 19l1.1-5.8-4.3-4 5.8-.7z" '
    'fill="#FFC94A" stroke="#FFC94A" stroke-width="2.4" stroke-linejoin="round"/>'
    '<g fill="#1E2A4A"><circle cx="10.2" cy="11" r=".85"/><circle cx="13.8" cy="11" r=".85"/></g>'
    '<path d="M10.2 13.2q1.8 1.7 3.6 0" fill="none" stroke="#1E2A4A" stroke-linecap="round"/></svg>'
)
BRAND = (
    '<span class="brand-logo" aria-hidden="true">' + STAR + '</span>'
    '<span class="brand-name">Naper<b>Stars</b> <span class="brand-tag">' + TAGLINE + '</span></span>'
)


def site_css():
    return SITE_CSS.read_text(encoding="utf-8")


def art(name):
    """A drawing from art/ as one line of inline SVG, without its comment."""
    svg = (ART / (name + ".svg")).read_text(encoding="utf-8")
    svg = re.sub(r"<!--.*?-->", "", svg, flags=re.S)
    return re.sub(r">\s+<", "><", svg).strip().replace("\n", " ")


def scene(name):
    """The night scene behind a page title: goes first inside <div class="sky">,
    before the header and the .page-intro. Decoration only, so it is hidden from
    screen readers."""
    return '<div class="scene scene-%s" aria-hidden="true">%s</div>' % (name, art(name))


def nav_links(root):
    return [(key, label, root + PAGES[key]) for key, label in NAV]


def site_header(current, root="", app=False, search=""):
    """current: "map", "classes", "guide" or "kids". root: path back to the site root ("" for
    index.html, "../" for guide pages). app=True is the map page itself (kept so
    callers can say which page they are; the nav is plain links either way).
    search: HTML for the right-hand search slot. On phones the same nav is the
    tab bar at the bottom of the screen (site.css)."""
    items = []
    for key, label, href in nav_links(root):
        cur = ' aria-current="page"' if key == current else ""
        ico = '<span class="nav-ico" aria-hidden="true"><svg viewBox="0 0 24 24">%s</svg></span>' % NAV_ICONS[key]
        if key == "kids":
            items.append('<a class="nav-item nav-kids" href="%s"%s>%s<span class="nav-kids-label">%s</span>'
                         '<span class="nav-kid" hidden></span></a>' % (href, cur, ico, label))
        elif key in SHORT:
            items.append('<a class="nav-item" href="%s"%s>%s<span class="nav-long">%s</span>'
                         '<span class="nav-short">%s</span></a>' % (href, cur, ico, label, SHORT[key]))
        else:
            items.append('<a class="nav-item" href="%s"%s>%s<span>%s</span></a>' % (href, cur, ico, label))
    return (
        '<header class="site-header">\n'
        '  <div class="site-wrap site-header-row">\n'
        '    <a class="brand" href="%sindex.html">%s</a>\n'
        '    <nav class="site-nav" id="siteNav" aria-label="Site">\n      %s\n    </nav>\n'
        '%s'
        '  </div>\n'
        '</header>\n'
    ) % (root, BRAND, "\n      ".join(items), ("    " + search + "\n") if search else "")


def site_footer(fine, root=""):
    """The footer: a little town at night, the links again, the numbers to call,
    then `fine`, the page's own fine print (HTML paragraphs)."""
    links = "".join('<li><a href="%s">%s</a></li>' % (href, label) for _, label, href in nav_links(root))
    return (
        '<footer class="site-footer">\n'
        '  <div class="foot-hills" aria-hidden="true">' + art("hills") + '</div>\n'
        '  <div class="foot-body"><div class="site-wrap">\n'
        '    <div class="foot-top">\n'
        '      <div class="foot-brand"><p class="sign-off"><span class="brand-logo" aria-hidden="true">' + STAR + '</span>'
        '<span>Naper<b>Stars</b></span></p><p class="foot-tag">' + TAGLINE + '</p></div>\n'
        '      <nav class="foot-nav" aria-label="Footer"><h2>Explore</h2><ul>' + links + '</ul></nav>\n'
        '      <div class="foot-help"><h2>Need help now?</h2><ul>'
        '<li><a href="tel:911"><b>911</b></a> Emergency</li>'
        '<li><a href="tel:+18002221222"><b>1-800-222-1222</b></a> Poison Help</li>'
        '<li><a href="tel:988"><b>988</b></a> Call or text in a mental health crisis</li>'
        '<li><a href="%sindex.html#care">Kids&rsquo; ERs and urgent care on the map</a></li></ul></div>\n'
        '    </div>\n'
        '    <div class="foot-fine">\n%s\n    </div>\n'
        '  </div></div>\n'
        '</footer>'
    ) % (root, fine)


def fill_shell(html, header, scene_name, root=""):
    """Fill a page template (index_template.html, classes_template.html): the
    __SCENE__ and __SITE_HEADER__ placeholders, and the shared footer around the
    fine print the template keeps between <!--footer--> and <!--/footer-->."""
    for marker in ("__SCENE__", "__SITE_HEADER__", "<!--footer-->", "<!--/footer-->"):
        if html.count(marker) != 1:
            raise SystemExit("the template needs exactly one %s" % marker)
    before, rest = html.split("<!--footer-->")
    fine, after = rest.split("<!--/footer-->")
    html = before + site_footer(fine.strip("\n"), root) + after
    return html.replace("__SCENE__", scene(scene_name)).replace("__SITE_HEADER__", header)

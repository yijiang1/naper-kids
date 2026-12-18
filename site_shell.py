"""The header every Naper Kids page shares: brand, the nav and a search slot.
build.py (map page) and build_guide.py (guide pages) both call site_header(),
so the nav can't drift between pages. Styles are in site.css.

Python 3.6 compatible (no f-string = or walrus); stdlib only.
"""

import pathlib

ROOT = pathlib.Path(__file__).parent
SITE_CSS = ROOT / "site.css"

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
# A shorter label for phones, where four pills share one row (site.css swaps them).
SHORT = {"guide": "Guide"}


def site_css():
    return SITE_CSS.read_text(encoding="utf-8")


def site_header(current, root="", app=False, search=""):
    """current: "map", "classes", "guide" or "kids". root: path back to the site root ("" for
    index.html, "../" for guide pages). app=True is the map page itself (kept so
    callers can say which page they are; the nav is plain links either way).
    search: HTML for the right-hand search slot."""
    items = []
    for key, label in NAV:
        href = root + PAGES[key]
        cur = ' aria-current="page"' if key == current else ""
        if key == "kids":
            items.append('<a class="nav-item nav-kids" href="%s"%s><span class="nav-kids-label">%s</span>'
                         '<span class="nav-kid" hidden></span></a>' % (href, cur, label))
        elif key in SHORT:
            items.append('<a class="nav-item" href="%s"%s><span class="nav-long">%s</span>'
                         '<span class="nav-short">%s</span></a>' % (href, cur, label, SHORT[key]))
        else:
            items.append('<a class="nav-item" href="%s"%s>%s</a>' % (href, cur, label))
    return (
        '<header class="site-header">\n'
        '  <div class="site-wrap site-header-row">\n'
        '    <a class="brand" href="%sindex.html"><span class="brand-logo" aria-hidden="true">N</span>Naper Kids</a>\n'
        '    <nav class="site-nav" id="siteNav" aria-label="Site">\n      %s\n    </nav>\n'
        '%s'
        '  </div>\n'
        '</header>\n'
    ) % (root, "\n      ".join(items), ("    " + search + "\n") if search else "")

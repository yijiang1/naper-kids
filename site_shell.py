"""The header every Naper Kids page shares: brand, the three-way nav and a
search slot. build.py (map page) and build_guide.py (guide pages) both call
site_header(), so the nav can't drift between pages. Styles are in site.css.

Python 3.6 compatible (no f-string = or walrus); stdlib only.
"""

import pathlib

ROOT = pathlib.Path(__file__).parent
SITE_CSS = ROOT / "site.css"

# (id, label). "places" and "care" are the two modes of the map page.
NAV = [
    ("places", "Places to go"),
    ("care", "Kids' care"),
    ("guide", "Parenting guide"),
]


def site_css():
    return SITE_CSS.read_text(encoding="utf-8")


def site_header(current, root="", app=False, search=""):
    """current: "places", "care" or "guide". root: path back to the site root
    ("" for index.html, "../" for guide pages). app=True is the map page itself,
    where Places/Kids' care are buttons that switch mode without reloading (the
    page's setMode() marks the pressed one; Kids' care starts hidden until the
    data has a care list). search: HTML for the right-hand search slot."""
    items = []
    for key, label in NAV:
        if app and key in ("places", "care"):
            items.append(
                '<button class="nav-item mode-tab" type="button" data-mode="%s" aria-pressed="%s"%s>%s</button>'
                % (key, "true" if key == current else "false", " hidden" if key == "care" else "", label))
            continue
        if key == "guide":
            href = root + "guide/index.html"
        elif key == "care":
            href = root + "index.html#care"
        else:
            href = root + "index.html"
        cur = ' aria-current="page"' if key == current else ""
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

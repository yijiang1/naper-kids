#!/usr/bin/env python3
"""
Builds classes.html (kids' classes, lessons, camps and teams around Naperville)
from classes.json + classes_template.html, with the shared header (site_shell.py),
stylesheet (site.css) and kids.js inlined, so the page is one self-contained file
like index.html.

    python3 build_classes.py           # check classes.json, then write classes.html
    python3 build_classes.py --check   # check only (also fails if classes.html is stale)

classes.html is generated: edit classes.json or classes_template.html and rerun.
Every entry is checked on the provider's own site; see CLASSES.md for the rules
and the leads that were left out.

Python 3.6 compatible, stdlib only.
"""

import datetime
import json
import pathlib
import re
import sys

from site_shell import SIGN_OFF, site_css, site_header

ROOT = pathlib.Path(__file__).parent
DATA = ROOT / "classes.json"
TEMPLATE = ROOT / "classes_template.html"
OUTPUT = ROOT / "classes.html"
KIDS_JS = ROOT / "kids.js"

# Keep in step with CATEGORY_COLORS in classes_template.html.
CATEGORIES = [
    "Art", "Dance", "Gymnastics & Ninja", "Martial Arts", "Music & Theater",
    "Sports", "Swimming", "STEM & Coding", "Tutoring & Academics",
    "Languages & Culture", "Cooking", "Horseback Riding", "Fitness & Yoga",
    "Nature & Outdoors",
]
FORMATS = ["classes", "private lessons", "camps", "teams & leagues"]
REQUIRED = ["id", "name", "category", "offers", "formats", "town", "website", "note", "checked"]
OPTIONAL = ["ages", "age_min", "age_max", "address", "phone", "cost", "special_needs",
            "free_trial", "lead"]
KEY_ORDER = ["id", "name", "category", "offers", "formats", "ages", "age_min", "age_max",
             "town", "address", "phone", "website", "cost", "note", "special_needs",
             "free_trial", "checked", "lead"]
ID_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
PHONE_RE = re.compile(r"^\(\d{3}\) \d{3}-\d{4}$")
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")


def valid_date(s):
    if not isinstance(s, str) or not DATE_RE.match(s):
        return False
    try:
        datetime.datetime.strptime(s, "%Y-%m-%d")
    except ValueError:
        return False
    return True


def check(data):
    """Returns a list of problems in classes.json (empty = fine)."""
    errs = []
    if not valid_date(data.get("updated")):
        errs.append("top-level 'updated' must be a YYYY-MM-DD date")
    progs = data.get("programs")
    if not isinstance(progs, list) or not progs:
        return errs + ["'programs' must be a non-empty list"]
    seen = set()
    for i, p in enumerate(progs):
        where = "programs[%d] %s" % (i, p.get("id", "?"))
        for k in REQUIRED:
            if p.get(k) in (None, "", []):
                errs.append("%s: missing %s" % (where, k))
        for k in p:
            if k not in REQUIRED and k not in OPTIONAL:
                errs.append("%s: unknown key %r" % (where, k))
        pid = p.get("id", "")
        if not ID_RE.match(pid):
            errs.append("%s: id must be a lowercase slug" % where)
        if pid in seen:
            errs.append("%s: duplicate id" % where)
        seen.add(pid)
        if p.get("category") not in CATEGORIES:
            errs.append("%s: category %r is not one of %s" % (where, p.get("category"), CATEGORIES))
        offers = p.get("offers")
        if not isinstance(offers, list) or not offers or not all(isinstance(o, str) and o for o in offers):
            errs.append("%s: offers must be a non-empty list of strings" % where)
        fm = p.get("formats")
        if not isinstance(fm, list) or not fm or any(f not in FORMATS for f in fm):
            errs.append("%s: formats must be a non-empty list from %s" % (where, FORMATS))
        for k in ("age_min", "age_max"):
            if k in p and p[k] is not None and not (isinstance(p[k], (int, float)) and 0 <= p[k] <= 99):
                errs.append("%s: %s must be a number of years" % (where, k))
        if "age_min" in p and p["age_min"] is None:
            errs.append("%s: age_min can't be null (leave it out)" % where)
        if isinstance(p.get("age_min"), (int, float)) and isinstance(p.get("age_max"), (int, float)) \
                and p["age_min"] > p["age_max"]:
            errs.append("%s: age_min is above age_max" % where)
        if not re.match(r"^https?://", p.get("website", "")):
            errs.append("%s: website must be http(s)" % where)
        if "phone" in p and not PHONE_RE.match(p["phone"]):
            errs.append("%s: phone must look like (630) 555-1234" % where)
        if "free_trial" in p and p["free_trial"] is not True:
            errs.append("%s: free_trial is true or left out" % where)
        if not valid_date(p.get("checked")):
            errs.append("%s: checked must be a YYYY-MM-DD date" % where)
        for k in ("name", "town", "note", "ages", "address", "cost", "special_needs"):
            if k in p and not isinstance(p[k], str):
                errs.append("%s: %s must be text" % (where, k))
    return errs


def render(data):
    template = TEMPLATE.read_text(encoding="utf-8")
    for marker in ("__SITE_HEADER__", "/*__SITE_CSS__*/", "/*__KIDS_JS__*/", "__CLASSES_JSON__",
                   "__COUNT__", "__UPDATED__"):
        if marker not in template:
            raise SystemExit("classes_template.html is missing the %s placeholder" % marker)
    search = ('<div class="site-search"><input type="search" id="search" class="search-input" '
              'placeholder="Search classes, e.g. ballet or chess" aria-label="Search classes" '
              'enterkeyhint="search" autocomplete="off"></div>')
    header = site_header("classes", search=search)
    payload = {"updated": data["updated"], "categories": CATEGORIES,
               "programs": [ordered(p) for p in data["programs"]]}
    # "</" can't appear inside the inline <script>, whatever a name or note holds.
    blob = json.dumps(payload, ensure_ascii=False).replace("</", "<\\/")
    d = datetime.datetime.strptime(data["updated"], "%Y-%m-%d")
    updated = "%s %d, %d" % (d.strftime("%B"), d.day, d.year)
    return (template.replace("/*__SITE_CSS__*/", site_css())
                    .replace("/*__KIDS_JS__*/", KIDS_JS.read_text(encoding="utf-8"))
                    .replace("__SITE_HEADER__", header)
                    .replace("__SIGN_OFF__", SIGN_OFF)
                    .replace("__COUNT__", str(len(data["programs"])))
                    .replace("__UPDATED__", updated)
                    .replace("__CLASSES_JSON__", blob))


def ordered(p):
    out = {}
    for k in KEY_ORDER:
        if k in p:
            out[k] = p[k]
    return out


def main():
    data = json.loads(DATA.read_text(encoding="utf-8"))
    errs = check(data)
    if errs:
        for e in errs:
            print("classes.json: " + e)
        sys.exit(1)
    html = render(data)
    if "--check" in sys.argv:
        if not OUTPUT.exists() or OUTPUT.read_text(encoding="utf-8") != html:
            print("classes.html is out of date; run python3 build_classes.py")
            sys.exit(1)
        print("classes.json OK (%d programs), classes.html up to date" % len(data["programs"]))
        return
    OUTPUT.write_text(html, encoding="utf-8")
    print("Wrote %s (%d programs, %s bytes)" % (OUTPUT.name, len(data["programs"]), format(len(html), ",")))


if __name__ == "__main__":
    main()

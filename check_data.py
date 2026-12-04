#!/usr/bin/env python3
"""
Validates venues.json so a bad hand edit never gets baked into index.html.

Checks every entry in "venues" (not "candidates" — those are an updater
holding pen and are allowed to be incomplete until promoted):
  - required fields are present: name, category, lat, lng, address, cost,
    age, note
  - ids are unique and are clean slugs (lowercase, hyphen-separated)
  - coordinates are within ~90 km of "center" (the Chicago six-county metro)
  - rating (if set) is between 0 and 5
  - season / tags / indoor (if set) only use their fixed vocabularies
  - sound (optional) is a whole number 1-5: how loud the background music is
  - kids_menu (required for category "Restaurants", optional elsewhere) is
    well-formed: a link to the restaurant's own menu, a "checked" date, and
    at least one section with at least one named item

It also checks the separate "care" list (hospitals/ERs, urgent care,
pediatric dentists): required fields, a fixed category and tag vocabulary,
phone/website/checked-date shapes, and ids that don't collide with "venues".

Runs by hand, or in the weekly workflow right before build.py:
    python3 check_data.py
"""

import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import update_venues as upd  # noqa: E402 (reuses distance_m/CENTER)

DATA_PATH = os.path.join(HERE, "venues.json")

REQUIRED_FIELDS = ("name", "category", "lat", "lng", "address", "cost", "age", "note")
SLUG_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
MAX_DISTANCE_KM = 90.0  # matches update_venues.py's MAX_CANDIDATE_DISTANCE_M
TAG_VOCAB = {"restrooms", "fenced", "shade", "stroller", "food", "water-play", "picnic", "parking", "sensory"}
SEASON_VOCAB = {"year-round", "summer", "winter"}
CARE_REQUIRED_FIELDS = ("name", "category", "lat", "lng", "address", "phone", "website", "note", "checked")
CARE_OPTIONAL_FIELDS = ("id", "place_id", "rating", "rating_count", "hours", "age", "insurance", "costs", "tags")
CARE_CATEGORIES = {"Hospitals & ER", "Urgent Care", "Pediatric Dentists"}
# Keep in sync with CARE_TAG_LABELS in index_template.html.
CARE_TAG_VOCAB = {"open-24-7", "peds-er", "walk-in", "evenings-weekends", "online-booking",
                  "sedation", "special-needs", "emergency-dental"}
PHONE_RE = re.compile(r"^\(\d{3}\) \d{3}-\d{4}$")
RESTAURANT_CATEGORY = "Restaurants"  # these must carry a kids_menu
SENSORY_KEYS = {"note", "url", "checked"}
MENU_KEYS = {"url", "summary", "sections", "checked"}
MENU_SECTION_KEYS = {"title", "note", "items"}
MENU_ITEM_KEYS = {"name", "desc", "price"}
URL_RE = re.compile(r"^https?://\S+$")
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
# A care entry's "insurance": what the provider's own page says it accepts.
# Keep INSURANCE_MEDICAID in sync with MEDICAID_LABELS in index_template.html.
INSURANCE_REQUIRED = ("summary", "medicaid", "source", "source_label", "checked")
INSURANCE_LISTS = ("plans", "medicaid_plans", "not_accepted")
INSURANCE_KEYS = set(INSURANCE_REQUIRED) | set(INSURANCE_LISTS) | {"note"}
INSURANCE_MEDICAID = {"listed", "none-listed", "not-accepted", "unknown"}
# A care entry's "costs": what the provider itself publishes about prices
# (estimator, estimate phone line, self-pay discount, standard-charges file).
# Prices only go in "prices" when they were read off the provider's own tool.
COSTS_REQUIRED = ("summary", "source", "source_label", "checked")
COSTS_TEXT = ("estimator_label", "phone_label", "self_pay", "charges_label", "note")
COSTS_URLS = ("estimator", "charges_file", "note_source")
COSTS_KEYS = set(COSTS_REQUIRED) | set(COSTS_TEXT) | set(COSTS_URLS) | {"phone", "prices"}
COSTS_PRICE_KEYS = {"service", "price", "basis"}


def describe(v):
    return v.get("id") or v.get("name") or "<unknown venue>"


def check_season(v, errors):
    season = v.get("season")
    if season is None:
        return
    if isinstance(season, str):
        if season not in SEASON_VOCAB:
            errors.append("{}: season {!r} is not one of {}".format(
                describe(v), season, sorted(SEASON_VOCAB)))
        return
    if isinstance(season, dict):
        keys = set(season.keys())
        if keys != {"from", "to"}:
            errors.append("{}: season object must have exactly 'from' and 'to', got {}".format(
                describe(v), sorted(keys)))
            return
        for k in ("from", "to"):
            m = season.get(k)
            if not isinstance(m, int) or isinstance(m, bool) or not (1 <= m <= 12):
                errors.append("{}: season.{} must be a month 1-12, got {!r}".format(
                    describe(v), k, m))
        return
    errors.append("{}: season must be a string or a {{from,to}} object, got {!r}".format(
        describe(v), season))


def check_tags(v, errors):
    tags = v.get("tags")
    if tags is None:
        return
    if not isinstance(tags, list):
        errors.append("{}: tags must be a list, got {!r}".format(describe(v), tags))
        return
    for t in tags:
        if t not in TAG_VOCAB:
            errors.append("{}: tag {!r} is not in the fixed vocabulary {}".format(
                describe(v), t, sorted(TAG_VOCAB)))


def check_indoor(v, errors):
    indoor = v.get("indoor")
    if indoor is None:
        return
    if indoor not in (True, False, "partly"):
        errors.append("{}: indoor must be true, false, or 'partly', got {!r}".format(
            describe(v), indoor))


def check_sensory(v, errors):
    who = describe(v)
    s = v.get("sensory_support")
    has_tag = "sensory" in (v.get("tags") or [])
    if s is None:
        if has_tag:
            errors.append("{}: tag 'sensory' needs a 'sensory_support' note".format(who))
        return
    if not isinstance(s, dict):
        errors.append("{}: sensory_support must be an object, got {!r}".format(who, s))
        return
    check_unknown_keys(who + ": sensory_support", s, SENSORY_KEYS, errors)
    if not (isinstance(s.get("note"), str) and s["note"].strip()):
        errors.append("{}: sensory_support.note must be non-empty text".format(who))
    if not re.match(r"^https?://", str(s.get("url", ""))):
        errors.append("{}: sensory_support.url must be an http(s) link to the venue's own page, got {!r}".format(who, s.get("url")))
    if not re.match(r"^\d{4}-\d{2}-\d{2}$", str(s.get("checked", ""))):
        errors.append("{}: sensory_support.checked must be a YYYY-MM-DD date, got {!r}".format(who, s.get("checked")))
    if not has_tag:
        errors.append("{}: sensory_support is set but the 'sensory' tag is missing".format(who))


def check_sound(v, errors):
    sound = v.get("sound")
    if sound is None:
        return
    if isinstance(sound, bool) or sound not in (1, 2, 3, 4, 5):
        errors.append("{}: sound must be a whole number 1-5 (1 = no music, 5 = bar-loud), got {!r}".format(
            describe(v), sound))


def check_unknown_keys(where, obj, allowed, errors):
    extra = sorted(set(obj.keys()) - allowed)
    if extra:
        errors.append("{}: unknown key(s) {} (allowed: {})".format(where, extra, sorted(allowed)))


def check_kids_menu(v, errors):
    menu = v.get("kids_menu")
    who = describe(v)
    if menu is None:
        if v.get("category") == RESTAURANT_CATEGORY:
            errors.append("{}: restaurants need a 'kids_menu'".format(who))
        return
    if not isinstance(menu, dict):
        errors.append("{}: kids_menu must be an object, got {!r}".format(who, menu))
        return
    check_unknown_keys(who + ": kids_menu", menu, MENU_KEYS, errors)

    url = menu.get("url")
    if not (isinstance(url, str) and URL_RE.match(url)):
        errors.append("{}: kids_menu.url must be an http(s) link to the restaurant's own menu, got {!r}".format(who, url))
    checked = menu.get("checked")
    if not (isinstance(checked, str) and DATE_RE.match(checked)):
        errors.append("{}: kids_menu.checked must be a YYYY-MM-DD date, got {!r}".format(who, checked))
    summary = menu.get("summary")
    if summary is not None and not (isinstance(summary, str) and summary.strip()):
        errors.append("{}: kids_menu.summary, if present, must be non-empty text".format(who))

    sections = menu.get("sections")
    if not isinstance(sections, list) or not sections:
        errors.append("{}: kids_menu.sections must be a non-empty list".format(who))
        return
    for si, sec in enumerate(sections):
        where = "{}: kids_menu.sections[{}]".format(who, si)
        if not isinstance(sec, dict):
            errors.append("{} must be an object".format(where))
            continue
        check_unknown_keys(where, sec, MENU_SECTION_KEYS, errors)
        for key in ("title", "note"):
            if key in sec and not (isinstance(sec[key], str) and sec[key].strip()):
                errors.append("{}.{} must be non-empty text if present".format(where, key))
        items = sec.get("items")
        if not isinstance(items, list) or not items:
            errors.append("{}.items must be a non-empty list".format(where))
            continue
        for ii, item in enumerate(items):
            iwhere = "{}.items[{}]".format(where, ii)
            if not isinstance(item, dict):
                errors.append("{} must be an object".format(iwhere))
                continue
            check_unknown_keys(iwhere, item, MENU_ITEM_KEYS, errors)
            if not (isinstance(item.get("name"), str) and item["name"].strip()):
                errors.append("{} needs a 'name'".format(iwhere))
            for key in ("desc", "price"):
                if key in item and not (isinstance(item[key], str) and item[key].strip()):
                    errors.append("{}.{} must be non-empty text if present".format(iwhere, key))


def check_id_and_coords(v, center, seen_ids, errors):
    vid = v.get("id")
    if not vid:
        errors.append("{}: missing 'id'".format(describe(v)))
    else:
        if vid in seen_ids:
            errors.append("id '{}' is used more than once".format(vid))
        seen_ids.add(vid)
        if not SLUG_RE.match(vid):
            errors.append("id '{}' is not a clean slug (lowercase, hyphen-separated)".format(vid))
    lat, lng = v.get("lat"), v.get("lng")
    if isinstance(lat, (int, float)) and isinstance(lng, (int, float)):
        dist_km = upd.distance_m(center["lat"], center["lng"], lat, lng) / 1000.0
        if dist_km > MAX_DISTANCE_KM:
            errors.append("{}: {:.1f} km from center, over the {:.0f} km limit".format(
                describe(v), dist_km, MAX_DISTANCE_KM))


def check_costs(who, c, errors):
    """The "costs" object on a care entry: source link, date, optional prices."""
    if not isinstance(c, dict):
        errors.append("{}: costs must be an object (summary, source, ...), got {!r}".format(who, c))
        return
    for key in COSTS_REQUIRED + COSTS_TEXT:
        if (key in COSTS_REQUIRED or key in c) and not (isinstance(c.get(key), str) and c[key].strip()):
            errors.append("{}: costs.{} must be non-empty text".format(who, key))
    for key in sorted(set(c) - COSTS_KEYS):
        errors.append("{}: costs has unknown key {!r}".format(who, key))
    for key in ("source",) + COSTS_URLS:
        if (key == "source" or key in c) and not (isinstance(c.get(key), str) and URL_RE.match(c[key])):
            errors.append("{}: costs.{} must be an http(s) link, got {!r}".format(who, key, c.get(key)))
    if c.get("checked") and not (isinstance(c["checked"], str) and DATE_RE.match(c["checked"])):
        errors.append("{}: costs.checked must be a YYYY-MM-DD date, got {!r}".format(who, c["checked"]))
    if "phone" in c and not (isinstance(c["phone"], str) and PHONE_RE.match(c["phone"])):
        errors.append("{}: costs.phone {!r} should look like (630) 555-1234".format(who, c["phone"]))
    if "estimator_label" in c and "estimator" not in c:
        errors.append("{}: costs.estimator_label without costs.estimator".format(who))
    if "charges_label" in c and "charges_file" not in c:
        errors.append("{}: costs.charges_label without costs.charges_file".format(who))
    if "prices" in c:
        prices = c["prices"]
        if not (isinstance(prices, list) and prices):
            errors.append("{}: costs.prices must be a non-empty list if present".format(who))
            prices = []
        for i, pr in enumerate(prices):
            if not isinstance(pr, dict) or set(pr) - COSTS_PRICE_KEYS or not all(
                    isinstance(pr.get(k), str) and pr[k].strip() for k in COSTS_PRICE_KEYS):
                errors.append("{}: costs.prices[{}] needs service, price and basis text only".format(who, i))


def check_insurance(who, ins, errors):
    """The "insurance" object on a care entry: source link, date, Medicaid flag."""
    if not isinstance(ins, dict):
        errors.append("{}: insurance must be an object (summary, medicaid, source, ...), got {!r}".format(who, ins))
        return
    for key in INSURANCE_REQUIRED:
        if not (isinstance(ins.get(key), str) and ins[key].strip()):
            errors.append("{}: insurance.{} is required text".format(who, key))
    for key in sorted(set(ins) - INSURANCE_KEYS):
        errors.append("{}: insurance has unknown key {!r}".format(who, key))
    if ins.get("medicaid") and ins["medicaid"] not in INSURANCE_MEDICAID:
        errors.append("{}: insurance.medicaid {!r} is not one of {}".format(who, ins["medicaid"], sorted(INSURANCE_MEDICAID)))
    if isinstance(ins.get("source"), str) and not URL_RE.match(ins["source"]):
        errors.append("{}: insurance.source must be an http(s) link, got {!r}".format(who, ins["source"]))
    if isinstance(ins.get("checked"), str) and not DATE_RE.match(ins["checked"]):
        errors.append("{}: insurance.checked must be a YYYY-MM-DD date, got {!r}".format(who, ins["checked"]))
    for key in INSURANCE_LISTS:
        if key in ins and not (isinstance(ins[key], list) and ins[key]
                               and all(isinstance(x, str) and x.strip() for x in ins[key])):
            errors.append("{}: insurance.{} must be a non-empty list of names if present".format(who, key))
    if "note" in ins and not (isinstance(ins["note"], str) and ins["note"].strip()):
        errors.append("{}: insurance.note must be non-empty text if present".format(who))
    if ins.get("medicaid") == "listed" and not ins.get("medicaid_plans"):
        errors.append("{}: insurance.medicaid is 'listed' but medicaid_plans is empty".format(who))


def check_care(v, center, seen_ids, errors):
    who = describe(v)
    for field in CARE_REQUIRED_FIELDS:
        if v.get(field) in (None, ""):
            errors.append("{}: missing '{}'".format(who, field))
    check_unknown_keys(who, v, set(CARE_REQUIRED_FIELDS) | set(CARE_OPTIONAL_FIELDS) | {"id"}, errors)
    check_id_and_coords(v, center, seen_ids, errors)

    if v.get("category") and v["category"] not in CARE_CATEGORIES:
        errors.append("{}: category {!r} is not one of {}".format(who, v["category"], sorted(CARE_CATEGORIES)))
    phone = v.get("phone")
    if phone and not PHONE_RE.match(phone):
        errors.append("{}: phone {!r} should look like (630) 555-1234".format(who, phone))
    website = v.get("website")
    if website and not URL_RE.match(website):
        errors.append("{}: website must be an http(s) link, got {!r}".format(who, website))
    checked = v.get("checked")
    if checked and not (isinstance(checked, str) and DATE_RE.match(checked)):
        errors.append("{}: checked must be a YYYY-MM-DD date, got {!r}".format(who, checked))
    for key in ("hours", "age"):
        if key in v and not (isinstance(v[key], str) and v[key].strip()):
            errors.append("{}: {} must be non-empty text if present".format(who, key))
    if "insurance" in v:
        check_insurance(who, v["insurance"], errors)
    if "costs" in v:
        check_costs(who, v["costs"], errors)
    tags = v.get("tags")
    if tags is not None:
        if not isinstance(tags, list):
            errors.append("{}: tags must be a list, got {!r}".format(who, tags))
        else:
            for t in tags:
                if t not in CARE_TAG_VOCAB:
                    errors.append("{}: care tag {!r} is not in the fixed vocabulary {}".format(
                        who, t, sorted(CARE_TAG_VOCAB)))
    rating = v.get("rating")
    if rating is not None and not (isinstance(rating, (int, float)) and 0 <= rating <= 5):
        errors.append("{}: rating {!r} is outside 0-5".format(who, rating))
    count = v.get("rating_count")
    if count is not None and not (isinstance(count, int) and not isinstance(count, bool) and count >= 0):
        errors.append("{}: rating_count must be a whole number >= 0, got {!r}".format(who, count))


def main():
    with open(DATA_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)

    venues = data.get("venues", [])
    center = data.get("center", upd.CENTER)
    errors = []
    seen_ids = set()

    for v in venues:
        vid = v.get("id")

        for field in REQUIRED_FIELDS:
            if v.get(field) in (None, ""):
                errors.append("{}: missing '{}'".format(describe(v), field))

        if not vid:
            errors.append("<unknown venue>: missing 'id'")
        else:
            if vid in seen_ids:
                errors.append("id '{}' is used more than once".format(vid))
            seen_ids.add(vid)
            if not SLUG_RE.match(vid):
                errors.append("id '{}' is not a clean slug (lowercase, hyphen-separated)".format(vid))

        lat, lng = v.get("lat"), v.get("lng")
        if isinstance(lat, (int, float)) and isinstance(lng, (int, float)):
            dist_km = upd.distance_m(center["lat"], center["lng"], lat, lng) / 1000.0
            if dist_km > MAX_DISTANCE_KM:
                errors.append("{}: {:.1f} km from center, over the {:.0f} km limit".format(
                    describe(v), dist_km, MAX_DISTANCE_KM))

        rating = v.get("rating")
        if rating is not None and not (isinstance(rating, (int, float)) and 0 <= rating <= 5):
            errors.append("{}: rating {!r} is outside 0-5".format(describe(v), rating))

        check_season(v, errors)
        check_tags(v, errors)
        check_indoor(v, errors)
        check_sound(v, errors)
        check_sensory(v, errors)
        check_kids_menu(v, errors)

    care = data.get("care", [])
    for v in care:
        check_care(v, center, seen_ids, errors)

    if errors:
        print("venues.json failed validation ({} issue{}):".format(
            len(errors), "" if len(errors) == 1 else "s"), file=sys.stderr)
        for e in errors:
            print("  - " + e, file=sys.stderr)
        sys.exit(1)

    print("venues.json OK ({} venues, {} care entries checked)".format(len(venues), len(care)))


if __name__ == "__main__":
    main()

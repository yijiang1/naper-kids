#!/usr/bin/env python3
"""
Refreshes venues.json with current data from the Google Places API (New).

SETUP (one time):
  1. Get an API key:
     https://developers.google.com/maps/documentation/places/web-service/get-api-key
     Enable "Places API (New)" on that Google Cloud project.
  2. Set the key as an environment variable before running:
       export GOOGLE_PLACES_API_KEY="your-key-here"
  3. Run it:
       python3 update_venues.py

WHAT IT DOES:
  Runs one search per category (see CATEGORIES below) and uses the results
  to refresh the *factual* fields of the venues already in venues.json:
  rating, address, phone, website, and coordinates. It never removes a
  venue, never changes a venue's category, and never touches the
  hand-written "note", "hours", "cost", "age", "season", "tags", "indoor",
  or "kids_menu" fields.

  The separate "care" list (hospitals, urgent care, kids' dentists) is
  hand-researched, and Google's phone/address/website have disagreed with the
  providers' own sites, so none of that is ever overwritten. The one thing
  taken from Google for it is the review summary: each entry is looked up by
  name + address (one small search per entry, accepted only if the result is
  within CARE_MATCH_RADIUS_M and the names overlap) and gets "place_id",
  "rating" and "rating_count". Entries Google can't match keep what they had.
  Care entries never produce candidates.

  Results are matched to existing venues by Google place id (saved into
  each venue as "place_id" the first time it's seen), then by the venue's
  "id" slug (only within SLUG_MATCH_RADIUS_M, and never against a venue that
  already has a different place id), then by "same spot + similar name" as a
  last resort. Venues
  Google doesn't return on a given run are left exactly as they were.

  Places Google returns that aren't in venues.json yet go into a separate
  "candidates" list at the bottom of the file. The page ignores that list.
  To add one, move it up into "venues" and fill in note/hours/cost/age; to
  drop one, just delete it (it may reappear on a later run if Google still
  returns it, but it will never show on the page).

COST:
  Text Search on the new Places API is a paid call, but Google's free
  monthly credit comfortably covers running this occasionally (e.g. weekly
  or monthly) — still just one call per category (8/week) even now that
  CATEGORIES searches the whole Chicago area rather than one city; only
  the search radius and result count per call grew, not the call count.
  The care list adds one more small search per entry (10 at the time of
  writing).
  Check current pricing before heavy use:
  https://mapsplatform.google.com/pricing/
"""

import datetime
import json
import math
import os
import re
import sys
import urllib.request
import urllib.error
import urllib.parse

API_KEY = os.environ.get("GOOGLE_PLACES_API_KEY")
# Kept at Naperville rather than downtown Chicago: it's the personal origin
# point for distance sort/"near me" defaults, and sits close enough to the
# metro's geographic middle for the ~55 mi candidate cutoff below to reach
# the city lakefront on one side and the collar counties on the other.
CENTER = {"lat": 41.7508, "lng": -88.1535}  # Naperville, IL
RADIUS_METERS = 50000.0  # Google's max circle-bias radius; covers the six-county metro area
OUTPUT_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "venues.json")

# A Google result counts as "the same place" as an existing venue when it's
# within MATCH_RADIUS_M of it AND their names overlap at least this much
# (0–1, fraction of the shorter name's words that appear in the other).
# This is only the fallback; place_id and id-slug matches come first.
MATCH_RADIUS_M = 150.0
MATCH_NAME_SCORE = 0.75
# An exact id-slug match is trusted further out than the fuzzy one (a park or
# forest preserve's pin can sit well away from the hand-entered spot), but not
# across towns.
SLUG_MATCH_RADIUS_M = 2000.0

# Google results farther than this from CENTER are not kept as candidates
# (RADIUS_METERS is only a *bias*, so places hours away do show up).
MAX_CANDIDATE_DISTANCE_M = 88000.0  # ~55 miles - the Chicago-area six counties (Cook/DuPage/Kane/Lake/McHenry/Will)

# Edit this dict to add/remove categories or tweak what gets searched for.
# Broad "Chicago area" wording plus a higher maxResultCount (see FIELD_MASK
# call below) is what covers the wider region now — deliberately kept to
# one query per category so the weekly call count doesn't multiply.
CATEGORIES = {
    "Parks & Playgrounds": "parks and playgrounds for kids in the Chicago area",
    "Splash Pads & Pools": "splash pads and pools in the Chicago area",
    "Museums & Indoor Play": "children's museums and indoor play spaces in the Chicago area",
    "Libraries": "public libraries in the Chicago area",
    "Nature & Zoos": "nature centers and zoos in the Chicago area",
    "Bowling & Arcades": "kids bowling and family entertainment in the Chicago area",
    "Forest Preserves & Trails": "forest preserves in the Chicago area",
    # Google can't tell us what's on a kids menu, so anything this finds is just a
    # candidate until someone copies the real menu into "kids_menu" by hand.
    "Restaurants": "family restaurants with a kids menu in the Chicago area",
}

# The only fields this script is allowed to change on an existing venue.
REFRESHABLE = ("lat", "lng", "address", "rating", "phone", "website")

# ...and on a "care" entry (hospital, urgent care, dentist): just the review
# summary. Their phone/address/website are copied from the provider's own site.
CARE_REFRESHABLE = ("rating", "rating_count")
# A care entry's coordinates are a geocoded street address; a hospital campus is
# big, so the match radius is looser than MATCH_RADIUS_M, but the names must
# still overlap (CARE_MATCH_NAME_SCORE) so a neighbour can't be mistaken for it.
CARE_MATCH_RADIUS_M = 800.0
CARE_MATCH_NAME_SCORE = 0.5

# Preferred key order when writing a care entry back out (purely cosmetic).
CARE_KEY_ORDER = ("id", "place_id", "name", "category", "lat", "lng", "address",
                  "phone", "website", "rating", "rating_count", "hours", "age",
                  "insurance", "costs", "note", "tags", "checked")

# Preferred key order when writing a venue back out (purely cosmetic).
KEY_ORDER = ("id", "place_id", "name", "category", "lat", "lng", "address",
             "rating", "phone", "website", "hours", "note", "cost", "age",
             "season", "tags", "indoor", "kids_menu")

FIELD_MASK = ",".join([
    "places.id",
    "places.displayName",
    "places.formattedAddress",
    "places.location",
    "places.rating",
    "places.userRatingCount",
    "places.nationalPhoneNumber",
    "places.websiteUri",
])

STOPWORDS = {"the", "of", "and", "at", "in", "a", "an"}


def slugify(name):
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def search_category(query):
    url = "https://places.googleapis.com/v1/places:searchText"
    body = json.dumps({
        "textQuery": query,
        "locationBias": {
            "circle": {
                "center": {"latitude": CENTER["lat"], "longitude": CENTER["lng"]},
                "radius": RADIUS_METERS,
            }
        },
        "maxResultCount": 20,  # Google's per-call max; same price tier as 10, more of the wider area per run
    }).encode("utf-8")

    req = urllib.request.Request(url, data=body, method="POST")
    req.add_header("Content-Type", "application/json")
    req.add_header("X-Goog-Api-Key", API_KEY)
    req.add_header("X-Goog-FieldMask", FIELD_MASK)

    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8")).get("places", [])


def search_provider(query, lat, lng):
    """Look up one specific provider near (lat, lng); a handful of results is plenty."""
    url = "https://places.googleapis.com/v1/places:searchText"
    body = json.dumps({
        "textQuery": query,
        "locationBias": {
            "circle": {"center": {"latitude": lat, "longitude": lng}, "radius": 1000.0}
        },
        "maxResultCount": 5,
    }).encode("utf-8")
    req = urllib.request.Request(url, data=body, method="POST")
    req.add_header("Content-Type", "application/json")
    req.add_header("X-Goog-Api-Key", API_KEY)
    req.add_header("X-Goog-FieldMask", FIELD_MASK)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8")).get("places", [])


# --- Tidy up Google's raw formatting so the page stays consistent ---------

def clean_address(addr):
    addr = (addr or "").strip()
    return re.sub(r",\s*(USA|United States)$", "", addr)


def clean_phone(phone):
    """Normalise US numbers to '(630) 555-1234'; leave anything else alone."""
    if not phone:
        return phone
    digits = re.sub(r"\D", "", phone)
    if len(digits) == 11 and digits.startswith("1"):
        digits = digits[1:]
    if len(digits) == 10:
        return "({}) {}-{}".format(digits[:3], digits[3:6], digits[6:])
    return phone.strip()


def clean_website(url):
    """Drop utm_* tracking parameters Google tacks onto business websites."""
    if not url:
        return url
    parts = urllib.parse.urlsplit(url)
    if not parts.query:
        return url
    keep = [(k, v) for k, v in urllib.parse.parse_qsl(parts.query, keep_blank_values=True)
            if not k.lower().startswith("utm_")]
    return urllib.parse.urlunsplit(
        (parts.scheme, parts.netloc, parts.path, urllib.parse.urlencode(keep), parts.fragment))


def clean_coord(x):
    # 7 decimals is ~1 cm; avoids float noise like -88.15650169999999.
    return round(x, 7) if isinstance(x, float) else x


def to_venue(place, category):
    name = place.get("displayName", {}).get("text", "Unknown")
    loc = place.get("location", {})
    return {
        "id": slugify(name),
        "place_id": place.get("id"),
        "name": name,
        "category": category,
        "lat": clean_coord(loc.get("latitude")),
        "lng": clean_coord(loc.get("longitude")),
        "address": clean_address(place.get("formattedAddress", "")),
        "rating": place.get("rating"),
        "rating_count": place.get("userRatingCount"),
        "phone": clean_phone(place.get("nationalPhoneNumber")),
        "website": clean_website(place.get("websiteUri")),
        "hours": None,
        "note": "",
        "cost": "",
        "age": "",
    }


def load_existing():
    if not os.path.exists(OUTPUT_PATH):
        return {"venues": [], "candidates": []}
    with open(OUTPUT_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)
    data.setdefault("venues", [])
    data.setdefault("candidates", [])
    return data


def distance_m(lat1, lng1, lat2, lng2):
    """Great-circle distance in metres."""
    r = 6371000.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = p2 - p1
    dl = math.radians(lng2 - lng1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))


def name_tokens(name):
    return {t for t in re.findall(r"[a-z0-9]+", name.lower()) if t not in STOPWORDS}


def name_score(a, b):
    ta, tb = name_tokens(a), name_tokens(b)
    if not ta or not tb:
        return 0.0
    return len(ta & tb) / float(min(len(ta), len(tb)))


def find_match(fresh, venues, taken):
    """Return the existing venue that `fresh` (a Google result) refers to, or None."""
    pid = fresh.get("place_id")
    if pid:
        for v in venues:
            if v["id"] not in taken and v.get("place_id") == pid:
                return v
    if fresh.get("lat") is None or fresh.get("lng") is None:
        return None
    # Same slug only counts when it's plausibly the same spot: Google returns
    # same-named places all over the metro ("Central Park" is in a dozen towns).
    for v in venues:
        if v["id"] in taken or v["id"] != fresh["id"]:
            continue
        if pid and v.get("place_id") and v["place_id"] != pid:
            continue  # we already know this venue's Google listing, and it isn't this one
        if v.get("lat") is None or v.get("lng") is None:
            continue
        if distance_m(fresh["lat"], fresh["lng"], v["lat"], v["lng"]) <= SLUG_MATCH_RADIUS_M:
            return v
    best, best_score = None, 0.0
    for v in venues:
        if v["id"] in taken or v.get("lat") is None or v.get("lng") is None:
            continue
        if distance_m(fresh["lat"], fresh["lng"], v["lat"], v["lng"]) > MATCH_RADIUS_M:
            continue
        score = name_score(fresh["name"], v["name"])
        if score > best_score:
            best, best_score = v, score
    return best if best_score >= MATCH_NAME_SCORE else None


def is_too_far(v):
    if v.get("lat") is None or v.get("lng") is None:
        return False
    return distance_m(CENTER["lat"], CENTER["lng"], v["lat"], v["lng"]) > MAX_CANDIDATE_DISTANCE_M


def refresh_fields(target, fresh):
    """Copy the refreshable fields from `fresh` onto `target`. Returns the names of fields that changed."""
    changed = []
    for key in REFRESHABLE:
        new = fresh.get(key)
        if new is None:
            continue  # Google gave us nothing for this field; keep what we had
        if target.get(key) != new:
            target[key] = new
            changed.append(key)
    if fresh.get("place_id") and target.get("place_id") != fresh["place_id"]:
        target["place_id"] = fresh["place_id"]
        changed.append("place_id")
    return changed


def refresh_care(care):
    """Fill in place_id / rating / rating_count on each care entry from Google.

    Returns (updated entry names, entry names Google couldn't match). Never
    touches any other field, and a failed lookup leaves the entry as it was.
    """
    updated, unmatched = [], []
    taken = set()
    for entry in care:
        query = "{} {}".format(entry["name"], entry["address"])
        try:
            places = search_provider(query, entry["lat"], entry["lng"])
        except Exception as e:
            print("  care lookup failed for {}: {}".format(entry["name"], e), file=sys.stderr)
            unmatched.append(entry["name"])
            continue
        best, best_key = None, None
        for place in places:
            fresh = to_venue(place, entry.get("category", ""))
            if fresh["lat"] is None or fresh["lng"] is None or fresh["place_id"] in taken:
                continue
            same_id = bool(entry.get("place_id")) and entry["place_id"] == fresh["place_id"]
            dist = distance_m(entry["lat"], entry["lng"], fresh["lat"], fresh["lng"])
            score = name_score(fresh["name"], entry["name"])
            if not same_id and (dist > CARE_MATCH_RADIUS_M or score < CARE_MATCH_NAME_SCORE):
                continue
            key = (same_id, score, -dist)
            if best_key is None or key > best_key:
                best, best_key = fresh, key
        if best is None:
            unmatched.append(entry["name"])
            continue
        taken.add(best["place_id"])
        changed = []
        for field in CARE_REFRESHABLE:
            new = best.get(field)
            if new is not None and entry.get(field) != new:
                entry[field] = new
                changed.append(field)
        if entry.get("place_id") != best["place_id"]:
            entry["place_id"] = best["place_id"]
            changed.append("place_id")
        if changed:
            updated.append(entry["name"])
            print("  updated {}: {}".format(entry["name"], ", ".join(changed)))
    return updated, unmatched


def ordered(venue, key_order=KEY_ORDER):
    out = {}
    for key in key_order:
        if key in venue:
            out[key] = venue[key]
    for key in venue:
        if key not in out:
            out[key] = venue[key]
    return out


def main():
    if not API_KEY:
        print("Set GOOGLE_PLACES_API_KEY first — see the top of this file.", file=sys.stderr)
        sys.exit(1)

    data = load_existing()
    venues = data["venues"]

    # 1. Collect everything Google returns, de-duplicated by place id.
    fresh_results = []
    seen_pids = set()
    searches_ok = 0
    for category, query in CATEGORIES.items():
        print("Searching: {} ...".format(category))
        try:
            places = search_category(query)
        except urllib.error.HTTPError as e:
            print("  failed ({}): {}".format(e.code, e.read().decode("utf-8", "ignore")), file=sys.stderr)
            continue
        except Exception as e:
            print("  failed: {}".format(e), file=sys.stderr)
            continue
        searches_ok += 1
        for place in places:
            pid = place.get("id")
            if pid and pid in seen_pids:
                continue
            if pid:
                seen_pids.add(pid)
            fresh_results.append(to_venue(place, category))

    if searches_ok == 0:
        # Nothing was fetched (bad or expired key, quota, network). Leave
        # venues.json alone, including its date, so the page doesn't claim a
        # refresh that didn't happen, and fail so the workflow run shows red.
        print("Every Google search failed; venues.json was not changed.", file=sys.stderr)
        sys.exit(1)

    # 2. Match results to the venues we already have; refresh their factual fields.
    taken = set()
    refreshed = 0
    candidates = {}
    too_far = 0
    duplicates = 0
    for c in data["candidates"]:
        if is_too_far(c):
            too_far += 1
            continue
        candidates[c.get("place_id") or c["id"]] = c
    new_candidates = 0

    for fresh in fresh_results:
        match = find_match(fresh, venues, taken)
        if match is not None:
            taken.add(match["id"])
            changed = refresh_fields(match, fresh)
            if changed:
                refreshed += 1
                print("  updated {}: {}".format(match["name"], ", ".join(changed)))
            continue
        if find_match(fresh, venues, set()) is not None:
            duplicates += 1  # a second Google listing for a venue we already matched
            continue
        if is_too_far(fresh):
            too_far += 1
            continue
        key = fresh.get("place_id") or fresh["id"]
        if key in candidates:
            refresh_fields(candidates[key], fresh)  # keep any notes you've started writing on it
        else:
            candidates[key] = fresh
            new_candidates += 1

    not_seen = [v["name"] for v in venues if v["id"] not in taken]

    # 2b. Review summary for the hand-curated care list (never adds candidates).
    care_updated, care_unmatched = [], []
    if data.get("care"):
        print("Looking up reviews for {} care providers ...".format(len(data["care"])))
        care_updated, care_unmatched = refresh_care(data["care"])

    # 3. Write it back. Venues keep their order; nothing is ever dropped.
    out = {
        "generated_at": datetime.date.today().isoformat(),
        "center": data.get("center", CENTER),
        "venues": [ordered(v) for v in venues],
    }
    if data.get("care"):
        out["care"] = [ordered(c, CARE_KEY_ORDER) for c in data["care"]]
    elif "care" in data:
        out["care"] = data["care"]
    out["candidates"] = [ordered(c) for c in candidates.values()]
    with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
        json.dump(out, f, indent=2, ensure_ascii=False)
        f.write("\n")

    print()
    print("Kept all {} venues; {} had fields refreshed.".format(len(venues), refreshed))
    if not_seen:
        print("Not returned by Google this run (left unchanged): " + "; ".join(not_seen))
    if data.get("care"):
        print("Care list: {} of {} entries had reviews refreshed{}.".format(
            len(care_updated), len(data["care"]),
            "; no Google match for " + "; ".join(care_unmatched) if care_unmatched else ""))
    print("{} candidate(s) waiting in the 'candidates' list ({} new this run; "
          "ignored {} duplicate listing(s) and {} too far away).".format(
              len(candidates), new_candidates, duplicates, too_far))
    print("Wrote " + OUTPUT_PATH)


if __name__ == "__main__":
    main()

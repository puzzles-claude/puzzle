#!/usr/bin/env python3
"""Re-run the Steam measurements in research/product/market-and-genres.md (section 5).

What it measures (public Steam store search endpoint, no login, no API key):
  1. tag counts  - total games carrying a tag (default relevance sort; includes
                   upcoming / "coming soon" titles).
  2. per-year    - released games per calendar year for a tag, found by binary
                   search over the search results sorted by release date (newest
                   first). The endpoint pages in blocks of 25, so every year
                   boundary is accurate to +/-25 and each yearly count to +/-50.

Caveats (see the report): logged-out search hides adult-only titles and delisted
games; tags are user-applied and change over time; numbers drift daily.

Usage:
  python3 -I market-and-genres.steam-measure.py tags
  python3 -I market-and-genres.steam-measure.py years 1664 2016 2026   # 1664 = Puzzle
  python3 -I market-and-genres.steam-measure.py years all 2016 2026    # all games
  python3 -I market-and-genres.steam-measure.py reviews 1569580 2754380  # review totals
Be polite: it sleeps between requests; a full years run takes ~4-5 minutes.

Reviews (added in verification, 2026-12-10): store.steampowered.com/appreviews/<appid>?json=1
is deprecated by Valve and redirected (HTTP 302) to the store home page for us. The documented
replacement, api.steampowered.com/IUserReviewsService/GetAppReviews/v1/, needs no key; this
mode prints English and all-language totals for reviews by Steam purchasers (Valve's default
purchase_type), which match the search-result tooltip to within ~0.3% for English.
"""
import json
import re
import subprocess
import sys
import time

SEARCH = ("https://store.steampowered.com/search/results/?query&count=1&category1=998"
          "&infinite=1&cc=us&l=english")
TAGS = {  # tag ids from https://store.steampowered.com/tagdata/populartags/english
    "ALL GAMES": "", "Puzzle": "1664", "Puzzle Platformer": "5537", "Logic": "6129",
    "Match 3": "1665", "Hidden Object": "1738", "Word Game": "24003", "Trivia": "10437",
    "Sokoban": "1730", "Point & Click": "1698", "Escape Room": "769306",
    "Programming": "5432", "Mahjong": "33572", "Solitaire": "13070", "Detective": "5613",
    "Puzzle+Relaxing": "1664,1654", "Puzzle+Casual": "1664,597",
    "Puzzle+Indie": "1664,492", "Puzzle+Minimalist": "1664,4094",
}


def fetch(url):
    for _ in range(3):
        r = subprocess.run(["curl", "-s", "--max-time", "40", url],
                           capture_output=True, text=True)
        try:
            return json.loads(r.stdout)
        except ValueError:
            time.sleep(3)
    raise RuntimeError("no JSON from " + url)


def tag_total(tags, sort=""):
    url = SEARCH + "&start=0" + (f"&tags={tags}" if tags else "") + sort
    return fetch(url)["total_count"]


_cache = {}


def year_at(tags, i):
    """Release year of the item at offset i (newest first); 9999 if undated/empty."""
    key = (tags, i)
    if key not in _cache:
        url = (SEARCH + "&sort_by=Released_DESC" + f"&start={i}"
               + (f"&tags={tags}" if tags else ""))
        html = fetch(url)["results_html"]
        m = re.search(r"search_released[^>]*>\s*([^<]*)<", html)
        y = re.search(r"(19|20)\d\d", m.group(1) if m else "")
        _cache[key] = int(y.group(0)) if y else 9999
        time.sleep(0.6)
    return _cache[key]


def first_index_before(tags, year, total):
    lo, hi = 0, total  # smallest offset whose release year < year
    while lo < hi:
        mid = (lo + hi) // 2
        if year_at(tags, mid) < year:
            hi = mid
        else:
            lo = mid + 1
    return lo


REVIEWS = "https://api.steampowered.com/IUserReviewsService/GetAppReviews/v1/?num_per_page=1"


def review_totals(appid, lang):
    """(total_positive, total_reviews) for one app; lang 'english' or 'all'."""
    url = REVIEWS + f"&appid={int(appid)}&languages%5B0%5D={lang}"  # %5B0%5D = [0]
    q = fetch(url)["response"]["query_summary"]
    time.sleep(1.0)
    return q.get("total_positive"), q.get("total_reviews")


def releases_per_year(tags, y0, y1):
    total = tag_total(tags, "&sort_by=Released_DESC")  # released titles only
    bounds = {y: first_index_before(tags, y, total) for y in range(y0, y1 + 2)}
    return total, {y: bounds[y] - bounds[y + 1] for y in range(y0, y1 + 1)}


if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "tags"
    if mode == "tags":
        for name, t in TAGS.items():
            print(f"{name}\t{tag_total(t)}", flush=True)
            time.sleep(1.2)
    elif mode == "years":
        tag = "" if sys.argv[2] == "all" else sys.argv[2]
        total, per_year = releases_per_year(tag, int(sys.argv[3]), int(sys.argv[4]))
        print(json.dumps({"tag": sys.argv[2], "released_total": total,
                          "per_year": per_year}, indent=1))
    elif mode == "reviews":
        for appid in sys.argv[2:]:
            row = {"appid": int(appid)}
            for lang in ("english", "all"):
                pos, tot = review_totals(appid, lang)
                row[lang] = {"total": tot,
                             "pct_positive": round(100 * pos / tot, 1) if tot else None}
            print(json.dumps(row), flush=True)
    else:
        sys.exit(__doc__)

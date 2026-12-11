"""Refresh assets/data/leetcode.json from the public LeetCode profile.

The LeetCode section fetches live stats in the browser, but the live API is a
third-party proxy that can be slow or down. This snapshot is the fallback, so
the section always renders real numbers. Run it whenever you want the fallback
to catch up:

    python tools/update_leetcode.py
"""
import io
import json
import pathlib
import re
import urllib.request
from datetime import datetime, timezone

USER = "Aaditya_Cheeks"
API = f"https://leetcode-api-pied.vercel.app/user/{USER}"
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "data" / "leetcode.json"
THUMBS = ROOT / "assets" / "images" / "leetcode"


def get(path=""):
    req = urllib.request.Request(API + path, headers={"Accept": "application/json", "User-Agent": "portfolio-snapshot"})
    with urllib.request.urlopen(req, timeout=30) as res:
        return json.load(res)


def thumb(badge):
    """LeetCode serves badge art as 1-2 MB, 1080px PNGs. Save a 160px WebP copy
    so ten badges cost ~100 KB instead of ~12 MB. Needs Pillow; skipped without it."""
    try:
        from PIL import Image
    except ImportError:
        return None
    icon = badge["icon"] if badge["icon"].startswith("http") else "https://leetcode.com" + badge["icon"]
    name = re.sub(r"[^a-z0-9]+", "-", (badge.get("medal", {}).get("slug") or badge["id"]).lower()).strip("-")
    dest = THUMBS / f"{name}.webp"
    if not dest.exists():
        req = urllib.request.Request(icon, headers={"User-Agent": "portfolio-snapshot"})
        with urllib.request.urlopen(req, timeout=60) as res:
            img = Image.open(io.BytesIO(res.read())).convert("RGBA")
        img.thumbnail((160, 160))
        THUMBS.mkdir(parents=True, exist_ok=True)
        img.save(dest, "WEBP", quality=88)
    return dest.relative_to(ROOT).as_posix()


def main():
    profile, contests, badges, calendar = get(), get("/contests"), get("/badges"), get("/calendar")
    for b in badges["badges"]:
        b["thumb"] = thumb(b)
    snapshot = {
        "fetchedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "profile": {k: profile[k] for k in ("username", "profile", "submitStats", "contestBadge")},
        "contests": {
            "userContestRanking": contests["userContestRanking"],
            # Only contests actually attended are plotted.
            "history": [c for c in contests["userContestRankingHistory"] if c.get("attended")],
        },
        "badges": badges["badges"],
        "calendar": {
            "streak": calendar["streak"],
            "totalActiveDays": calendar["totalActiveDays"],
            "submissionCalendar": calendar["submissionCalendar"],
        },
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(snapshot, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")
    print(f"wrote {OUT} ({OUT.stat().st_size} bytes)")


if __name__ == "__main__":
    main()

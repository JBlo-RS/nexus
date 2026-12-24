#!/usr/bin/env python3
"""Build the aggregated PS5 catalog from Overdrive, Blackbox and ProsperoStore.

Outputs (public/data):
  games.json     - normalised, merged game entries (Overdrive + Blackbox)
  homebrew.json  - ProsperoStore apps + coming soon entries
  meta.json      - counts, timestamps and source attribution

No third-party dependencies: standard library only.
"""

from __future__ import annotations

import json
import re
import sys
import time
import urllib.request
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "data"
CACHE = ROOT / ".cache"

UA = {"User-Agent": "nexus-catalog-builder/1.0"}

SOURCES = {
    "overdrive": {
        "name": "Overdrive",
        "homepage": "https://overdriveps5.dev/",
        "repo": "https://github.com/MyLuxy/overdrive",
        "license": "Source-available (ps5-react: GPL-3.0-or-later)",
        "credit": "Metadata and provider index by MyLuxy",
    },
    "blackbox": {
        "name": "BlackBox",
        "homepage": "https://d3athly.github.io/",
        "repo": "https://github.com/D3ATHLY/blackbox",
        "license": "GPL-3.0-or-later",
        "credit": "Direct-link catalog by D3ATHLY",
    },
    "prospero": {
        "name": "ProsperoStore",
        "homepage": "https://prosperostore.net/",
        "repo": "https://github.com/darkxex/ps5-homebrew-catalog",
        "license": "GPL-3.0",
        "credit": "PS5 Homebrew Catalog maintained by darkxex",
    },
}


def fetch(url: str, cache_name: str, *fallbacks: str, max_age_hours: float = 6) -> bytes:
    """Download a feed, with a small on-disk cache and optional fallback URLs."""
    CACHE.mkdir(parents=True, exist_ok=True)
    cache_file = CACHE / cache_name
    if cache_file.exists():
        age = time.time() - cache_file.stat().st_mtime
        if age < max_age_hours * 3600:
            return cache_file.read_bytes()

    errors = []
    for u in (url, *fallbacks):
        try:
            req = urllib.request.Request(u, headers=UA)
            with urllib.request.urlopen(req, timeout=90) as r:
                data = r.read()
            cache_file.write_bytes(data)
            return data
        except Exception as exc:  # noqa: BLE001 - report all failures at the end
            errors.append(f"{u}: {exc}")
    if cache_file.exists():
        print(f"WARN: using stale cache for {cache_name}", file=sys.stderr)
        return cache_file.read_bytes()
    raise RuntimeError("Could not fetch feed:\n  " + "\n  ".join(errors))


# --------------------------------------------------------------------------- #
# Overdrive: app/data/catalog.js is a JS module with `var games = [ ... ];`
# One game per line. A handful of lines use JS \xHH escapes, invalid in JSON.
# --------------------------------------------------------------------------- #
def parse_overdrive(raw: bytes) -> list[dict]:
    text = raw.decode("utf-8", errors="replace")
    games: list[dict] = []
    bad = 0
    for line in text.splitlines():
        s = line.strip()
        if not s.startswith('{ "id":'):
            continue
        s = s.rstrip(",")
        s = re.sub(r"\\x([0-9a-fA-F]{2})", r"\\u00\1", s)
        s = s.replace("gtaViLogo", '"gtaViLogo"')
        try:
            games.append(json.loads(s))
        except json.JSONDecodeError:
            bad += 1
    if bad:
        print(f"WARN: {bad} Overdrive entries could not be parsed", file=sys.stderr)
    return games


def platform_from_id(tid: str) -> str | None:
    if tid.startswith("PPSA"):
        return "ps5"
    if tid.startswith("CUSA") or tid.startswith("PCAS"):
        return "ps4"
    return None


def clean_url(value) -> str | None:
    if isinstance(value, str) and value.startswith(("http://", "https://")):
        return value
    return None


def build_overdrive(raw_games: list[dict]) -> dict[str, dict]:
    out: dict[str, dict] = {}
    for g in raw_games:
        tid = (g.get("id") or "").strip()
        if not tid:
            continue
        art = g.get("art") or {}
        providers = [p for p in (g.get("providers") or []) if isinstance(p, str)]
        entry = {
            "id": tid,
            "title": (g.get("title") or tid).strip(),
            "platform": g.get("platform") or platform_from_id(tid),
            "developer": g.get("developer") or None,
            "publisher": g.get("publisher") or None,
            "releaseDate": g.get("releaseDate") or None,
            "year": g.get("year"),
            "genres": [x for x in (g.get("genres") or []) if isinstance(x, str)],
            "features": [x for x in (g.get("features") or []) if isinstance(x, str)],
            "metacritic": g.get("metacritic"),
            "sizeGb": g.get("sizeGb"),
            "vr": bool(g.get("vr")),
            "region": g.get("region") or None,
            "cover": clean_url(art.get("cover")),
            "hero": clean_url(art.get("hero")),
            "tint": art.get("tint") if isinstance(art.get("tint"), str) else None,
            "description": None,
            "tagline": None,
            "recommendations": g.get("recommendations") or 0,
            "added": g.get("added") or None,
            "updated": g.get("updated") or None,
            "sources": {
                "overdrive": {
                    "providers": providers,
                    "direct": bool(g.get("direct")),
                    "added": g.get("added") or None,
                    "updated": g.get("updated") or None,
                    "sizeGb": g.get("sizeGb"),
                    "region": g.get("region") or None,
                    "url": SOURCES["overdrive"]["homepage"],
                }
            },
        }
        if g.get("contentKind"):
            entry["contentKind"] = g["contentKind"]
        out[tid] = entry
    return out


# --------------------------------------------------------------------------- #
# Blackbox: catalog/catalog.json (releases with direct URLs) + games.json
# --------------------------------------------------------------------------- #
def build_blackbox(releases_raw: list[dict], games_raw: list[dict]) -> dict[str, dict]:
    meta_by_id = {g.get("id"): g for g in games_raw if g.get("id")}
    merged: dict[str, dict] = {}

    for r in releases_raw:
        tid = (r.get("titleId") or "").strip()
        if not tid:
            continue
        m = meta_by_id.get(r.get("gameId") or "", {})
        cur = merged.setdefault(tid, {
            "id": tid,
            "title": (r.get("title") or m.get("title") or tid).strip(),
            "platform": r.get("platform") or platform_from_id(tid),
            "developer": None,
            "publisher": m.get("publisher") or r.get("publisher") or None,
            "releaseDate": m.get("releaseDate") or r.get("releaseDate") or None,
            "year": None,
            "genres": [r["genre"]] if r.get("genre") else [],
            "features": [],
            "metacritic": None,
            "sizeGb": None,
            "vr": False,
            "region": r.get("region") or None,
            "cover": clean_url(m.get("cover")) or clean_url(r.get("cover")),
            "hero": clean_url(m.get("hero")) or clean_url(r.get("hero")),
            "coverFallback": clean_url(m.get("coverFallback")) or clean_url(r.get("coverFallback")),
            "heroFallback": clean_url(m.get("heroFallback")) or clean_url(r.get("heroFallback")),
            "tint": None,
            "description": m.get("description") or r.get("description") or None,
            "tagline": m.get("tagline") or r.get("tagline") or None,
            "recommendations": 0,
            "added": r.get("addedAt") or m.get("addedAt") or None,
            "updated": r.get("sourceCheckedAt") or None,
            "sources": {"blackbox": {"releases": []}},
        })
        if not cur["genres"] and r.get("genre"):
            cur["genres"] = [r["genre"]]
        release = {
            "format": r.get("format"),
            "provider": r.get("provider"),
            "sourceId": r.get("sourceId"),
            "url": r.get("url"),
            "browserUrl": r.get("browserUrl"),
            "sizeBytes": r.get("sizeBytes"),
            "version": r.get("version"),
            "filename": r.get("filename"),
            "sha256": r.get("sha256") or None,
            "region": r.get("region"),
            "platform": r.get("platform"),
            "consoleVerified": r.get("consoleVerified"),
        }
        cur["sources"]["blackbox"]["releases"].append(release)

    # de-duplicate releases on (format, provider, url)
    for g in merged.values():
        seen = set()
        uniq = []
        for rel in g["sources"]["blackbox"]["releases"]:
            key = (rel.get("format"), rel.get("provider"), rel.get("url"))
            if key in seen:
                continue
            seen.add(key)
            uniq.append(rel)
        g["sources"]["blackbox"]["releases"] = uniq
        if g["year"] is None and g.get("releaseDate"):
            m = re.match(r"(\d{4})", g["releaseDate"])
            if m:
                g["year"] = int(m.group(1))
    return merged


def merge_catalogs(overdrive: dict[str, dict], blackbox: dict[str, dict]) -> list[dict]:
    games = dict(overdrive)
    for tid, bb in blackbox.items():
        cur = games.get(tid)
        if cur is None:
            games[tid] = bb
            continue
        # Fill gaps in the Overdrive entry with Blackbox metadata.
        cur["sources"]["blackbox"] = bb["sources"]["blackbox"]
        for k in ("description", "tagline", "coverFallback", "heroFallback", "publisher", "releaseDate"):
            if not cur.get(k) and bb.get(k):
                cur[k] = bb[k]
        if not cur.get("cover") and bb.get("cover"):
            cur["cover"] = bb["cover"]
        if not cur.get("hero") and bb.get("hero"):
            cur["hero"] = bb["hero"]
        if not cur.get("genres") and bb.get("genres"):
            cur["genres"] = bb["genres"]
        if cur.get("year") is None and bb.get("year"):
            cur["year"] = bb["year"]
        cur["recommendations"] = max(cur.get("recommendations") or 0, bb.get("recommendations") or 0)

    out = []
    for g in games.values():
        if not g.get("platform"):
            g["platform"] = platform_from_id(g["id"])
        # Drop empty optional fields to keep the payload small.
        for k in ("developer", "publisher", "releaseDate", "region", "description", "tagline", "tint", "coverFallback", "heroFallback"):
            if g.get(k) in (None, ""):
                g.pop(k, None)
        out.append(g)
    out.sort(key=lambda g: g["title"].lower())
    return out


def build_homebrew(raw: dict) -> dict:
    def app(a: dict) -> dict:
        return {
            "id": a.get("titleid"),
            "name": a.get("name"),
            "kind": a.get("kind"),
            "category": a.get("category"),
            "description": a.get("description"),
            "license": a.get("license"),
            "author": a.get("author"),
            "version": a.get("version"),
            "sourceRepo": a.get("source_repo"),
            "artifactUrl": a.get("artifact_url"),
            "sha256": a.get("sha256"),
            "icon": a.get("icon") or clean_url(a.get("icon_url")),
            "format": a.get("format"),
            "internalOnly": bool(a.get("internalOnly")),
            "updated": a.get("updated"),
            "page": a.get("page"),
        }

    apps = [app(a) for a in raw.get("apps", []) if not a.get("internalOnly")]
    apps.sort(key=lambda a: (a.get("name") or "").lower())
    coming = [app(a) for a in raw.get("coming_soon", [])]
    return {"apps": apps, "comingSoon": coming}


def main() -> int:
    print("Fetching Overdrive catalog…")
    od_games = parse_overdrive(fetch(
        "https://cdn.jsdelivr.net/gh/MyLuxy/overdrive@main/app/data/catalog.js",
        "overdrive-catalog.js",
        "https://raw.githubusercontent.com/MyLuxy/overdrive/main/app/data/catalog.js",
    ))
    print(f"  Overdrive: {len(od_games)} entries")

    print("Fetching Blackbox catalog…")
    bb_releases = json.loads(fetch(
        "https://cdn.jsdelivr.net/gh/D3ATHLY/blackbox@main/catalog/catalog.json",
        "blackbox-catalog.json",
        "https://raw.githubusercontent.com/D3ATHLY/blackbox/main/catalog/catalog.json",
    ))
    bb_games = json.loads(fetch(
        "https://cdn.jsdelivr.net/gh/D3ATHLY/blackbox@main/catalog/games.json",
        "blackbox-games.json",
        "https://raw.githubusercontent.com/D3ATHLY/blackbox/main/catalog/games.json",
    ))
    print(f"  Blackbox: {len(bb_releases)} releases, {len(bb_games)} game records")

    print("Fetching ProsperoStore catalog…")
    pr = json.loads(fetch(
        "https://prosperostore.net/catalog/v1.json",
        "prospero-v1.json",
    ))
    print(f"  ProsperoStore: {len(pr.get('apps', []))} apps, {len(pr.get('coming_soon', []))} coming soon")

    od = build_overdrive(od_games)
    bb = build_blackbox(bb_releases, bb_games)
    games = merge_catalogs(od, bb)
    homebrew = build_homebrew(pr)

    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "games.json").write_text(json.dumps(games, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    (OUT / "homebrew.json").write_text(json.dumps(homebrew, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    both = sum(1 for g in games if "overdrive" in g["sources"] and "blackbox" in g["sources"])
    meta = {
        "generatedAt": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        "counts": {
            "games": len(games),
            "ps5": sum(1 for g in games if g.get("platform") == "ps5"),
            "ps4": sum(1 for g in games if g.get("platform") == "ps4"),
            "overdrive": sum(1 for g in games if "overdrive" in g["sources"]),
            "blackbox": sum(1 for g in games if "blackbox" in g["sources"]),
            "both": both,
            "withDirect": sum(1 for g in games if "blackbox" in g["sources"]),
            "homebrew": len(homebrew["apps"]),
            "comingSoon": len(homebrew["comingSoon"]),
        },
        "sources": SOURCES,
    }
    (OUT / "meta.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")

    print(f"Wrote {len(games)} games ({both} on both sources) and {len(homebrew['apps'])} homebrew apps to {OUT}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

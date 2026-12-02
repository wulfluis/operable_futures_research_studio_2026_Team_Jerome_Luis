"""The building the resident drew, on the engineer's wall (spec/features/building_builder.md, D151).

The drawing comes from the sender's phone, so it is untrusted input (AGENTS.md rule 8): only known fields, numbers and
short keys get through, and it never moves a level. Without the sender's "share the place" tick, the place and the
outlines of the neighbours are left out (rule 9)."""

from __future__ import annotations

import math
import re

from app import builder

FILES = ("builder_art.js", "builder_case.js", "builder.js")
KEY = re.compile(r"^[a-z]{2,12}$")
ONE = ("from", "ground", "soil", "use", "blocks", "age", "base", "upper", "roof", "frame", "room", "nexts", "added_said",
       "outline_from")
MANY = ("has", "past", "state", "near")
LEVELS = ("tall", "added")
USE_WORDS = {"house": "House", "flats": "Flats", "mixed": "Shops and homes", "market": "Market", "mall": "Mall",
             "office": "Offices", "school": "School", "clinic": "Hospital, clinic", "prayer": "Place of prayer",
             "hall": "Big hall", "factory": "Factory", "parking": "Parking", "hotel": "Hotel", "storage": "Storage",
             "building": "Not finished", "empty": "Empty"}


def stamp() -> tuple:
    return tuple((builder.HERE / f).stat().st_mtime for f in FILES)


def source() -> str:
    return "\n".join((builder.HERE / f).read_text(encoding="utf-8") for f in FILES)


def _num(v, lo: float, hi: float) -> float | None:
    return float(v) if isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v) and lo <= v <= hi else None


def _int(v, lo: int, hi: int) -> int | None:
    n = _num(v, lo, hi)
    return int(n) if n is not None and n == int(n) else None


def _key(v) -> str | None:
    return v if isinstance(v, str) and KEY.match(v) else None


def _points(v, least: int = 0, most: int = 120) -> list | None:
    """[[x, y], ...] in metres, or None."""
    if not isinstance(v, list) or not least <= len(v) <= most:
        return None
    out = []
    for p in v:
        xy = [_num(c, -2000, 2000) for c in p] if isinstance(p, list) and len(p) == 2 else [None]
        if None in xy:
            return None
        out.append(xy)
    return out


def _spot(v, flags: tuple = ()) -> dict | None:
    if not isinstance(v, dict):
        return None
    x, y = _num(v.get("x"), -2000, 2000), _num(v.get("y"), -2000, 2000)
    if x is None or y is None:
        return None
    out = {"x": x, "y": y}
    if flags:
        out["kind"] = v.get("kind") if v.get("kind") in ("inside", "corner", "outer wall") else "inside"
        out.update({f: v.get(f) is True for f in flags})
    return out


def for_engineers(b: dict | None, share_location: bool) -> dict | None:
    """The drawing as the wall may show it; None when there is nothing usable."""
    if not isinstance(b, dict):
        return None
    outline = _points(b.get("outline"), 3)
    if outline is None:
        return None
    sides = len(outline)
    out: dict = {"outline": outline, "hole": _points(b.get("hole"), 3)}
    for k in ONE:
        out[k] = _key(b.get(k))
    for k in MANY:
        out[k] = [x for x in map(_key, b[k][:20]) if x] if isinstance(b.get(k), list) else None
    out["floors"], out["under"] = _int(b.get("floors"), 1, 30), _int(b.get("under"), 0, 6) or 0
    top, low = (out["floors"] or 1) - 1, -out["under"]
    out["level"] = _int(b.get("level"), low, top)
    for k in LEVELS:
        v = b.get(k)
        out[k] = [n for n in (_int(x, low, top) for x in v[:40]) if n is not None] if isinstance(v, list) else None
    out["touch"] = ([n for n in (_int(x, 0, sides - 1) for x in b["touch"][:40]) if n is not None]
                    if isinstance(b.get("touch"), list) else None)
    out["street"] = _int(b.get("street"), 0, sides - 1)
    at = b.get("near_at") if isinstance(b.get("near_at"), dict) else {}
    out["near_at"] = {k: _int(v, 0, sides - 1) for k, v in list(at.items())[:20] if _key(k)}
    use = b.get("floor_use") if isinstance(b.get("floor_use"), dict) else {}
    out["floor_use"] = {str(k): v for k, v in list(use.items())[:40]
                        if re.fullmatch(r"-?\d{1,2}", str(k)) and low <= int(k) <= top and _key(v)}
    out["stairs"], out["spot"] = _spot(b.get("stairs")), _spot(b.get("spot"), ("street", "touch"))
    out["posts"] = ([p for p in (_spot(x) for x in b["posts"][:80]) if p] if isinstance(b.get("posts"), list) else None)
    out["floors_map"], out["year_map"] = _int(b.get("floors_map"), 1, 200), _int(b.get("year_map"), 1000, 2100)
    out["lat"] = out["lon"] = None
    out["around"] = []
    if share_location:
        lat, lon = _num(b.get("lat"), -90, 90), _num(b.get("lon"), -180, 180)
        if lat is not None and lon is not None:
            out["lat"], out["lon"] = lat, lon
        if isinstance(b.get("around"), list):
            out["around"] = [p for p in (_points(o, 3) for o in b["around"][:60]) if p]
    else:
        out["from"] = None
    return out


def line(b: dict | None) -> str:
    """The building in one line, for the wall's rows and cards: 'Mall · 6 floors + 2 underground · crack on -1'."""
    if not b:
        return ""
    bits = [USE_WORDS.get(b.get("use"), "Building")]
    if b.get("floors"):
        bits.append(f'{b["floors"]} floor{"s" if b["floors"] > 1 else ""}'
                    + (f' + {b["under"]} underground' if b.get("under") else ""))
    if b.get("level") is not None:
        bits.append("crack on " + ("the ground floor" if b["level"] == 0 else f'floor {b["level"]}' if b["level"] > 0
                                   else f'underground {b["level"]}'))
    return " · ".join(bits)


def crack_words(d: dict) -> dict:
    """The photos' own answer for the last step: element, type, width."""
    t, e, s, c = d.get("triage") or {}, d.get("element") or {}, d.get("pattern_suggestion") or {}, d.get("crack") or {}
    return {"element": (t.get("element_name") or e.get("name") or "").capitalize() or None,
            "type": t.get("pattern_name") or s.get("pattern_name"),
            "width": f'{c["width_max_mm"]:.2f} mm' if d.get("measured") and c.get("width_max_mm") is not None else None}


def component():
    import streamlit.components.v2 as components_v2
    return components_v2.component("sl_building_case", js=source())

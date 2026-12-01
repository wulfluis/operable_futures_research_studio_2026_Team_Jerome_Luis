"""The building drawn tap by tap by the resident, before the photo: a first trial (spec/features/building_builder.md).

The drawing itself is src/app/builder.js. This module answers its questions about the map through our own MCP server
and turns the finished drawing into the short answers the app already has (questions.py). What the resident drew adds
context for the engineer; it never lowers a level."""

from __future__ import annotations

import math
from pathlib import Path

HERE = Path(__file__).parent
OUTSIDE_ROOMS = ("outside", "rooft")
INSIDE_ROOMS = ("living", "kitchen", "bath", "corridor", "shopr", "hallr", "garage", "store", "work")


def source() -> str:
    """The drawings (builder_art.js) and the chain (builder.js) as one script."""
    return "\n".join((HERE / f).read_text(encoding="utf-8") for f in ("builder_art.js", "builder.js"))


def reply(ask: dict, call=None) -> dict:
    """The map's answer to one question of the drawing: {"kind": "near", lat, lon} or {"kind": "place", text}.
    Only numbers come back; a failing map is {"found": False, "reason": ...}."""
    if call is None:
        from mcp_osm.client import call
    out = {"ticket": ask.get("ticket"), "found": False, "reason": "bad_input", "lat": None, "lon": None}
    lat, lon = ask.get("lat"), ask.get("lon")
    if ask.get("kind") == "place":
        p = call("find_place", text=str(ask.get("text") or "")[:200])
        if not p.get("found"):
            return {**out, "reason": "no_such_place" if p.get("reason") in ("no_such_place", "bad_input") else "unavailable"}
        lat, lon = p["lat"], p["lon"]
    try:
        lat, lon = float(lat), float(lon)
    except (TypeError, ValueError):
        return out
    if not (math.isfinite(lat) and math.isfinite(lon)):
        return out
    r = call("buildings_near", lat=lat, lon=lon, radius_m=50)
    return {**out, "found": bool(r.get("found")), "reason": r.get("reason"), "lat": lat, "lon": lon,
            "buildings": r.get("buildings") or []}


def answers(b: dict | None) -> dict:
    """The drawing as the app's own short answers (questions.py): only what the resident really said."""
    if not isinstance(b, dict):
        return {}
    out: dict = {}
    level, floors = b.get("level"), b.get("floors")
    if isinstance(level, int) and isinstance(floors, int) and floors >= 1:
        out["floor"] = "below" if level < 0 else "ground" if level == 0 else "top" if level >= floors - 1 else "middle"
        above = floors - 1 - level  # under the ground, the ground floor counts too
        out["floors_above"] = "3+" if above >= 3 else str(max(0, above))
    if b.get("added_said") in ("yes", "no"):
        out["added_floors"] = b["added_said"]
    if b.get("room") in OUTSIDE_ROOMS:
        out["side"] = "outside"
    elif b.get("room") in INSIDE_ROOMS:
        out["side"] = "inside"
    return out


# the rules' type (pattern_rules.py) -> the drawing of it on the element the photos show
DRAWN = {"wall": {"diagonal_shear": "w_slant", "surface_map": "w_net", "spalling_exposed_bar": "w_fallen"},
         "post": {"diagonal_shear": "p_slant", "column_horizontal": "p_flat", "along_bar": "p_along",
                  "surface_map": "p_net", "spalling_exposed_bar": "p_fallen"},
         "beam": {"diagonal_shear": "b_slant", "flexural": "b_mid", "along_bar": "b_along", "surface_map": "b_net",
                  "spalling_exposed_bar": "b_fallen"},
         "ceil": {"surface_map": "c_net", "spalling_exposed_bar": "c_fallen"}}
PART_OF = {"infill_wall": "wall", "load_bearing_wall": "wall", "column": "post", "beam": "beam", "slab": "ceil"}


def crack_card(result) -> dict:
    """What the photos showed, for the drawing's last card: {"words", "part", "key"}. The element is the app's own
    answer from the second photo and the type its written rules' suggestion: the resident is asked neither."""
    out = {"words": f"{result.statement}.", "part": None, "key": None}
    if result.statement not in ("Crack found", "Expert needed"):
        return out
    from element.predict import matrix_element
    from triage.matrix import ELEMENTS, PATTERN_NAMES
    element = matrix_element(result.element) if result.element is not None else None
    part, s = PART_OF.get(element), result.suggested_pattern()
    words = [ELEMENTS[element].capitalize() if element else "Element not known: the second photo shows it"]
    key = None
    if s is not None and s.pattern is not None:
        words.append(PATTERN_NAMES[s.pattern].capitalize() + ("" if s.clear else ", unclear"))
        key = DRAWN.get(part, {}).get(s.pattern)
    elif s is not None and s.wall_angle_deg is not None and part == "wall":
        a = s.wall_angle_deg
        key, w = ("w_up", "Straight up") if a <= 25 else ("w_flat", "Flat") if a >= 65 else ("w_slant", "Slanted")
        words.append(w)
    return {"words": " ".join([out["words"]] + [w + "." for w in words]), "part": part, "key": key}


def component():
    import streamlit.components.v2 as components_v2
    return components_v2.component("sl_builder", js=source())

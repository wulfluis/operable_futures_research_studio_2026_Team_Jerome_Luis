"""The "Around" answers read from the map, for the resident to confirm (D181).

Once the resident has confirmed their building, the server has its outline (as the phone drew it, in metres around
its centre), the other outlines from the map, and what OpenStreetMap shows within 120 m (mcp_osm.osm.around_features).
From these it works out, with written rules:
- the street side: the wall that faces the nearest street, lane or path (informal lanes are mapped as footways);
- the sides that touch another building: a wall with another outline within TOUCH_M along most of it;
- what is around: river, big road, railway, building site, factory, fields, trees, other homes very close; each with
  the wall that faces it.
The phone ticks these as "from the map"; the resident confirms or changes them, and what is kept says who said it.
The map is context only (rule 8): it suggests, it never lowers a level. All distances are illustrative until calibrated.
"""

from __future__ import annotations

import math

STREET_MAX_M = 40   # a street further than this from every wall is not "the street side"
TOUCH_M = 0.8       # another outline this close to a wall touches it (mapping is rarely more exact)
TOUCH_SHARE = 0.5   # along at least half of the wall
CLOSE_M = 3.0       # "other homes very close": another outline this near, not touching
NEAR_M = {"river": 100, "road": 50, "rail": 100, "site": 60, "factory": 80, "field": 60, "trees": 12}


def _seg_dist(p, a, b) -> tuple[float, tuple]:
    dx, dy = b[0] - a[0], b[1] - a[1]
    t = 0.0 if dx == dy == 0 else max(0.0, min(1.0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)))
    q = (a[0] + t * dx, a[1] + t * dy)
    return math.hypot(p[0] - q[0], p[1] - q[1]), q


def _segs(points, closed):
    pts = [tuple(p) for p in points]
    if len(pts) == 1:
        return [(pts[0], pts[0])]
    return list(zip(pts, pts[1:] + (pts[:1] if closed else [])))


def _inside(p, poly) -> bool:
    inside = False
    for (x1, y1), (x2, y2) in zip(poly, poly[1:] + poly[:1]):
        if (y1 > p[1]) != (y2 > p[1]) and p[0] < (x2 - x1) * (p[1] - y1) / (y2 - y1) + x1:
            inside = not inside
    return inside


def _cross(a, b, c, d) -> bool:
    def o(p, q, r):
        return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
    return (o(a, b, c) > 0) != (o(a, b, d) > 0) and (o(c, d, a) > 0) != (o(c, d, b) > 0)


def _clean(poly) -> list | None:
    try:
        out = [(float(p[0]), float(p[1])) for p in poly]
    except (TypeError, ValueError, IndexError):
        return None
    return out if len(out) >= 3 and all(math.isfinite(v) for p in out for v in p) else None


def _sides(poly):
    """Each wall: (start, end, middle, outward normal, length)."""
    out = []
    for a, b in zip(poly, poly[1:] + poly[:1]):
        L = math.hypot(b[0] - a[0], b[1] - a[1]) or 1e-9
        n = ((b[1] - a[1]) / L, -(b[0] - a[0]) / L)
        m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        if _inside((m[0] + n[0] * .05, m[1] + n[1] * .05), poly):
            n = (-n[0], -n[1])
        out.append((a, b, m, n, L))
    return out


def facing(poly, feature_points, closed=False) -> tuple[int | None, float]:
    """The wall that faces a feature, and how far the feature is from the building (0 when it covers or crosses it).
    A wall faces a point when the point is on its outer side; among those, the nearest to the wall wins."""
    sides, best, far = _sides(poly), (None, math.inf), math.inf
    segs = _segs(feature_points, closed)
    for a, b in segs:
        for p in (a, b, ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)):
            for j, (s0, s1, _m, n, _L) in enumerate(sides):
                d, q = _seg_dist(p, s0, s1)
                far = min(far, d)
                out = (p[0] - q[0]) * n[0] + (p[1] - q[1]) * n[1]
                if out > .05 and d < best[1]:
                    best = (j, d)
        if any(_cross(a, b, s0, s1) for s0, s1, *_ in sides):
            far = 0.0
    if closed and len(feature_points) >= 3 and _inside(sides[0][2], [tuple(p) for p in feature_points]):
        far = 0.0  # the building stands in the area (an industrial estate, a wood)
    return best[0], round(far, 1)


def touching(poly, others) -> list[int]:
    """The walls along which another outline lies within TOUCH_M for at least TOUCH_SHARE of their length."""
    out = []
    for j, (a, b, _m, _n, L) in enumerate(_sides(poly)):
        if L < 1.0:
            continue
        k = max(4, int(L / 0.5))
        near = 0
        for i in range(k + 1):
            p = (a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k)
            if any(min(_seg_dist(p, s0, s1)[0] for s0, s1 in _segs(o, True)) <= TOUCH_M for o in others):
                near += 1
        if near / (k + 1) >= TOUCH_SHARE:
            out.append(j)
    return out


def read(outline, others, features) -> dict:
    """{"street", "street_m", "touch", "near", "near_at", "close_m"} from the map, or {} when the outline is unusable.
    near_at gives, for each answer, the wall that faces it (the drawing's side index)."""
    poly = _clean(outline)
    if poly is None:
        return {}
    others = [o for o in (_clean(x) for x in (others or [])) if o]
    feats = [f for f in (features or []) if isinstance(f, dict) and isinstance(f.get("points"), list) and f["points"]]
    out: dict = {"street": None, "street_m": None, "touch": touching(poly, others), "near": [], "near_at": {}}
    for f in feats:
        kinds = [k for k in f.get("kinds") or [] if isinstance(k, str)]
        side, dist = facing(poly, f["points"], bool(f.get("area")))
        if "street" in kinds and side is not None and dist <= STREET_MAX_M and side not in out["touch"] \
                and (out["street_m"] is None or dist < out["street_m"]):
            out["street"], out["street_m"] = side, dist
        for k in kinds:
            if k in NEAR_M and dist <= NEAR_M[k]:
                if k not in out["near"]:
                    out["near"].append(k)
                    out["_d_" + k] = math.inf
                if side is not None and dist < out["_d_" + k]:
                    out["near_at"][k], out["_d_" + k] = side, dist
    gaps = [min(_seg_dist(p, s0, s1)[0] for p in o for s0, s1 in _segs(poly, True)) for o in others]
    close = [g for g in gaps if TOUCH_M < g <= CLOSE_M]
    if close:
        out["near"].append("lane")
        out["close_m"] = round(min(close), 1)
    for k in [k for k in out if k.startswith("_d_")]:
        del out[k]
    order = ["river", "hill", "cliff", "road", "rail", "site", "trees", "pipe", "lane", "field", "factory"]
    out["near"].sort(key=lambda k: order.index(k) if k in order else 99)
    return out

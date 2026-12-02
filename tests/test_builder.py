"""The building drawn by the resident (spec/features/building_builder.md). No network: the map is replaced."""

import re
from types import SimpleNamespace

from app import builder, building_view
from app.core import MeasuredResult
from app.questions import BY_KEY


def test_answers_are_only_what_was_said_and_are_known_options():
    a = builder.answers({"level": 1, "floors": 5, "added_said": "yes"})
    assert a == {"floor": "middle", "floors_above": "3+", "added_floors": "yes"}
    for k, v in a.items():
        assert v in dict(BY_KEY[k]["options"])
    nothing = {"level": None, "floors": None, "added_said": "unknown"}
    assert builder.answers(nothing) == {} and builder.answers(None) == {}


def test_floor_words():
    def f(level, n):
        return builder.answers({"level": level, "floors": n})
    assert f(0, 3) == {"floor": "ground", "floors_above": "2"}
    assert f(2, 3) == {"floor": "top", "floors_above": "0"}
    assert f(-1, 2) == {"floor": "below", "floors_above": "2"}
    assert f(-3, 1) == {"floor": "below", "floors_above": "3+"}


def test_rooms_are_known_options_and_the_building_never_answers_for_the_rules():
    assert builder.answers({"room": "garage"}) == {"side": "inside"}
    assert builder.answers({"room": "outside"}) == {"side": "outside"}
    assert builder.answers({"room": "balc"}) == {}
    # what is around, what happened and how it is now are for the engineer: no answer, so no level moves
    assert builder.answers({"near": ["river"], "past": ["quake"], "state": ["leans"], "soil": "clay", "use": "mall"}) == {}


def test_the_element_and_the_crack_come_from_the_photos():
    js = builder.source()
    assert "Which one looks like your crack" not in js and "S.part" not in js and "S.shape" not in js
    r = MeasuredResult("Crack found", "x", 0.9, None)
    r.pixel_shape = {"angle_to_vertical_deg": 5.0, "straightness": 0.95, "n_loops": 0}
    none = builder.crack_card(r)
    assert none["part"] is None and none["key"] is None and "not known" in none["words"]
    r.element = SimpleNamespace(element="column", could_be_column=True, probability=0.95)
    col = builder.crack_card(r)
    assert (col["part"], col["key"]) == ("post", "p_along")
    assert builder.crack_card(MeasuredResult("No crack seen", "x", 0.9, None))["key"] is None


def test_every_drawing_the_card_can_ask_for_exists():
    art = (builder.HERE / "builder_art.js").read_text(encoding="utf-8")
    keys = re.findall(r"\[G[123], '(\w+)',", art)
    assert len(keys) == len(set(keys))
    for drawn in builder.DRAWN.values():
        assert set(drawn.values()) <= set(keys)


def test_reply_asks_the_map_and_survives_its_failure():
    calls = []

    def call(tool, **k):
        calls.append(tool)
        if tool == "find_place":
            return {"found": True, "lat": 1.0, "lon": 2.0}
        return {"found": True, "buildings": [{"outline": []}]}
    r = builder.reply({"kind": "place", "text": "x street", "ticket": 7}, call)
    assert calls == ["find_place", "buildings_near"] and r["ticket"] == 7
    assert r["found"] and (r["lat"], r["lon"]) == (1.0, 2.0)
    down = builder.reply({"kind": "near", "lat": 1, "lon": 2}, lambda *a, **k: {"found": False, "reason": "unavailable"})
    assert not down["found"] and down["reason"] == "unavailable" and down["buildings"] == []
    assert not builder.reply({"kind": "near", "lat": "x", "lon": float("nan")}, call)["found"]


def test_the_drawing_itself_calls_nobody():
    js = builder.source()
    assert "fetch(" not in js and "http" not in js
    assert js.count("I don't know") >= 1


# ---------- the engineer's wall (building_view.py, D151) ----------

def _drawn(**k):
    return {"outline": [[0, 0], [10, 0], [10, 8], [0, 8]], "floors": 6, "under": 2, "level": -1, "use": "mall", "street": 0,
            "near": ["river", "site"], "near_at": {"river": 2}, "state": ["leans"], "past": None, "touch": [1], "tall": [0],
            "added": [5], "floor_use": {"-1": "park", "0": "shop"}, "posts": [{"x": 1, "y": 2}], "lat": 1.5, "lon": 2.5,
            "from": "phone", "around": [[[20, 0], [30, 0], [30, 8]]],
            "spot": {"x": 5, "y": 0, "kind": "outer wall", "street": True, "touch": False}, **k}


def test_the_place_reaches_the_engineer_only_when_shared():
    hidden = building_view.for_engineers(_drawn(), False)
    assert hidden["lat"] is None and hidden["lon"] is None and hidden["around"] == [] and hidden["from"] is None
    shown = building_view.for_engineers(_drawn(), True)
    assert (shown["lat"], shown["lon"], len(shown["around"])) == (1.5, 2.5, 1)
    assert shown["level"] == -1 and shown["floor_use"] == {"-1": "park", "0": "shop"} and shown["past"] is None


def test_what_comes_from_the_phone_is_not_trusted():
    bad = building_view.for_engineers(_drawn(use="<script>", state=["leans", "<b>", 3], level=99, street=7, touch=[1, 9, "x"],
                                             near_at={"<i>": 1, "site": 50}, floor_use={"0": "<b>", "77": "shop", "x": "home"},
                                             posts=[{"x": "a", "y": 1}, {"x": 1, "y": 2}], floors=10**9, lat=float("nan"),
                                             spot={"x": 1, "y": 1, "kind": "<b>"}, extra="<b>"), True)
    assert "<" not in str(bad) and "extra" not in bad
    assert bad["use"] is None and bad["state"] == ["leans"] and bad["level"] is None and bad["street"] is None
    assert bad["touch"] == [1] and bad["posts"] == [{"x": 1.0, "y": 2.0}] and bad["floors"] is None and bad["lat"] is None
    for b in (None, "x", {}, {"outline": [[0, 0]]}, {"outline": [["a", 0]] * 4}):
        assert building_view.for_engineers(b, True) is None


def test_the_line_on_the_wall_and_the_crack_from_the_photos():
    assert building_view.line(building_view.for_engineers(_drawn(), False)) == \
        "Mall · 6 floors + 2 underground · crack on underground -1"
    assert building_view.line(None) == ""
    c = building_view.crack_words({"triage": {"element_name": "column", "pattern_name": "diagonal crack"}, "measured": True,
                                   "crack": {"width_max_mm": 0.5}})
    assert c == {"element": "Column", "type": "diagonal crack", "width": "0.50 mm"}
    assert "fetch(" not in building_view.source() and "http" not in building_view.source()
    for k in building_view.USE_WORDS:
        assert f"  {k}: ['" in building_view.source()

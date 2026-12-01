"""The building drawn by the resident (spec/features/building_builder.md). No network: the map is replaced."""

import re
from types import SimpleNamespace

from app import builder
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

"""Population C (D152): the team's card photos at demo places, with a filled building. No network, no model."""

import json
from types import SimpleNamespace

from PIL import Image

from app import inbox, simulate_c
from app.core import MeasuredResult

BUILDING = {"outline": [[0, 0], [10, 0], [10, 8], [0, 8]], "floors": 4, "level": 1, "use": "flats", "lat": -1.3, "lon": 36.8,
            "around": [[[20, 0], [30, 0], [30, 8]]], "past": ["quake"]}
PLACE = {"lat": -1.3133, "lon": 36.7876, "country": "Kenya", "continent": "Africa", "city": "Nairobi", "area": "Kibera"}


class Wall:
    def __init__(self):
        self.stats, self.entry = None, SimpleNamespace(number=7)

    def update(self, n, stats):
        self.stats = stats
        return True

    def get(self, n):
        return self.entry if n == 7 else None


def test_a_demo_case_gets_its_place_and_building_but_not_another_level():
    r = MeasuredResult("Crack found", "x", 0.9, None)
    r.wall_number, r.triage = 7, {"level": "Category 2"}
    wall = Wall()
    inbox.show_demo(r, {"place": PLACE, "building": BUILDING}, wall)
    assert r.place == {"lat": -1.3133, "lon": 36.7876, "source": "demo", "accuracy_m": None}
    assert wall.stats["place"]["source"] == "demo" and wall.stats["triage"] == {"level": "Category 2"}
    assert wall.entry.demo == {"country": "Kenya", "continent": "Africa", "city": "Nairobi", "area": "Kibera"}
    assert wall.entry.building["use"] == "flats" and wall.entry.building["around"]  # the place is a demo, shown
    assert not r.answers  # nothing told: the level stays the photos' own


def test_no_place_no_demo():
    r = MeasuredResult("Crack found", "x", 0.9, None)
    r.wall_number = 7
    wall = Wall()
    inbox.show_demo(r, {"place": {"lat": 999}, "building": BUILDING}, wall)
    assert r.place is None and wall.stats is None and not hasattr(wall.entry, "demo")


def test_the_sender_marks_each_case_as_a_demo(tmp_path):
    (tmp_path / "team").mkdir()
    Image.new("RGB", (20, 20)).save(tmp_path / "team" / "pair_1_crack.jpg")
    spec = [{"field": "pair_1", "place": PLACE, "building": BUILDING}, {"field": "pair_9", "place": PLACE, "building": BUILDING}]
    out = list(simulate_c.cases(spec, field=tmp_path))
    assert len(out) == 1  # the missing photo is skipped
    crack, element, meta, extra = out[0]
    assert extra == {}
    assert element is None and meta["card_placed"] and meta["kind"].startswith("FIELD: DEMO C1 at Nairobi, Kenya")
    assert meta["demo"]["place"]["country"] == "Kenya" and json.dumps(meta)


def test_the_demo_knocks_are_heard_as_they_were_made_and_guessed_by_the_written_rule():
    from app.questions import knock, knock_guess
    hollow, solid = knock(simulate_c.knock_wav("hollow", 1)), knock(simulate_c.knock_wav("solid", 2))
    assert hollow["knocks"] == 2 and solid["knocks"] == 2
    assert knock_guess(hollow)["guess"] == "hollow" and knock_guess(solid)["guess"] == "solid"
    assert knock_guess({"pitch_hz": 1800, "ring_ms": 18})["guess"] == "not clear"
    assert knock_guess(None) is None and knock_guess({"pitch_hz": None, "ring_ms": 3}) is None
    r = MeasuredResult("Crack found", "x", 0.9, None)
    r.wall_number = 7
    wall = Wall()
    wav = simulate_c.knock_wav("hollow", 3)
    inbox.show_demo(r, {"place": PLACE, "building": BUILDING}, wall, wav)
    assert r.tap["pitch_hz"] < 1500 and wall.entry.knock_wav == wav and wall.stats["tap"] == r.tap

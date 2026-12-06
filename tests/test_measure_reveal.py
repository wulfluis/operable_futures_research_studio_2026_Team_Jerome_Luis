"""D157: the measuring moment shows only what the app found; D156: the stairs keep the size the resident drew."""
import json
import re

from app import builder, building_view
from app.measure_reveal import page_html, payload
from app.verdict import width_words

JPEG = b"\xff\xd8\xff\xd9"


def _data(html: str) -> dict:
    return json.loads(re.search(r"const D = (\{.*?\});\n", html, re.S).group(1))


def test_the_width_counts_up_to_the_cards_own_number():
    d = payload(JPEG, [[[0.1, 0.2], [0.3, 0.4]]], [[0, 0], [1, 0], [1, 1], [0, 1]], 0.458)
    assert d["width"] == 0.5 and d["words"] == width_words(0.458) and d["done"] == "Measured"


def test_an_estimate_says_so_and_no_width_shows_none():
    est = payload(JPEG, [[[0, 0], [1, 1]]], None, 0.46, estimated=True)
    assert est["approx"] and est["words"].startswith("≈ ") and est["done"] == "Estimated" and est["card"] is None
    none = payload(JPEG, [[[0, 0], [1, 1]]], None, None)
    assert none["width"] is None and none["words"] == "" and none["done"] == "Crack traced"


def test_bad_points_are_dropped():
    d = payload(JPEG, [[[0, 0], "x", [None, 1], [1, 1]], [[0.5, 0.5]]], [[0, 0]], 1.0)
    assert d["lines"] == [[[0.0, 0.0], [1.0, 1.0]]] and d["card"] is None  # a one-point line and a 1-corner card go


def test_the_data_cannot_close_the_script_and_motion_can_stop():
    d = payload(JPEG, [[[0, 0], [1, 1]]], None, 0.5)
    d["words"] = "</script><script>alert(1)</script>"
    html = page_html(d)
    assert "</script><script>alert(1)" not in html and _data(html)["words"] == d["words"]
    assert "prefers-reduced-motion" in html and "Replay" in html


def test_no_level_word_in_the_moment():  # it shows the measurement, never a level (rule 5)
    html = page_html(payload(JPEG, [[[0, 0], [1, 1]]], None, 0.5))
    for word in ("Category", "Expert needed", "safe"):
        assert word not in html


def test_the_stairs_keep_their_size_for_the_engineer():
    base = {"outline": [[-5, -5], [5, -5], [5, 5], [-5, 5]]}
    sized = building_view.for_engineers({**base, "stairs": {"x": 1, "y": 2, "w": 3.5, "l": 6}}, False)
    assert sized["stairs"] == {"x": 1.0, "y": 2.0, "w": 3.5, "l": 6.0}
    plain = building_view.for_engineers({**base, "stairs": {"x": 1, "y": 2}}, False)
    assert plain["stairs"] == {"x": 1.0, "y": 2.0}  # an older drawing: a small square, as before
    for bad in ({"w": -1, "l": 2}, {"w": "big", "l": 2}, {"w": 1e9, "l": 2}, {"w": float("nan"), "l": 2}):
        out = building_view.for_engineers({**base, "stairs": {"x": 1, "y": 2, **bad}}, False)
        assert out["stairs"] == {"x": 1.0, "y": 2.0}, bad


def test_the_drawing_lets_the_stairs_be_resized():
    js = builder.source()
    assert "stairHalf" in js and "Wider" in js and "Longer" in js and "opt.handle" in js
    assert ".13 * R, x = S.stairs.x" not in js  # no fixed square left in the 3D model

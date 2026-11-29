"""Population B (D129): only the listed cases are sent, in order, each with its question; nothing else."""

import json

from PIL import Image

from app import simulate_b


def test_population_b_alone_with_questions(tmp_path):
    root, field = tmp_path / "repo", tmp_path / "field"
    (root / "photos").mkdir(parents=True)
    (field / "team").mkdir(parents=True)
    Image.new("RGB", (400, 300), "grey").save(root / "photos" / "a.jpg")
    Image.new("RGB", (200, 200), "white").save(field / "team" / "pair_1_crack.jpg")
    Image.new("RGB", (300, 400), "white").save(field / "team" / "pair_1_element.jpg")
    spec = [{"field": "pair_1", "question": "Q1 wall crack"},
            {"photo": "photos/a.jpg", "crop": [10, 20, 110, 120], "element": "column", "question": "Q3 steel"},
            {"photo": "photos/missing.jpg", "crop": [0, 0, 10, 10], "question": "Q9 gone"}]
    p = tmp_path / "population_b.json"
    p.write_text(json.dumps({"cases": spec}), encoding="utf-8")
    out = list(simulate_b.cases(simulate_b.load(p), root=root, field=field))
    assert len(out) == 2  # the missing photo is skipped, nothing is added
    (c1, e1, m1), (c2, e2, m2) = out
    assert m1["card_placed"] and e1 is not None and "B1: Q1 wall crack" in m1["kind"]
    assert not m2["card_placed"] and c2.size == (100, 100) and e2.size == (400, 300) and "B2: Q3 steel" in m2["kind"]
    assert all(m["kind"].startswith(("REAL: MEETING", "FIELD: MEETING")) for _, _, m in out)  # D135: real photos, no guessed width

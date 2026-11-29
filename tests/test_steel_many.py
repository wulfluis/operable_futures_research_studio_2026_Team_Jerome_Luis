"""D137: many weak bar answers in the close-up's tiles are exposed steel; a grille or a railing is not."""

import numpy as np
from PIL import Image

from element import parts, steel


def fake(per_tile, score=0.35, grille=False, bar=(slice(100, 900), slice(480, 500))):
    def segmenter(predictor, words):
        def segment(rgb):
            h, w = rgb.shape[:2]
            if words == steel.NOT_BARS:
                return (
                    [("window grille", _half(h, w), 0.9)] if grille else [])
            if words != steel.PROMPTS:
                return []  # the whole-photo call of find(): nothing clear
            m = np.zeros((h, w), bool)
            m[bar] = True
            return [("rebar", m, score)] * per_tile
        return segment
    return segmenter


def _half(h, w):
    m = np.zeros((h, w), bool)
    m[:, : int(w * 0.6)] = True
    return m


PHOTO = Image.new("RGB", (800, 800), (120, 120, 120))


def test_many_weak_bars_are_steel_and_few_are_not(monkeypatch):
    monkeypatch.setattr(parts, "sam_segmenter", fake(2))  # 13 tiles x 2 = 26
    out = steel.many(PHOTO, None)
    assert out["seen"] and out["prompt"] == "many bars" and out["mask"].any()
    monkeypatch.setattr(parts, "sam_segmenter", fake(1))  # 13
    assert steel.many(PHOTO, None) is None
    monkeypatch.setattr(parts, "sam_segmenter", fake(4, score=0.29))
    assert steel.many(PHOTO, None) is None


def test_bars_on_a_grille_are_not_counted(monkeypatch):
    monkeypatch.setattr(parts, "sam_segmenter", fake(3))
    assert steel.many(PHOTO, None) is not None  # 39 without the grille
    monkeypatch.setattr(parts, "sam_segmenter", fake(3, grille=True))
    assert steel.many(PHOTO, None) is None


def test_the_close_up_uses_it_the_element_photo_does_not(monkeypatch):
    monkeypatch.setattr(parts, "sam_segmenter", fake(2))
    monkeypatch.setattr(parts, "shared_predictor", lambda: object())
    close = steel.find(PHOTO)
    assert close["seen"] and close["defects"] and "mask" not in close
    assert not steel.find(PHOTO, keep_mask=True)["seen"]

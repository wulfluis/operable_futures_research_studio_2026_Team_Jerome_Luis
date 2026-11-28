"""D125: what is not the wall on a close-up is never traced as a crack. No SAM needed."""

import numpy as np

from quality import not_wall


def _m(y0, y1):
    m = np.zeros((100, 100), bool)
    m[y0:y1] = True
    return m


def test_only_sure_not_wall_answers_count():
    out = not_wall.combine([("roof tiles", _m(0, 10), 0.9), ("window", _m(20, 30), 0.3),
                            ("crack", _m(40, 50), 0.99), ("gutter", _m(60, 65), 0.6)], (100, 100))
    assert out[:10].all() and out[60:65].all()
    assert not out[20:30].any() and not out[40:50].any()


def test_a_mask_over_most_of_the_photo_is_not_used():
    assert not not_wall.combine([("door", _m(0, 90), 0.95)], (100, 100)).any()

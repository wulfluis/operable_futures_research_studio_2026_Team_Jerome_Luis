"""D169: the questions after the photo are asked as drawings before it, and not asked twice."""
from app import builder, questions
from app.questions import DONT_KNOW, BY_KEY, next_question, signs


def test_every_question_after_the_photo_has_a_place_in_the_drawing():
    full = {"level": 1, "floors": 3, "added_said": "no", "room": "living", "part": "post", "start": "joint",
            "nearby": ["damp"], "since": ["quake"]}
    a = builder.answers(full)
    # all but D219's two (the offset and cracking sounds, C5 and C10) answered before the photo
    assert next_question(a)["key"] == "offset"
    assert {k for k in a if k in BY_KEY} == set(BY_KEY) - {"offset", "sounds"}


def test_the_taps_map_to_the_questions_words():
    a = builder.answers({"part": "post", "start": "opening", "nearby": ["sticking", "sags"], "since": []})
    assert a["on"] == "column" and (a["near_opening"], a["near_joint"]) == ("yes", "no")
    assert (a["sticking"], a["water"], a["sagging"]) == ("yes", "no", "yes")
    assert (a["changed"], a["earthquake"]) == ("no", "no")
    assert set(signs(a)) == {"sticking_openings", "sagging"}  # a tapped sign raises the level as before


def test_dont_know_and_not_reached_stay_open():
    a = builder.answers({"part": "unknown", "start": "unknown", "nearby": None})
    assert a["on"] == a["near_opening"] == a["near_joint"] == DONT_KNOW
    assert "sticking" not in a and "changed" not in a  # not reached: asked after the photo
    assert next_question(a)["key"] == "side"


def test_no_for_a_sign_never_raises_or_lowers():
    a = builder.answers({"nearby": [], "since": []})
    assert signs(a) == ()


def test_the_four_steps_left_the_short_path_but_stay_in_tell_us_more():
    """D172 (review of 3 Dec 2026) takes D169's four steps off the short path: they stay in "Tell us more" and, when
    not reached, are asked after the photo (crack_answers leaves them unasked)."""
    js = builder.source()
    assert "nearby()" not in js and "room()" not in js  # D213: deleted, asked after the photo instead
    short = js[js.index("const SHORT = new Set(["):].split("\n", 1)[0]
    for k in ("'part'", "'start'", "'nearby'", "'since'", "'others'", "'room'", "'spot'"):
        assert k not in short
    assert "['made']" not in js and "['start'" not in js  # D186: deleted
    for name in ("const NEARBY",):  # the others stay in builder_art.js for older cases
        assert name in js


def test_the_block_after_the_photo_hides_when_the_drawing_answered_all():
    import inspect
    from app import result_blocks
    src = inspect.getsource(result_blocks.ask)
    assert "drawn_keys" in src and "already answered in your drawing" in src
    assert len(questions.QUESTIONS) == 14  # D219: + offset (C5), cracking sounds (C10)

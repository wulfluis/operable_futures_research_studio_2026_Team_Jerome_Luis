"""The building drawn by the resident (spec/features/building_builder.md). No network: the map is replaced."""

import math
import re
from pathlib import Path
from types import SimpleNamespace

from app import builder, building_view
from app.core import MeasuredResult
from app.questions import BY_KEY


def test_answers_are_only_what_was_said_and_are_known_options():
    a = builder.answers({"level": 1, "floors": 5, "added_said": "yes"})
    assert a.pop("building") == {"floors": 5, "added_said": "yes"}  # D165, D168: the facts the rules read
    assert a == {"floor": "middle", "floors_above": "3+", "added_floors": "yes"}
    for k, v in a.items():
        assert v in dict(BY_KEY[k]["options"])
    nothing = {"level": None, "floors": None, "added_said": "unknown"}
    assert builder.answers(nothing) == {} and builder.answers(None) == {}


def test_floor_words():
    def f(level, n):
        a = builder.answers({"level": level, "floors": n})
        a.pop("building", None)
        return a
    assert f(0, 3) == {"floor": "ground", "floors_above": "2"}
    assert f(2, 3) == {"floor": "top", "floors_above": "0"}
    assert f(-1, 2) == {"floor": "below", "floors_above": "2"}
    assert f(-3, 1) == {"floor": "below", "floors_above": "3+"}


def test_rooms_are_known_options_and_the_building_never_answers_for_the_rules():
    assert builder.answers({"room": "garage"}) == {"side": "inside"}
    assert builder.answers({"room": "outside"}) == {"side": "outside"}
    assert builder.answers({"room": "balc"}) == {}
    # what is around and how it is now are for the engineer: no answer. Since D165 and D168 the use and what happened
    # reach the written rules as building facts (a consequence raise, the earthquake risk), never as an answer
    a = builder.answers({"near": ["river"], "past": ["quake"], "state": ["leans"], "soil": "clay", "use": "mall"})
    # D219: the score reads the soil and the state; "it leans" (A19) is the red flag D1
    assert a == {"red_flags": ["lean"], "building": {"use": "mall", "soil": "clay", "past": ["quake"], "state": ["leans"]}}


def test_the_element_and_the_crack_come_from_the_photos():
    js = builder.source()[len(builder.three()):]  # our own code, not the Three.js library (D211)
    assert "Which one looks like your crack" not in js and "S.shape" not in js
    # D169: "What is the crack on?" is asked in the drawing now, as it was after the photo: context only, it never
    # sets the element the rules read (that comes from photo 2)
    assert BY_KEY["on"]["sign"] is None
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
        if tool == "country_at":
            return {"found": True, "country_code": "ES"}
        return {"found": True, "buildings": [{"outline": [], "storeys": None, "height_m": 9.4}, {"outline": [], "storeys": 4}]}
    photo = lambda lat, lon: {"src": "data:image/jpeg;base64,", "half_m": 80, "credit": "x"}  # noqa: E731
    r = builder.reply({"kind": "place", "text": "x street", "ticket": 7}, call, photo)
    assert calls == ["find_place", "buildings_near", "country_at"] and r["ticket"] == 7
    assert r["found"] and (r["lat"], r["lon"]) == (1.0, 2.0) and r["aerial"]["half_m"] == 80
    assert r["hh"]["code"] == "ES" and r["hh"]["size"] > 1  # D172: the UN table, not a guess
    assert [(b["floors"], b["floors_from"]) for b in r["buildings"]] == [(3, "height"), (4, "map")]
    calls.clear()
    down = builder.reply({"kind": "near", "lat": 1, "lon": 2}, lambda *a, **k: {"found": False, "reason": "unavailable"}, photo)
    assert not down["found"] and down["reason"] == "unavailable" and down["buildings"] == []
    assert down["aerial"] is None and down["hh"] is None  # no map: no photo, no country asked
    assert not builder.reply({"kind": "near", "lat": "x", "lon": float("nan")}, call, photo)["found"]


# ---------- D172: the people from the homes, the floors from the map, photos for drawings ----------

def test_people_come_from_the_homes_and_the_countrys_household_size():
    from app import household
    es = household.people(20, "ES")  # D174: the number of homes times Spain's average
    assert es["people"] == math.ceil(20 * household.household("ES")["size"]) and es["bucket"] == "many"
    assert household.people(60, "DE")["bucket"] == "crowd" and household.people(1, "ES")["bucket"] == "few"
    assert household.people(5, "XX") is None and household.people("some", "ES") is None  # nothing is guessed
    for bad in (0, -3, 2001, True, 2.5, None):
        assert household.people(bad, "ES") is None, bad
    assert household.people(1, None) is None


def test_the_estimate_only_raises_what_was_told():
    b = {"flats": 51, "hh": {"code": "ES", "size": 99}, "people": "few"}
    facts = builder.building_facts(b)
    assert facts["people"] == "crowd" and facts["people_est"] == math.ceil(51 * household_size("ES"))  # the table's size, not the phone's
    told = builder.building_facts({"flats": 1, "hh": {"code": "ES"}, "people": "crowd"})
    assert told["people"] == "crowd"  # a lower estimate never lowers what the resident said
    assert "people_est" not in builder.building_facts({"flats": 3, "hh": {"code": "<b>"}})


def household_size(code):
    from app import household
    return household.household(code)["size"]


def test_the_floors_from_the_map():
    assert builder.storeys({"storeys": 5, "height_m": 40}) == (5, "map")
    assert builder.storeys({"storeys": None, "height_m": 12}) == (4, "height")
    assert builder.storeys({"height_m": float("nan")}) == (None, None) and builder.storeys({}) == (None, None)


def test_photos_replace_drawings_only_with_a_credit(tmp_path, monkeypatch):
    import json
    (tmp_path / "kind").mkdir()
    (tmp_path / "kind" / "tall.jpg").write_bytes(b"\xff\xd8x")
    (tmp_path / "kind" / "row.jpg").write_bytes(b"\xff\xd8x")
    (tmp_path / "credits.json").write_text(json.dumps({"kind": {"tall": {"author": "A", "licence": "CC BY 4.0"},
                                                                "row": {"author": "B"}, "house": {"author": "C", "licence": "CC0"}}}))
    monkeypatch.setattr(builder, "PHOTOS", tmp_path)
    got = builder.photos()
    assert list(got["kind"]) == ["tall"] and got["kind"]["tall"]["credit"] == "A, CC BY 4.0"
    assert "usePhotos(KINDS, PHOTOS.kind" in builder.source() and "/*PHOTOS*/" not in builder.source()


def test_the_short_path_of_3_december():
    js = builder.source()
    short = re.search(r"const SHORT = new Set\(\[([^\]]*)\]\)", js).group(1)
    assert [k.strip(" '") for k in short.split(",")] == ["where", "pick", "alarm", "floors", "flats", "frame", "stairsn",
                                                        "past", "state", "level", "end"]  # D174: made out; D180: kind out; D216: alarm; D219: short, shaking out
    assert "Hit by a car or truck" not in js and "Where is the crack?" in js
    assert "counter('How many flats or homes" in js  # D174: a number; D189: the stairs question deleted


def test_every_frame_answer_has_a_credited_photo():  # D174
    import json
    credits = json.loads((builder.PHOTOS / "credits.json").read_text(encoding="utf-8"))["frame"]
    js = builder.source()
    frames = re.search(r"const FRAMES = \{(.*?)\n\};", js, re.S).group(1)
    keys = re.findall(r"^  (\w+): \[", frames, re.M)
    assert keys and set(keys) == set(credits) == set(builder.photos()["frame"])
    for c in credits.values():
        assert c["author"] and c["licence"].startswith(("CC BY", "CC0", "Public domain")) and "commons.wikimedia.org" in c["source"]
        assert "http" not in c["author"]


def test_the_people_and_stairs_reach_the_wall_as_numbers():  # D174
    o = building_view.for_engineers({"outline": [[0, 0], [10, 0], [10, 8], [0, 8]], "flats": 12, "stairsn": 2,
                                     "hh": {"code": "ES"}}, False)
    assert (o["flats"], o["stairsn"], o["people"]) == (12, None, "many") and o["people_est"] == math.ceil(12 * household_size("ES"))
    bad = building_view.for_engineers({"outline": [[0, 0], [10, 0], [10, 8], [0, 8]], "flats": "<b>", "stairsn": 99}, False)
    assert bad["flats"] is None and bad["stairsn"] is None and bad["people_est"] is None


def test_the_drawing_itself_calls_nobody():
    js = builder.source()[len(builder.three()):]  # our own code; Three.js is only used to draw (D211)
    maps = [(builder.HERE / f).read_text(encoding="utf-8") for f in ("builder_globe.js", "builder_geo.js")]
    assert "fetch(" not in js
    assert "http" not in js.replace(maps[0], "").replace(maps[1], "")  # D219, D221: only the maps load tiles
    assert "Loader(" not in js  # none of Three.js's loaders, which would fetch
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


def test_the_end_is_one_model_with_every_answer():  # D176
    js = builder.source()
    end = js.split("    end() {")[1].split("  function exportS()")[0]
    assert end.count("<canvas") == 1 and "c-all" in end and "draw3d(big, S, view)" in end
    for gone in ("'.c1'", "'.c2'", "'.c3'", "'.c4'", "class=\"chain\""):
        assert gone not in end, gone
    for group in ("'Place'", "'The crack'", "'Homes'", "'Staircases'"):
        assert group in end, group


def test_every_question_is_asked_straight_away():  # D178
    js = builder.source()
    fresh = js.split("const fresh = () => ({")[1].split("});")[0]
    assert "full: true" in fresh and "full: false" not in fresh
    assert "S.full = true;  // D178" in js  # also for a building kept from before
    where = js.split("    where() {")[1].split("    pick() {")[0]
    assert 'data-k="full"' not in where and 'data-k="short"' not in where


def test_question_8_and_14_are_out():  # D180
    js = builder.source()
    flow = js.split("const FLOW = [")[1].split("];")[0]
    assert "['kind']" not in flow and "['deep']" not in flow
    assert "['use']" not in flow and "['blocks']" not in flow and "['front']" not in flow  # D182 to D184
    for title in ("What is this building?", "One building, or parts together?", "Which one looks most like your building?",
                  "Walk along the front", "Now walk along the side", "What is on each floor?", "Is a floor higher than the others?", "What is the ground made of?", "What is at the bottom?",
                  "What roof does it have?", "Tap where the stairs are", "What is around the stairs", "Where does the crack start?",
                  "What is the cracked part made of?", "How high is the building that touches?", "Which of these does your building have?",
                  "Was a floor built later, on top?", "How is the land?"):
        assert title not in js, title  # D184: deleted, not hidden


def test_the_map_floors_are_not_asked_and_the_open_floor_is_kept():  # D186
    js = builder.source()
    assert "const asked = (S, k) => !(k === 'floors' && S.mapFloors)" in js
    assert "openfloor: [" in js and "S.past.includes('openfloor') && !S.base ? {base: 'open'}" in js  # D188


def test_land_and_what_happened_are_merged():  # D188
    js = builder.source()
    assert "Is the building on a slope or a hill? What is the ground like?" in js
    assert "What happened to the building? Tap all" in js and "added: ['Floors were built on top later'" in js
    assert "S.past.includes('added') ? {added_said: 'yes'}" in js
    flow = js.split("const FLOW = [")[1].split("];")[0]
    assert "['has']" not in flow and "['added'" not in flow


def test_the_cracks_place_feeds_the_written_rules():  # D189
    a = builder.crack_answers({"nearby": ["joint", "damp"]})
    assert a["on"] == "column" and a["near_joint"] == "yes" and a["near_opening"] == "no" and a["water"] == "yes"
    a = builder.crack_answers({"nearby": ["opening", "beam_mid"]})
    assert a["on"] == "beam" and a["near_opening"] == "yes" and a["near_joint"] == "no"  # the main element first
    a = builder.crack_answers({"nearby": ["sticking"]})
    assert "on" not in a and a["sticking"] == "yes"  # signs only: the element stays unasked, asked after the photo


def test_d189_questions_deleted_and_more_cracks_first():
    js = builder.source()
    flow = js.split("const FLOW = [")[1].split("];")[0]
    assert "[['where'], ['pick'], ['others']]" in flow
    for k in ("['near']", "['nearside'", "['stairsn']", "['part']", "['since']", "['posts'"):
        assert k not in flow, k
    for t in ("What is around the building? Tap all", "How many stairs does the building have?", "What is the crack on?",
              "Since you first saw the crack", "Tap each post you can see"):
        assert t not in js, t
    assert "Are there more cracks? Where?" in js  # D213: "where exactly" deleted
    for k in ("col_end", "joint", "beam_mid", "beam_end", "slab", "wall_x", "opening", "wall_edge", "corner", "wall_mid"):
        assert f"  {k}: ['" in js, k


def test_the_way_in_flies_into_the_crack_once_and_can_be_skipped():
    js = builder.source()  # D207
    assert "function intro(" in js and "!intro(el, globe)) globe();" in js  # D220: the film first, then the globe
    assert "prefers-reduced-motion" in js.split("function intro(")[1][:400]  # never with "reduce motion"
    assert "sessionStorage.setItem(INTRO_KEY" in js and "Skip →" in js  # once a session, and skippable
    assert "A drawing, not your building" in js


def test_the_film_uses_the_logo_crack_and_bracket_and_the_app_cyan():
    from app import logo
    js = builder.source()  # D209
    assert f"LOGO_FRAME = '{logo.FRAME}'" in js and f"LOGO_CRACK = '{logo.CRACK}'" in js
    assert "#ff4d00" not in js and "const CYAN = '#22d3ee'" in js
    assert "className = 'bb framed'" in js  # the questions sit inside the bracket


def test_the_way_in_waits_for_the_first_tap():
    js = builder.source()  # D208
    assert "started = true" in js and "if (!started) t0 = now;" in js and ">SCROLL<" in js


def test_the_film_starts_outside_like_a_drone():
    js = builder.source()  # D210: from above the building, in through the open ground floor
    assert "const DRONE = [[-16, 17, -20]" in js and "the neighbours" in js


def test_the_film_in_3d_carries_three_js_inside_and_keeps_a_fallback():
    js = builder.source()  # D211
    assert js.startswith("let THREE_ = null;\nfunction loadThree()") and "export{" not in js  # no module export left
    assert "WebGLRenderer:" in js and "function film3d(" in js and "const G = film3d(box, cv)" in js
    assert "const P = G ? [] : hallScene()" in js  # the canvas film when WebGL fails
    assert "scramble(q.querySelector('h2'), 450)" in js and "prefers-reduced-motion" in js.split("function scramble(")[1][:200]
    assert (builder.HERE / "vendor" / "three.LICENSE").read_text().startswith("The MIT License")


def test_the_street_side_is_not_asked_the_map_gives_it():
    """D212: no question for the street side; OpenStreetMap answers it."""
    js = (Path(builder.__file__).parent / "builder.js").read_text()
    assert "['street']" not in js and "Tap the side of the street" not in js
    assert "S.street = S.fromMap.street" in js  # D217


def test_inside_or_outside_replaces_the_room_and_where_exactly():
    """D213: the room and "where exactly is the crack" are not asked; inside or outside is, and reaches the answers."""
    js = builder.source()
    assert "['side']" in js and "['room']" not in js and "['nearby']" not in js
    assert "Is the crack inside or outside?" in js and "const SIDES" in js
    for k in ("inside", "outside", "both"):
        assert builder.answers({"side": k})["side"] == k
    assert builder.answers({"side": "<x>"}) == {}
    a = builder.answers({"side": "inside"})  # where exactly stays unasked, so it is asked after the photo
    assert not {"on", "near_opening", "near_joint", "sticking", "water", "sagging"} & set(a)


def test_the_place_on_the_plan_follows_inside_or_outside():
    """D214: outside lands only on the outer walls (not a side that touches), inside only inside the building."""
    js = builder.source()
    assert "nearEdge(x, y, poly, only === 'outside' ? S.touch : [])" in js
    assert "if (only === 'inside' && !inBuilding)" in js
    assert "Only the outside walls can be tapped." in js and "Only the inside of the building can be tapped." in js


def test_the_sides_that_touch_are_not_asked_the_map_gives_them():
    """D217: no question for the sides that touch another building, nor for the street side; OpenStreetMap answers."""
    js = builder.source()
    assert "['touch']" not in js and "Tap the sides that touch another building" not in js
    assert "S.street = S.fromMap.street;" in js and "S.touchSaid = true;" in js


def test_the_way_in_is_the_globe_with_a_location_button():
    """D219: the wall's globe, a white "Share my location" button with a moving arrow, a ring while the phone looks,
    then the flight down to the place; the globe gives way when the map answers."""
    js = builder.source()
    assert "function globeStart(el, h)" in js and "Share my location" in js and "gsnudge" in js
    assert "class=\"gsload\"" in js and ".gs.seeking .gsload{opacity:1}" in js
    assert "map.flyTo({center: [lon, lat]" in js and "setProjection({type: 'globe'})" in js
    assert "GS = globeStart(el," in js and "GS.stop()" in js
    assert "prefers-reduced-motion" in js


def test_a_typed_address_flies_in_from_the_globe_too():
    """D219: the address is typed on the globe; the ring turns while the map looks, then it flies there."""
    js = builder.source()
    assert 'class="gsaddr"' in js and "h.find(t)" in js and "ask('place', {text})" in js
    assert "g.land(r.lat, r.lon, () => placed(r))" in js and "g.say(" in js


def test_the_film_starts_on_a_scroll_or_a_double_tap_then_the_globe():
    """D220: the Second Look film stays, started by a try to scroll or two taps; when it ends, the globe."""
    js = builder.source()
    assert "['wheel', 'touchmove']" in js and "addEventListener('dblclick', go)" in js and "t - lastTap < 450" in js
    assert "Scroll or tap twice" in js and "unhook()" in js


def test_the_views_at_the_top_show_the_real_place_once_the_building_is_on_the_map():
    """D221: an aerial photo in 3D and from above, the resident's building drawn on it in colour; shown only."""
    js = builder.source()
    assert "function geoStage(el)" in js and "GEO.update(S)" in js and "S.formFrom === 'map'" in js
    assert "World_Imagery" in js and "Esri, Maxar, Earthstar Geographics" in js  # the photo's credit is always shown
    assert "S.level === i ? '#e0112b' : '#22d3ee'" in js  # the floor with the crack in red, the others cyan
    assert "geo: S.lat !== null ?" in js and "{geo: null, hole: null," in js  # a drawn shape has no place on the map

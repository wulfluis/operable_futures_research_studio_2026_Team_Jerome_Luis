"""D196 to D198: the wall's map, one world, a globe or flat, a fly-in to the building."""

from app import world_map


def test_points_keep_only_what_the_map_needs():
    raw = [{"number": "3", "lat": "-1.29", "lon": 36.8, "colour": "#e5484d", "tip": "<b>#3</b>", "level": "x"}]
    assert world_map.points(raw) == [{"number": 3, "lat": -1.29, "lon": 36.8, "colour": "#e5484d",
                                      "tip": "<b>#3</b>", "floors": 0}]


def test_one_world_a_globe_or_flat_and_the_fly_in():
    js = world_map._JS
    assert "renderWorldCopies: false" in js            # never two Africas (D196)
    assert "'globe'" in js and "'mercator'" in js  # the 2D / 3D switch (D198)
    assert "fill-extrusion" in js and "pitch: 62" in js  # down into the buildings in 3D (D197)
    assert "_send('picked'" in js                         # the second click opens the crack card

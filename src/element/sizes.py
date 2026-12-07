"""Typical element sizes in mm, for the TEST-only width estimate from photo 2 (D62). Assumption: illustrative sizes
of a common concrete frame, not measured; never used for a level."""
# shape: ((length or width x, depth y, height z), height of its bottom above the floor), all in mm
SIZES = {"column": ((300, 300, 3000), 0), "beam": ((4000, 250, 500), 2500), "wall": ((3000, 200, 3000), 0),
         "slab": ((4000, 4000, 150), 2850)}
MATRIX_TO_SHAPE = {"column": "column", "beam": "beam", "slab": "slab", "load_bearing_wall": "wall",
                   "infill_wall": "wall"}

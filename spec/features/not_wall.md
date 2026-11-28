# What is not the wall (D125)

Status: in code, 28 Nov 2026. Checked by eye on real close-ups only (assumption until measured).

## Why
On a close-up of a facade the crack model also marked roof tiles, a gutter and window edges as cracks (Jerome, 28 Nov). A crack lies on the wall: never on a roof tile, a shutter, a window, a door, a gutter, a pipe, a cable or a railing.

## Rule
- SAM 3.1 is asked on every usable close-up for: roof tiles, window, window shutter, door, gutter, pipe, railing (not "cable": SAM called a drawn crack a cable) (`src/quality/not_wall.py`).
- An answer counts from a score of 0.5, and only when it covers at most 60 % of the photo (more is the wall itself read wrong). Illustrative until calibrated.
- The crack model's marks inside these areas are dropped before the crack is decided, as for the bank card; SAM's crack extension (D91) does not grow into them either.
- A crack next to a window or a door stays: only the object itself is left out.
- Without SAM 3.1 on the laptop nothing changes.

## Tests
`tests/test_not_wall.py`: answers under the score, over the share or with another word are not used; the mask is the union of the rest.

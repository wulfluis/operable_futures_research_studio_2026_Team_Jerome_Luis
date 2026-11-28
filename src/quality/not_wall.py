"""What is not the wall on a close-up (D125): roof tiles, windows, shutters, doors, gutters, pipes, railings (not cables: SAM reads a thin crack as a cable).
SAM 3.1 outlines them and the crack model's marks inside them are dropped, as for the bank card: a crack lies on
the wall, never on a roof tile or a shutter (a crack next to a window stays: only the window itself is left out).
Words and threshold illustrative until calibrated; checked by eye on real close-ups on 28 Nov (assumption).
Spec: spec/features/not_wall.md."""

from __future__ import annotations

import numpy as np
from PIL import Image

PROMPTS = ["roof tiles", "window", "window shutter", "door", "gutter", "pipe", "railing"]  # not "cable": a thin crack reads as one
MIN_SCORE = 0.5
MAX_SHARE = 0.6  # a mask over most of the photo is the wall itself read wrong: not used
SIDE = 1024  # px, the photo's long side for SAM


def combine(sam_out: list, shape: tuple[int, int]) -> np.ndarray:
    """One mask of everything that is not the wall, from SAM's (word, mask, score) answers."""
    out = np.zeros(shape, bool)
    for word, m, s in sam_out:
        if word in PROMPTS and s >= MIN_SCORE and m.shape == shape and m.mean() <= MAX_SHARE:
            out |= m
    return out


def find(photo: Image.Image, size: tuple[int, int]) -> np.ndarray | None:
    """The not-wall mask at `size` (width, height); None when SAM 3.1 is not on this laptop or fails."""
    try:
        from element.parts import sam_segmenter, shared_predictor
        p = shared_predictor()
        if p is None:
            return None
        im = photo.convert("RGB")
        k = min(1.0, SIDE / max(im.size))
        small = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.BILINEAR) if k < 1 else im
        rgb = np.asarray(small)
        m = combine(sam_segmenter(p, PROMPTS)(rgb), rgb.shape[:2])
        return np.asarray(Image.fromarray(m.astype(np.uint8) * 255).resize(size, Image.NEAREST)) > 0
    except Exception:  # noqa: BLE001  never stops the answer
        return None

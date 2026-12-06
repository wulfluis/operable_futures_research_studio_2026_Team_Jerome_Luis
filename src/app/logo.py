"""The Second Look word mark, as on the cover of the midterm deck: the two O's of "Look" are scan frames, side by side
(D38). Since 12 Nov (D76): nothing moves. Since 18 Nov (D82): one O in white, one in the scan cyan, on the dark
concrete page. Since 3 Dec (D177): a still crack, in the app's crack magenta, inside the second frame.
Since 6 Dec (D193): the frames are a small o's height, not a capital's. Spec: spec/features/class_demo.md."""

import html

FRAME = "M5 18 L5 5 L18 5 M32 5 L45 5 L45 18 M45 32 L45 45 L32 45 M18 45 L5 45 L5 32"  # four corners of a scan frame
GREY, INK = "#22d3ee", "#eef1f5"  # GREY is the second frame: the scan cyan since D82
CRACK = "M17 11 L22 19 L19 24 L27 31 L25 36 L33 41"  # D177: the crack in the second frame, drawn, not a real one
MAGENTA = "#ff2d95"  # the crack colour of the app (segmentation.predict.RED, D161)

# Sizes in em of the title (264 x 136 px mark). D193 (6 Dec): the frames span a small o's height, no longer the
# capital height, so "Look" reads as a word; same proportions, on the baseline.
LOGO_CSS = f"""
.logo-oo {{ display: inline-block; width: 1.1em; height: 0.567em; vertical-align: -0.02em; margin: 0 0.02em 0 0.03em; }}
.logo-oo .oo-frame {{ fill: none; stroke-width: 10; }}  /* the letters' own weight: one font across the name */
.logo-oo .oo-a {{ transform: translate(13px, 10px) scale(2.28); }}
.logo-oo .oo-b {{ transform: translate(139px, 10px) scale(2.28); }}
.logo-oo .oo-crack {{ fill: none; stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; }}
"""


def logo_oo() -> str:
    """The two O's: one in white, one in cyan, side by side; a crack in the second (D177)."""
    return (f'<svg class="logo-oo" viewBox="0 0 264 136" aria-hidden="true">'
            f'<g class="oo-b"><path class="oo-frame" stroke="{INK}" d="{FRAME}"/>'
            f'<path class="oo-crack" stroke="{MAGENTA}" d="{CRACK}"/></g>'
            f'<g class="oo-a"><path class="oo-frame" stroke="{GREY}" d="{FRAME}"/></g></svg>')


def logo_title(name: str = "Second Look") -> str:
    """The name with its last "oo" replaced by the mark; screen readers get the plain name."""
    head, oo, tail = name.rpartition("oo")
    if not oo:
        return html.escape(name)
    return (f'<span class="logo" role="img" aria-label="{html.escape(name)}">'
            f'{html.escape(head)}{logo_oo()}{html.escape(tail)}</span>')


def favicon(size: int = 64):
    """D161: the browser tab's icon: one scan frame of the mark, cyan on the dark page, as a PIL image."""
    from PIL import Image, ImageDraw
    k = size / 50
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, size - 1, size - 1), radius=int(12 * k), fill=(11, 13, 17, 255))
    w = max(2, int(5 * k))
    for path in FRAME.split("M")[1:]:  # each corner: three points
        pts = [tuple(float(v) * k for v in p.split()) for p in path.replace("L", ",").split(",")]
        d.line(pts, fill=(34, 211, 238, 255), width=w, joint="curve")
    return im

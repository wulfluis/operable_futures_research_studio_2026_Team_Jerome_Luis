"""The wait on the phone (D161): the resident's own photo with a scan line and the steps the app goes through, in its
order, instead of a bare spinner. The steps light up on a timer: they show what the app does, not how far it got, so no
step claims to be finished; the last one stays lit until the answer replaces the whole panel."""

from __future__ import annotations

import base64
import html
import io

STEP_S = 1.6  # seconds between two steps lighting up

CSS = """
.sl-wait{position:relative;border:1px solid rgba(255,255,255,.12);border-radius:20px;overflow:hidden;
 background:#0e1116;color:#eef1f5;margin:6px 0 14px}
.sl-wait .ph{position:relative;height:220px;background:#050607;overflow:hidden}
.sl-wait .ph img{width:100%;height:100%;object-fit:cover;opacity:.55;filter:saturate(.6)}
.sl-wait .ph i{position:absolute;left:0;right:0;height:70px;top:-70px;
 background:linear-gradient(rgba(34,211,238,0),rgba(34,211,238,.28));border-bottom:2px solid #22d3ee;
 animation:slscan 2.2s cubic-bezier(.45,0,.55,1) infinite}
@keyframes slscan{to{top:100%}}
.sl-wait ol{list-style:none;margin:0;padding:12px 16px 14px}
.sl-wait li{color:#eef1f5;margin:0;display:flex;gap:10px;align-items:center;padding:5px 0;font-size:16px;opacity:.35;animation:slstep .5s ease forwards}
.sl-wait li b{width:22px;height:22px;border-radius:50%;border:2px solid currentColor;display:inline-flex;align-items:center;
 justify-content:center;font-size:12px;flex:none}
.sl-wait li:last-child b{animation:slpulse 1.2s ease-in-out infinite}
@keyframes slstep{to{opacity:1}}
@keyframes slpulse{50%{box-shadow:0 0 0 6px rgba(34,211,238,.25)}}
.sl-wait p{margin:0;padding:0 16px 14px;font-size:13px;color:#8b95a3}
@media (prefers-reduced-motion: reduce){.sl-wait .ph i{animation:none;top:45%}.sl-wait li{animation:none;opacity:1}}
"""


def thumb(photo: bytes, side: int = 640) -> str | None:
    """A small copy of the resident's photo for the wait, as a data URL; None when it cannot be read here."""
    try:
        from PIL import Image, ImageOps
        im = ImageOps.exif_transpose(Image.open(io.BytesIO(photo))).convert("RGB")
        im.thumbnail((side, side))
        buf = io.BytesIO()
        im.save(buf, "JPEG", quality=70)
        return "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()
    except Exception:  # noqa: BLE001 - the wait is decoration: an unreadable photo is the analysis's to report
        return None


def panel(steps: list[str], photo_url: str | None = None, note: str = "Usually under a minute.") -> str:
    items = "".join(f'<li style="animation-delay:{i * STEP_S:.1f}s"><b>{i + 1}</b>{html.escape(s)}</li>'
                    for i, s in enumerate(steps))
    img = f'<img src="{photo_url}" alt="">' if photo_url else ""
    return (f'<style>{CSS}</style><div class="sl-wait" role="status" aria-live="polite">'
            f'<div class="ph">{img}<i></i></div><ol>{items}</ol><p>{html.escape(note)}</p></div>')


def photo_steps(card: bool) -> list[str]:
    return ["Checking the photo"] + (["Finding the bank card"] if card else []) + ["Tracing the crack"] + (
        ["Measuring its width in mm"] if card else ["Reading its shape"])


ELEMENT_STEPS = ["Checking the photo", "Finding the column, beam or wall", "Finding the crack on it",
                 "Applying the written rules"]

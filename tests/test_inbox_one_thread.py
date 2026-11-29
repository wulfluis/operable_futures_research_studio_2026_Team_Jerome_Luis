"""D131: one inbox thread per folder; a reload's new wall gets the next cases, never a second thread."""

import json

from PIL import Image

from app import inbox


def test_a_second_start_feeds_the_new_wall_not_a_second_thread(tmp_path, monkeypatch):
    seen = []
    monkeypatch.setattr(inbox, "process_case", lambda case, wall, *a: (seen.append(wall), case.rename(
        case.parent.parent / ("done_" + case.name))))
    monkeypatch.setattr(inbox, "POLL_S", 0.05)
    box = tmp_path / "inbox"
    box.mkdir()
    t1 = inbox.start("wall A", None, "cpu", None, None, None, inbox=box)
    t2 = inbox.start("wall B", None, "cpu", None, None, None, inbox=box)
    assert t1 is t2  # one thread
    case = box / "c1"
    case.mkdir()
    Image.new("RGB", (8, 8)).save(case / "crack.jpg")
    (case / "case.json").write_text(json.dumps({}), encoding="utf-8")
    import time
    for _ in range(100):
        if seen:
            break
        time.sleep(0.05)
    assert seen == ["wall B"]

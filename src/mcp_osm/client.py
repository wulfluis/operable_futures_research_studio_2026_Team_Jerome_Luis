"""The app as an MCP client of our own map server (spec/features/building_builder.md): one call, never raises."""

from __future__ import annotations

import asyncio
import json
import threading


async def _ask(tool: str, arguments: dict) -> dict:
    from mcp import Client

    from mcp_osm.server import server
    async with Client(server) as c:
        r = await c.call_tool(tool, arguments)
    if r.is_error:
        return {"found": False, "reason": "unavailable"}
    return json.loads(r.content[0].text)


def call(tool: str, timeout: float = 45, **arguments) -> dict:
    """The tool's answer. In its own thread: the page may already run an event loop."""
    box: dict = {}

    def run():
        try:
            box["r"] = asyncio.run(asyncio.wait_for(_ask(tool, arguments), timeout))
        except Exception:  # noqa: BLE001  the map is context: the app goes on without it
            box["r"] = {"found": False, "reason": "unavailable"}

    t = threading.Thread(target=run, daemon=True)
    t.start()
    t.join(timeout + 2)
    return box.get("r") or {"found": False, "reason": "unavailable"}

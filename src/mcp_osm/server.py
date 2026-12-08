"""MCP server: building facts from OpenStreetMap for the building case. Spec: spec/features/mcp_building_data.md.

Run it over stdio (any MCP client can start it):
    py src/mcp_osm/server.py
"""

import sys
from pathlib import Path

from mcp.server.mcpserver import MCPServer

if __package__ in (None, ""):
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from mcp_osm import osm, seismic

server = MCPServer(
    "second-look-osm",
    instructions=("Facts about the building at a place, from OpenStreetMap. The facts are context only: they never "
                  "lower a level and they are suggestions for a field worker to confirm. Fields that are not known "
                  "are listed under 'unknown'."))


@server.tool()
def building_at(lat: float, lon: float, radius_m: int = osm.RADIUS_DEFAULT) -> dict:
    """The building at a latitude and longitude: storeys, year built, type, material, height and footprint area.

    Only checked fields are returned (no names, addresses or free text). radius_m is how far to look, 1 to 200 m.
    found is false when there is no building in range or the source is unavailable (see reason)."""
    return osm.building_at(lat, lon, radius_m)


@server.tool()
def buildings_near(lat: float, lon: float, radius_m: int = 50) -> dict:
    """The building outlines around a place, in metres from it, with storeys and year when mapped. Numbers only."""
    return osm.buildings_near(lat, lon, radius_m)


@server.tool()
def country_at(lat: float, lon: float) -> dict:
    """The country of a place, as its two-letter ISO code only (D172)."""
    return osm.country_at(lat, lon)


@server.tool()
def around_features(lat: float, lon: float, radius_m: int = osm.AROUND_RADIUS_M) -> dict:
    """Streets, water, railways, land uses and trees around a place, in metres from it, as kinds only (D181)."""
    return osm.around_features(lat, lon, radius_m)


@server.tool()
def seismic_hazard_at(lat: float, lon: float) -> dict:
    """D215: the earthquake hazard at a place, from the GEM Global Seismic Hazard Map 2023: PGA on rock with a 10%
    chance of being exceeded in 50 years, in g, and a band (low, moderate, high, very high; illustrative)."""
    return seismic.hazard_at(lat, lon)


@server.tool()
def earthquakes_near(lat: float, lon: float, date: str) -> dict:
    """D215: from the USGS catalogue, the earthquake before the date (YYYY-MM-DD) near the place, the aftershocks
    around the date and the earthquakes of M5 or more within 100 km since 1900. Numbers only."""
    return seismic.earthquakes_near(lat, lon, date)


@server.tool()
def find_place(text: str) -> dict:
    """The latitude and longitude of a typed address. The text is not kept and not returned."""
    return osm.find_place(text)


if __name__ == "__main__":
    server.run("stdio")

"""D196: the wall's map with MapLibre GL instead of pydeck: one world, a globe (D198) that turns slowly by itself
and spins by hand, or the flat 2D world from the switch at the bottom right, never zoomed out past the whole globe, CARTO's dark map with grey
continents on a near-black sea and its names (countries, cities, streets as one zooms in). The points glow softly on
and off. D197: a click on a point flies down to it in 3D, among the real buildings (OpenStreetMap heights through
OpenFreeMap), its own building lit in cyan; a second click on the point or that building opens the crack card, and
closing the card flies back to the flat world. The map is drawn in the page itself, not in a
frame: in the component's frame the page has no origin, and MapLibre's workers do not start there (a black map).
The map tiles come from CARTO (OpenStreetMap data); the points are the shared results only, as before."""

from __future__ import annotations

import hashlib
import json

import streamlit.components.v2 as components_v2

STYLE_URL = "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json"
MAPLIBRE = "https://unpkg.com/maplibre-gl@5.6.0/dist/maplibre-gl"

CSS = """
.slmap-root { position: relative; width: 100%; border-radius: 14px; overflow: hidden; background: transparent; }
.slmap-root.flat { background: #090b0e; }
.slmap-root .slmap { position: absolute; inset: 0; }
.slmap-root .slworld { position: absolute; left: 12px; top: 12px; z-index: 3; padding: 7px 12px; border-radius: 3px;
  background: #111418; color: #eef1f5; border: 1px solid rgba(255,255,255,.2); cursor: pointer;
  font: 600 12px/1 ui-monospace, "SF Mono", Menlo, monospace; letter-spacing: .05em; text-transform: uppercase; }
.slmap-root .slworld:hover { border-color: #22d3ee; }
.slmap-root .slproj { position: absolute; right: 12px; bottom: 12px; z-index: 3; display: flex; border-radius: 3px;
  overflow: hidden; border: 1px solid rgba(255,255,255,.2); background: #111418; }
.slmap-root .slproj button { padding: 7px 11px; border: 0; background: transparent; color: #9aa4b1; cursor: pointer;
  font: 600 12px/1 ui-monospace, "SF Mono", Menlo, monospace; letter-spacing: .05em; }
.slmap-root .slproj button[aria-pressed="true"] { background: #22d3ee; color: #061015; }
.slmap-root .pt { width: 14px; height: 14px; border-radius: 50%; border: 2px solid #fff; cursor: pointer;
  box-shadow: 0 0 0 3px rgba(0,0,0,.35), 0 0 10px currentColor; }
.slmap-root .pt::after { content: ""; position: absolute; inset: -9px; border-radius: 50%; background: currentColor;
  opacity: 0; pointer-events: none; animation: slglow 2.6s ease-in-out infinite; animation-delay: var(--d, 0s); }
@keyframes slglow { 0%, 100% { opacity: 0; transform: scale(.55); } 50% { opacity: .38; transform: scale(1.25); } }
@media (prefers-reduced-motion: reduce) { .slmap-root .pt::after { animation: none; } }
.slmap-root .pt:hover { outline: 2px solid rgba(255,255,255,.6); outline-offset: 2px; }
.slmap-root .maplibregl-popup-content { background: #111418; color: #eef1f5; border-radius: 8px; padding: 8px 10px;
  font: 12px/1.45 -apple-system, "Segoe UI", sans-serif; border: 1px solid rgba(255,255,255,.15); }
.slmap-root .maplibregl-popup-tip { display: none; }
.slmap-root .maplibregl-ctrl-attrib { background: rgba(0,0,0,.55) !important; color: #9aa4b1; }
.slmap-root .maplibregl-ctrl-attrib a { color: #22d3ee; }
.slmap-root .maplibregl-ctrl-group { background: #111418 !important; border: 1px solid rgba(255,255,255,.15); }
.slmap-root .maplibregl-ctrl-group button + button { border-top-color: rgba(255,255,255,.15) !important; }
.slmap-root .maplibregl-ctrl-group button .maplibregl-ctrl-icon { filter: invert(1); }
"""

_JS = """
const LIB = '__LIB__', STYLE = '__STYLE__', CSS = __CSS__;
function loadLib() {
  if (window.maplibregl) return Promise.resolve();
  if (!window.__slMapLib) window.__slMapLib = new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = LIB + '.js'; s.onload = ok; s.onerror = no;
    document.head.appendChild(s); });
  return window.__slMapLib;
}
function colours(map) {  // dark, but every continent clear: grey land on a near-black sea, light borders and names
  map.getStyle().layers.forEach((l) => { try {
    if (l.type === 'background') map.setPaintProperty(l.id, 'background-color', '#262b31');
    else if (l.type === 'fill' && /water|ocean|sea/.test(l.id)) map.setPaintProperty(l.id, 'fill-color', '#090b0e');
    else if (l.type === 'line' && /boundary|admin/.test(l.id)) map.setPaintProperty(l.id, 'line-color', '#5b6470');
    else if (l.type === 'symbol') map.setPaintProperty(l.id, 'text-color', '#aab3bf');
  } catch (e) {} });
}
// D197: real buildings in 3D around the case, from OpenStreetMap (OpenFreeMap's tiles, OpenMapTiles heights)
const BUILDINGS = 'https://tiles.openfreemap.org/planet';
function buildings3d(map) {
  if (map.getSource('ofm')) return;
  map.addSource('ofm', {type: 'vector', url: BUILDINGS});
  map.addLayer({id: 'bld3d', type: 'fill-extrusion', source: 'ofm', 'source-layer': 'building', minzoom: 14,
    paint: {'fill-extrusion-color': '#3a414a', 'fill-extrusion-opacity': 0.92,
            'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 6],
            'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0]}});
  map.addSource('case-bld', {type: 'geojson', data: {type: 'FeatureCollection', features: []}});
  map.addLayer({id: 'case-bld', type: 'fill-extrusion', source: 'case-bld',
    paint: {'fill-extrusion-color': '#22d3ee', 'fill-extrusion-opacity': 0.9,
            'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 8],
            'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0]}});
}
function light(root, p) {  // the case's own building, in cyan, as tall as its floors (3 m each; 1 when not told)
  const m = 7, dy = m / 111320, dx = m / (111320 * Math.cos(p.lat * Math.PI / 180));
  const ring = [[p.lon - dx, p.lat - dy], [p.lon + dx, p.lat - dy], [p.lon + dx, p.lat + dy], [p.lon - dx, p.lat + dy],
                [p.lon - dx, p.lat - dy]];
  root._map.getSource('case-bld').setData({type: 'FeatureCollection', features: [{type: 'Feature',
    geometry: {type: 'Polygon', coordinates: [ring]}, properties: {render_height: 3 * (p.floors || 1)}}]});
}
function focus(root, p) {  // click 1: down into the place, in 3D
  const map = root._map; root._focus = p.number; root.querySelector('.slworld').hidden = false;
  map.getSource('case-bld') && map.getSource('case-bld').setData({type: 'FeatureCollection', features: []});
  map.flyTo({center: [p.lon, p.lat], zoom: 17.6, pitch: 62, bearing: -28, duration: 4200, curve: 1.6, essential: true});
  light(root, p);
}
function worldZoom(el) {  // 3D: the globe a little less tall than the map; 2D: the flat world once across its width
  const root = el.closest ? el.closest('.slmap-root') || el : el;
  return root._flat ? Math.log2(el.clientWidth / 512)
                    : Math.log2(Math.min(el.clientWidth, el.clientHeight) / 512) + GLOBE_FIT;
}
function lowest(el) { const r = el.closest('.slmap-root'); return worldZoom(el) - (r && r._flat ? 0 : 0.3); }
function setProj(root, flat) {  // the 2D / 3D switch, bottom right
  root._flat = flat; root.classList.toggle('flat', flat);
  root.querySelectorAll('.slproj button').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.p === '2d') === flat)));
  const map = root._map; if (!map || !map.isStyleLoaded()) return;
  map.setProjection({type: flat ? 'mercator' : 'globe'});
  const el = root.querySelector('.slmap'); map.setMinZoom(lowest(el));
  if (root._focus == null) map.jumpTo({center: [10, 24], zoom: worldZoom(el), pitch: 0, bearing: 0});
}
const GLOBE_FIT = 0.9;
function world(root) {  // back to the flat world, the whole of it
  const map = root._map; if (!map) return;
  root._focus = null; root.querySelector('.slworld').hidden = true;
  map.getSource('case-bld') && map.getSource('case-bld').setData({type: 'FeatureCollection', features: []});
  map.flyTo({center: [10, 24], zoom: worldZoom(root.querySelector('.slmap')), pitch: 0, bearing: 0,
             duration: 2800, essential: true});
}
function build(root, P) {
  const el = root.querySelector('.slmap');
  const worldZ = () => worldZoom(el);  // the whole globe in the map, never smaller
  let map = root._map;
  if (!map) {
    map = root._map = new maplibregl.Map({container: el, style: STYLE, center: [10, 24], zoom: worldZ(),
      minZoom: lowest(el), maxZoom: 19, maxPitch: 70, renderWorldCopies: false,
      attributionControl: false});
    map.addControl(new maplibregl.AttributionControl({compact: true}), 'bottom-left');
    map.addControl(new maplibregl.NavigationControl({showCompass: false}), 'top-right');
    new ResizeObserver(() => { map.resize(); map.setMinZoom(lowest(el)); }).observe(el);
    map.on('style.load', () => { map.setProjection({type: root._flat ? 'mercator' : 'globe'}); colours(map); buildings3d(map); });
    root.querySelectorAll('.slproj button').forEach((b) => { b.onclick = () => setProj(root, b.dataset.p === '2d'); });
    // the globe does not always redraw by itself when its tiles arrive (a blank globe): ask for it
    map.on('sourcedata', (e) => { if (e.tile || e.isSourceLoaded) map.triggerRepaint(); });
    map.on('click', 'case-bld', () => { if (root._focus != null && root._send) root._send('picked', root._focus); });
    map.on('mouseenter', 'case-bld', () => { map.getCanvas().style.cursor = 'pointer'; });
    map.on('mouseleave', 'case-bld', () => { map.getCanvas().style.cursor = ''; });
    root.querySelector('.slworld').onclick = () => world(root);
    root._pop = new maplibregl.Popup({closeButton: false, closeOnClick: false, offset: 14});
    // the globe turns slowly by itself while nobody touches it and no place is open; any touch stops it a while
    let still = 0;
    ['mousedown', 'touchstart', 'wheel', 'dragstart'].forEach((ev) => map.on(ev, () => { still = performance.now(); }));
    const calm = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frames = 0;
    const spin = () => {
      if (calm && !root._flat && root._focus == null && !map.isMoving() && performance.now() - still > 4000
          && map.getZoom() < worldZ() + 0.6) {
        const c = map.getCenter(); map.setCenter([c.lng + 0.04, c.lat]);
      }
      if (++frames % 30 === 0 && map.getZoom() < worldZ() + 2) map.triggerRepaint();  // see 'sourcedata' above
      requestAnimationFrame(spin);
    };
    requestAnimationFrame(spin);
  }
  (root._marks || []).forEach((m) => m.remove());
  root._marks = P.map((p, i) => {
    const d = document.createElement('div'); d.className = 'pt';
    d.style.background = p.colour; d.style.color = p.colour; d.style.setProperty('--d', (i * 0.37 % 2.6) + 's');
    d.onmouseenter = () => root._pop.setLngLat([p.lon, p.lat]).setHTML(p.tip).addTo(map);
    d.onmouseleave = () => root._pop.remove();
    d.onclick = (e) => { e.stopPropagation(); root._pop.remove();  // click 1: fly down in 3D; click 2: the crack card
      if (root._focus === p.number) { if (root._send) root._send('picked', p.number); } else focus(root, p); };
    return new maplibregl.Marker({element: d}).setLngLat([p.lon, p.lat]).addTo(map);
  });
}
export default function (component) {
  const { data, parentElement, setTriggerValue } = component;
  let root = parentElement.querySelector('.slmap-root');
  if (!root) {  // the parent is a shadow root: build with elements, not HTML strings
    const link = document.createElement('link'); link.rel = 'stylesheet'; link.href = LIB + '.css';
    const style = document.createElement('style'); style.textContent = CSS;
    root = document.createElement('div'); root.className = 'slmap-root'; root.setAttribute('role', 'region');
    root.setAttribute('aria-label', 'Map of the shared places');
    root.innerHTML = '<div class="slmap"></div><button class="slworld" type="button" hidden>&larr; World</button>'
      + '<div class="slproj" role="group" aria-label="Map view"><button type="button" data-p="2d" aria-pressed="false">2D</button>'
      + '<button type="button" data-p="3d" aria-pressed="true">3D</button></div>';
    root._flat = false;
    parentElement.appendChild(link); parentElement.appendChild(style); parentElement.appendChild(root);
  }
  root.style.height = data.height + 'px';
  root._send = setTriggerValue;
  const go = () => {
    if (root.dataset.key !== data.key) { root.dataset.key = data.key; build(root, data.points); }
    if (root._open && !data.open) world(root);  // the crack card closed: back to the flat world
    root._open = data.open || null;
  };
  loadLib().then(go);
}
"""
_component = None


def points(raw: list[dict]) -> list[dict]:
    """number, lat, lon, colour (hex), tip (HTML, already escaped)."""
    return [{"number": int(p["number"]), "lat": float(p["lat"]), "lon": float(p["lon"]), "colour": str(p["colour"]),
             "tip": str(p["tip"]), "floors": int(p.get("floors") or 0)} for p in raw]


def show(raw: list[dict], key: str, height: int, open_item: int | None = None) -> int | None:
    """The map; returns the number of the point just clicked, else None."""
    global _component
    if _component is None:
        js = _JS.replace("__LIB__", MAPLIBRE).replace("__STYLE__", STYLE_URL).replace("__CSS__", json.dumps(CSS))
        _component = components_v2.component("sl_world_map", js=js)
    pts = points(raw)
    r = _component(data={"points": pts, "key": hashlib.sha1(json.dumps(pts).encode()).hexdigest()[:16],
                         "height": height, "open": open_item}, key=key, on_picked_change=lambda: None)
    picked = getattr(r, "picked", None) if r is not None else None
    return int(picked) if isinstance(picked, (int, float)) else None

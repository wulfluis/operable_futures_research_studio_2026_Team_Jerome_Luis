# Feature: the building, drawn tap by tap (third trial)

Status: trial, 30 Nov 2026 (D147 to D149), on its own link (`/?build`), to decide on. The normal phone page is unchanged.

## Purpose
After the meeting with the engineer: a crack photo alone does not say which building and floor it is on, nor what is around it. The resident taps drawings, types nothing (a typed address is optional), and the place and the building appear, down to the floor. The element and the crack are never asked: the photos show them.

## The chain (`src/app/builder.js`), in five chapters
1. City: the phone's place, a typed address, or skip; then tap your building on the map (real outlines), or choose one of eight shapes.
2. Around: the street side and the sides that touch another building are not asked; both come from OpenStreetMap (D212, D217). What is around (14: river, hill, steep edge, big road, train, building site, trees, broken pipe, close homes, empty land, factory, holding wall, water after rain, filled ground) and on which side each one is; the sides that touch another building and how high it is; the land (5); the ground (6).
3. Building: what it is (16, with a mall); one building or parts together (6); its age; the floors above (up to 30) and underground (up to 6); what is on each floor; a floor higher than the others; floors built later; the bottom; how it goes up; the roof (6); what carries it; the stairs; what it has (10); what happened to it (8); how it is now (8).
4. Floor: the floor with the crack; inside or outside (D213, instead of the kind of room), which limits where the crack can be tapped on the plan (D214); the posts the resident sees, on the plan; the place of the crack on the plan.
5. Photo: one 3D model with every answer in it, to turn, and one list of the answers under it (Place, Building, The crack; D176), then the photo. "From the photos" under The crack is completed from the photos (`builder.crack_card`): the app's own element and the type its written rules read.

Enrique's questions (D158): the kind of building, who built it, the front and side in steps, the people, what is around the stairs or lift, the earthquake's shaking (after an earthquake), what the cracked part is made of, other cracks. Spec: `spec/features/engineer_reading.md`.

The stairs (D156): a tap places them; then a round handle at their corner, or two sliders ("Wider", "Longer"), makes them wider or longer, from 0.12 to 1.6 times the building's radius (not to scale, like the rest of the drawing). Another tap moves them and keeps their size. The 3D model, the plan and the engineer's page draw them at that size; the size is context only and moves no level.

## The short path after the review of 3 Dec 2026 (D172)
Since D178 not in use: every question is asked, from the first one, with no choice (the short path stays in the code).
The short path asks, in this order (the number is the one on the screen):
1. Where is the building: the phone's place or an address; then the building seen from above, on an aerial photo with the map's outlines on top. The outline under the point, or the nearest within 15 m, is chosen already: the resident confirms it or taps another (`src/app/aerial.py`; Google's satellite view with `GOOGLE_MAPS_API_KEY`, else Esri World Imagery [133]). The photo stays on the phone and never reaches the wall. Which building and the street side are not asked: the photo from above shows them.
2. Which one looks most like your building (kind). Photos in place of drawings where `src/app/photos/credits.json` has a licensed one; the drawing until then.
3. The floors: from the map (its storeys, else its height over 3 m per floor, an assumption, illustrative until calibrated); asked only when the map has neither.
4. About how many homes or flats are in the building (1, 2 to 5, 6 to 20, 21 to 50, more than 50). The people are the range's upper end times the country's average household size (UN DESA 2022 [132], latest survey per country; the country from OpenStreetMap's reverse search, its two-letter code only), `src/app/household.py`. The estimate may raise the people answer the consequence rule reads (D168), never lower what the resident said; no country or no survey means no estimate.
5. What carries it (frame). Photos as in 2.
6. How many stairs (none, one, two, three or more).
7. What happened to it (the truck example is gone), 8. the earthquake's shaking (only after an earthquake), 9. how it is now.
10. Where is the crack: its floor.
11. What the cracked part is made of.
D174 (second review, 3 Dec): the homes and the stairs are typed as numbers; "What carries it" has a real photo for each answer; the floors are an architect's elevation, and floors can be added on "Where is the crack?"; "What happened" and "How it is now" are elevations of one building; "What the cracked part is made of" left the short path. The short path is now: where (with the view from above), kind, floors (only when the map has none), homes, what carries it, stairs, what happened, the shaking (after an earthquake), how it is now, where is the crack.
Then the chain of cards and the photo. Not on the short path any more, still under "Tell us more": who built it, the street side, the room, the part, where the crack starts, other cracks, near the crack, since then, the posts, the place on the plan, where the stairs are. Part, start, near and since are asked after the photo when not reached (D169).

Chapters 2 and 3 can be skipped. A transparent 3D model that turns and the plan of the floor stay on top. Every screen has "I don't know" or a way past, Back, and a button that reads it aloud (English only).

## Around, from the map (D181)
After the building is confirmed, the street side, the sides that touch another building and what is around are read from OpenStreetMap with written rules (`src/app/around.py`, distances illustrative until calibrated) and marked on those questions for the resident to confirm or change. What the map said is kept beside the answer (`from_map`); the engineer sees whether the resident kept it. Context only: it never lowers a level.

## The drawings (`src/app/builder_art.js`)
Ours, drawn in code, filled, in the app's own look: its font, its cards and its colours, light by default (D202) and dark when the page is dark (one table, `DARK`, turns each drawing dark). Light blue is what can be tapped, red is the crack. Two practitioners' pages the team looked at ([115], [116]) cite no studies (the second names ACI 224R once): nothing from them is used in the rules.

Since D163 the drawings are technical line drawings: thin lines, the ground as a section with its earth hatch, scale figures, "yours" in a light scan cyan, muted colours; red only for cracks.

## The engineer's page (`src/app/building_view.py`, `builder_case.js`, D151)
When a result with a drawn building is shared, the case's window on the wall starts with it, before the photo's details: five steps in words (city, around, building, floor, element and crack from the photos); the 3D to turn and the crack's floor from above; a cut through the floors (uses in colour, the crack's floor in red, floors built later or higher written beside); what is around, with north when the outline is from the map; the signs the resident told, as pictures; the rest in pictures; and what is not known, to ask. The wall's rows and cards get one line ("Mall · 6 floors + 2 underground · crack on underground -1"). It is kept in memory beside the result, as the photos, and gone when the app stops. Everything from the phone is checked field by field (`for_engineers`); the signs are listed without a ranking and move no level.

## Population C and the real-cases wall (D152)
`src/app/simulate_c.py` sends the team's card photos measured in mm, each at a real map building chosen by the team on another continent, with the building's answers filled by the team and a made-up knock. On the wall each is marked DEMO PLACE, its building page says the answers were filled by the team, and its knock can be heard with the written guess (hollow, solid or not clear: `questions.knock_guess`, illustrative until calibrated). `&set=real` in the wall link keeps the real cases only; the countries of the places are listed under the map. No level changes: the place, the filled answers and the knock are shown only.

## Rules
- It asks what people see, not what it is called. Wording and drawings are our guess (assumption) until tested with residents and the engineer.
- Not to scale: the size is asked only in steps (D158), never measured. Posts are drawn only where the resident tapped them. Balconies, the roof and what stands on it, the upper floors' size, a higher floor, the building next door and the posts of an open ground floor are signs, not measures. A map outline is simplified so that one tap takes a whole side.
- It adds context and never lowers a level. "A floor was added" counts as that answer already does (D120); the floor, the floors above it and inside or outside are the app's own answers. Everything else (around, ground, use, what happened, how it is now) goes to the engineer only and is not used by the risk matrix. Whether leaning, sinking or digging should raise a level is a question for the engineer.
- A question passed with "I don't know" is kept as not known, never as no.
- Each answer says where it comes from where it matters: the map, the phone, the resident, or not known.
- The map answers through our MCP server (`src/mcp_osm/`, tools `buildings_near` and `find_place`, called by `src/mcp_osm/client.py`): numbers only, no names or addresses. The typed text goes to OpenStreetMap's search service, is not kept and not returned; the page says so first. A failing map never blocks: the shapes remain.
- The place, and the neighbours' outlines, reach the engineers only when the resident also ticks both share boxes (rule 9).

## Not yet
Keeping the drawing after the app stops; what is around read from the map itself (roads, water, slopes); other languages; the free address search allows one search a second, fine for a class only. The whole chain is long (about 30 screens); which ones to cut is to decide with residents and the engineer.

## Try it
`py -m streamlit run src/app/second_look.py`, then `http://localhost:8501/?build`. On a phone, the phone's place needs an https link (`py src/app/launch.py`, then add `/?build`); without it, the address or the shapes do.

## Tests
`tests/test_builder.py`, `tests/test_mcp_osm.py`.

D169 (3 Dec 2026): four more steps in the floor chapter, on the short path: what the crack is on, where it starts, what is near it (tap all), and what happened since (tap all). These are the questions that came after the photo, now asked once, as pictures. See `spec/features/questions.md`.

D170 (3 Dec 2026): the look of sui.io. The drawings pass through `wire()` as line work; the building types, frames and stairs are isometric (`ISOKINDS`, `ISOFRAMES`, `ISOCORES`); the questions are numbered boxes in mono.
Also isometric (3 Dec 2026): what happened, how it is now, the shaking, who built it, and the crack questions as a room corner in 3D with the element in question in cyan (`ISOPAST`, `ISOSTATES`, `ISOSHAKES`, `ISOBUILDERS`, `ISOPARTS`, `ISOSTARTS`, `ISONEARBY`).

## The way in: to the crack (D207 to D211)
Before the first question, the phone shows a short drawn film in the direction of basement.studio (dark, large type, grain), in the app's own cyan. A hall of a concrete frame (columns, beams, a slab, infill walls with open bays) has one white crack in the far wall: the crack of the logo, the same shape (`logo.CRACK`). The hall stands still with "TAP" until the resident taps (D208). Then, in about 14 s: like a drone, the camera starts above the building at a slant (a three-storey concrete frame with infill walls and windows, its neighbours, the street), drawn in the same grey way as the hall, flies down into the open ground floor and on, close to the crack (D210); the crack glows cyan; the logo's scan bracket (`logo.FRAME`) closes around it; the name "Second Look" appears under it; everything falls away and the bracket opens out to the card, and the questions appear inside it. The bracket's four corners stay around the questions. The film says it is a drawing, not the resident's building. It plays once per session and only at the start (no answers yet); a second tap or "Skip →" ends it; with "reduce motion" it never plays. It makes no answer and moves no level. In 3D with Three.js since D211, after igloo.inc: a cold night, pale concrete, moonlight and soft shadows, thin bright edges, fog and floating dust; the canvas drawing stays as the fallback when WebGL fails. The texts settle from random letters, as does each question title; answers are numbered (01, 02…) and fade in one after another. Code: `src/app/builder_three.js` (the 3D film, the settling letters), `src/app/builder_intro.js` (the timing, the bracket, the canvas fallback), the library in `src/app/vendor/`, all joined by `builder.source()`.

D219 (8 Dec 2026): "Are some posts short?" and "How strong was the earthquake where you were?" are deleted (page, flow, pictures `SHORTS`, `SHAKES`, `ISOSHAKES`); the earthquake at the place and date comes from the USGS catalogue (D215). "I don't know" is kept by name in `S.dunno` and sent as `dunno`, so the score (`spec/features/score_matrix.md`) can read it at its best and worst case.

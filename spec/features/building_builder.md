# Feature: the building, drawn tap by tap (third trial)

Status: trial, 30 Nov 2026 (D147 to D149), on its own link (`/?build`), to decide on. The normal phone page is unchanged.

## Purpose
After the meeting with the engineer: a crack photo alone does not say which building and floor it is on, nor what is around it. The resident taps drawings, types nothing (a typed address is optional), and the place and the building appear, down to the floor. The element and the crack are never asked: the photos show them.

## The chain (`src/app/builder.js`), in five chapters
1. City: the phone's place, a typed address, or skip; then tap your building on the map (real outlines), or choose one of eight shapes.
2. Around: the street side; what is around (14: river, hill, steep edge, big road, train, building site, trees, broken pipe, close homes, empty land, factory, holding wall, water after rain, filled ground) and on which side each one is; the sides that touch another building and how high it is; the land (5); the ground (6).
3. Building: what it is (16, with a mall); one building or parts together (6); its age; the floors above (up to 30) and underground (up to 6); what is on each floor; a floor higher than the others; floors built later; the bottom; how it goes up; the roof (6); what carries it; the stairs; what it has (10); what happened to it (8); how it is now (8).
4. Floor: the floor with the crack; the kind of room (13); the posts the resident sees, on the plan; the place of the crack on the plan.
5. Photo: the chain of cards, then the photo. The last card, "Element and crack", is completed from the photos (`builder.crack_card`): the app's own element and the type its written rules read.

Chapters 2 and 3 can be skipped. A transparent 3D model that turns and the plan of the floor stay on top. Every screen has "I don't know" or a way past, Back, and a button that reads it aloud (English only).

## The drawings (`src/app/builder_art.js`)
Ours, drawn in code, filled, in the app's own look: its font, its cards and its colours, dark by default and light when the page is light (one table, `DARK`, turns each drawing dark). Light blue is what can be tapped, red is the crack. Two practitioners' pages the team looked at ([115], [116]) cite no studies (the second names ACI 224R once): nothing from them is used in the rules.

## The engineer's page (`src/app/building_view.py`, `builder_case.js`, D151)
When a result with a drawn building is shared, the case's window on the wall starts with it, before the photo's details: five steps in words (city, around, building, floor, element and crack from the photos); the 3D to turn and the crack's floor from above; a cut through the floors (uses in colour, the crack's floor in red, floors built later or higher written beside); what is around, with north when the outline is from the map; the signs the resident told, as pictures; the rest in pictures; and what is not known, to ask. The wall's rows and cards get one line ("Mall · 6 floors + 2 underground · crack on underground -1"). It is kept in memory beside the result, as the photos, and gone when the app stops. Everything from the phone is checked field by field (`for_engineers`); the signs are listed without a ranking and move no level.

## Population C and the real-cases wall (D152)
`src/app/simulate_c.py` sends the team's card photos measured in mm, each at a real map building chosen by the team on another continent, with the building's answers filled by the team and a made-up knock. On the wall each is marked DEMO PLACE, its building page says the answers were filled by the team, and its knock can be heard with the written guess (hollow, solid or not clear: `questions.knock_guess`, illustrative until calibrated). `&set=real` in the wall link keeps the real cases only; the countries of the places are listed under the map. No level changes: the place, the filled answers and the knock are shown only.

## Rules
- It asks what people see, not what it is called. Wording and drawings are our guess (assumption) until tested with residents and the engineer.
- Not to scale: no size is asked. Posts are drawn only where the resident tapped them. Balconies, the roof and what stands on it, the upper floors' size, a higher floor, the building next door and the posts of an open ground floor are signs, not measures. A map outline is simplified so that one tap takes a whole side.
- It adds context and never lowers a level. "A floor was added" counts as that answer already does (D120); the floor, the floors above it and inside or outside are the app's own answers. Everything else (around, ground, use, what happened, how it is now) goes to the engineer only and is not used by the risk matrix. Whether leaning, sinking or digging should raise a level is a question for the engineer.
- A question passed with "I don't know" is kept as not known, never as no.
- Each card says where it comes from: the map, the phone, the resident, or not known.
- The map answers through our MCP server (`src/mcp_osm/`, tools `buildings_near` and `find_place`, called by `src/mcp_osm/client.py`): numbers only, no names or addresses. The typed text goes to OpenStreetMap's search service, is not kept and not returned; the page says so first. A failing map never blocks: the shapes remain.
- The place, and the neighbours' outlines, reach the engineers only when the resident also ticks both share boxes (rule 9).

## Not yet
Keeping the drawing after the app stops; what is around read from the map itself (roads, water, slopes); other languages; the free address search allows one search a second, fine for a class only. The whole chain is long (about 30 screens); which ones to cut is to decide with residents and the engineer.

## Try it
`py -m streamlit run src/app/second_look.py`, then `http://localhost:8501/?build`. On a phone, the phone's place needs an https link (`py src/app/launch.py`, then add `/?build`); without it, the address or the shapes do.

## Tests
`tests/test_builder.py`, `tests/test_mcp_osm.py`.

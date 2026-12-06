# EMS-98: what we read and what it backs (D164, D165, D167)

**Document:** source [119] in `docs/sources.md`: Grünthal G. (ed.), *European Macroseismic Scale 1998*, Cahiers du Centre Européen de Géodynamique et de Séismologie 15, Luxembourg, 1998.

**Copy read:** https://sid.ipe.muni.cz/ems-98_eng.pdf, read on 3 Dec 2026.
- SHA-256 of the copy: 9362b6bebfc95aa22ba854f1653a982f734d5f83c511ccaad00d6360ca4283ed.
- The PDF's text was taken from its compressed streams with a short script. Page numbers are the document's own.
- Only the two damage classifications were read closely. The vulnerability table (section 1.2.1) and the intensity degrees are still to read.

## Quoted: classification of damage to buildings of reinforced concrete (p. 16)
- **Grade 1: negligible to slight damage** (no structural damage, slight non-structural damage):
  - "Fine cracks in plaster over frame members or in walls at the base."
  - "Fine cracks in partitions and infills."
- **Grade 2: moderate damage** (slight structural damage, moderate non-structural damage):
  - "Cracks in columns and beams of frames and in structural walls."
  - "Cracks in partition and infill walls; fall of brittle cladding and plaster."
- **Grade 3: substantial to heavy damage** (moderate structural damage, heavy non-structural damage):
  - "Cracks in columns and beam column joints of frames at the base and at joints of coupled walls."
  - "Spalling of conrete cover, buckling of reinforced rods" (spelling as in the source).
  - "Large cracks in partition and infill walls, failure of individual infill panels."
- **Grade 4: very heavy damage**:
  - "Large cracks in structural elements with compression failure of concrete and fracture of rebars; bond failure of beam reinforced bars; tilting of columns."
- **Grade 5: destruction**.

## Quoted: classification of damage to masonry buildings (p. 15)
- **Grade 1:** "Hair-line cracks in very few walls."
- **Grade 2:** "Cracks in many walls."
- **Grade 3:** "Large and extensive cracks in most walls", with the "failure of individual non-structural elements (partitions, gable walls)".

## What it backs in our rules
- **D164, the element first.** EMS-98 makes the same split Enrique made. Cracks in columns, beams and structural walls are already *structural* damage (grade 2). Fine cracks in partitions and infills are *non-structural* (grade 1). This backs "a main element at least Category 2" and "a partition lower".
  - The size of the step (one level) is our assumption.
  - EMS-98 grades describe damage to a whole building after an earthquake, not one crack. It backs the order of the rules, not any number in them.
- **D165, the earthquake risk of a secondary wall.** "Failure of individual infill panels" (grade 3) is why a wall that carries only itself still gets at least Medium in the next earthquake.
- **D167, the crack types.** It names cracks in beam-column joints (grade 3), spalling of the cover and bars showing (grade 3), and compression failure in columns (grade 4). These are the "crush" reading of the flat crack across a column.
- **EMS-98 gives no crack widths.** "Fine", "large" and "hair-line" are words, not mm. The widths by material (D166) therefore stay with BRE [122] (not read) and FEMA 306 [93] (`docs/literature/fema_306.md`).

## Tried and not read on 3 Dec 2026
- **NSET/UNDP Nepal guideline [127]:** the PDF is scanned images with no text layer. It needs OCR first.
- **FEMA 306 again [93]:** the NIST scan is larger than the fetch limit (10 MB). Our notes of 11 Nov 2026 stay the reading (`docs/literature/fema_306.md`).

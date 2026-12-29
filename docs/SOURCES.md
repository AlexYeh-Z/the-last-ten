# Sources and evidence boundaries

The empirical material comes from published patent examples. These are inventor-reported tests, with differing devices, protocols and reporting precision. They offer measured contrasts, event definitions and counterexamples. No independent replication is implied. Each local table is a small transcription of numerical facts with renamed fields. The diagrams, calculations and proposed fixtures are original.

## Measurements we used

### A. Film packs

[US 11,464,370 B2, Table 1 and test method](https://patents.justia.com/patent/11464370) · [Printed table, PDF pages 15 and 16](https://patentimages.storage.googleapis.com/c7/d6/9a/bd32448b346c0b/US11464370.pdf#page=15) · [Japanese description of per-ply basis weight](https://patents.google.com/patent/WO2018180622A1/ja) · [Chinese family text](https://patents.google.com/patent/TWI743342B/zh)

- [Selected data](../data/source-film.csv). E1 to E4 and C1 to C4 are the four examples and four comparisons, in that order. Each holds 150 two-ply units. The straight slit has zero nominal width. A slit can open under load.
- Maximum resistance was measured during an upward withdrawal taking 0.4 to 0.6 seconds. Two averages summarize the first five and next five positions. No late peak curve is given. The emergence and lift tests follow dispensing across the stack. The table identifies the first fallback and a lift position. Do not assume later events are individually located.
- Position transcription was checked visually against the printed US table. The C1 first drop is **98**, C3 lift **146**, E2 first drop **130** and C2 first drop **119**. OCR transcriptions can differ. Paper dimensions, basis weight, film thickness and opening geometry vary together. This table cannot identify the isolated effect of a particular opening.

### B. Flat cartons

[US 5,316,177, examples and pop-up failure table](https://patents.google.com/patent/US5316177A/en) · [Alternate text](https://patents.justia.com/patent/5316177) · [European family](https://patents.google.com/patent/EP0577443A1/en)

[Selected data](../data/source-cartons.csv). Seven openings, 60 cartons with 200 interfolded tissues each. The source separates no protrusion from a protrusion under 2 cm. We retain the reported means per carton. They are rounded. Multiplying them by the carton counts does not recover exact event records. The 20 mm target has a historical precedent. Our two-second wait and along-sheet measurement are additional conventions.

### C. Tears

[US 5,415,320, Example 2, Table 2](https://patents.google.com/patent/US5415320A/en) · [European family](https://patents.google.com/patent/EP0644130A1/en)

[Selected data](../data/source-early-tears.csv). The reported means concern the first 20 tissues from 90-count upright cartons at two mills. For a clean descriptive comparison we used the same oval designated “current” in the original and compared the line with the X. In these data, X and cross are distinct designs. The study changes the effective opening as well as the cut. It cannot give a tear rate at the bottom of a flat box.

### D. Multiple delivery

[US 5,118,554, Table 1](https://patents.justia.com/patent/5118554) · [Alternate text](https://www.freepatentsonline.com/5118554.html)

[Selected data](../data/source-towels.csv). Seven tests of 80 interleaved towels. A1 used an adapter and A2 did not. An extra exposed flap and an extra towel leaving are different events. We transfer the distinction only. Towels have different folds and a different outlet orientation. See also [EP 0 953 516 A1](https://patents.google.com/patent/EP0953516) on chaining and fallback in facial tissue boxes.

### E. Edge design

[US 2005/0269344 A1, Table 1, Examples 6, 7, 10 and 11](https://patents.google.com/patent/US20050269344A1/en)

[Selected data](../data/source-edges.csv). A cup-style dispenser test used peak loads over the entire pack, with a change to the averaging denominator for multiple delivery. We interpret the reported force in grams as gram-force. The circle and triangular comparisons keep nominal opening area and cover thickness matched within each shape. They motivate testing a smoother rim. The study does not isolate an end-of-pack hand force in our geometry.

## Mechanism and design precedents

- A [weighted box system](https://patents.google.com/patent/US9414722B2/en) addresses a light carton coming up with the tissue. Our model asks whether the extra mass actually follows the lifted assembly.
- A [clip lift](https://patents.google.com/patent/US5979700A/en) brings the remaining stack closer to the opening. Missed interfolds are another possible reason for fallback. We use a movable, fixed-height shelf so that pressure from a spring is not a hidden variable.
- An [interfolded dispensing panel](https://patents.google.com/patent/US7661552B2/en) discusses the balance between presenting the next sheet and accessing the first one. It supplies no calibration for the force model here.
- Alarcón and colleagues measured [friction in interleaved paper assemblies](https://pubmed.ncbi.nlm.nih.gov/26799027/). Many clamped dry sheets exhibit geometry-dependent interactions. A pop-up handoff has a changing fold and contact area. We do not import a phone-book force law into a tissue pack.

## What is original here

The reverse-index observation windows, static inequalities as applied to the two package geometries, travel budget, alternative load paths, crossed parameter grid, log analysis and printable rails are our own work. The paired research format follows [Poseidon’s Kiss](https://github.com/noclipepe/poseidons-kiss). Methods and the presentation tooling continue the [household studies](../README.md#reproduce). Source Serif 4 is distributed with its [Open Font License](../site/OFL.txt).

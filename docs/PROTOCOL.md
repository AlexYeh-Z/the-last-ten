# A kitchen-table replication

[Print the guide](../output/pdf/the-last-ten.pdf) · [Open the offline lab](https://github.com/AlexYeh-Z/the-last-ten/releases/download/v1.0.0/index.html) · [Trial order](../examples/plan.csv) · [Blank log](../examples/blank.csv)

## Start small

Put a pack on its usual surface. Take one tissue normally. For a second attempt, hold the base down without pressing the top. If the next tip is still inaccessible, look at the handoff. The supported pull is a diagnostic action. Mark it as assisted if logged. The two observations are at different counts, so use the controlled comparison below before drawing conclusions.

Use **dry, interfolded facial tissues**. Count a multi-ply tissue as one set. Separate rigid and flexible formats. Wet wipes, rolls and glued refills can have different release mechanisms. A tissue box placed on top of a loose pad is still free to lift off it.

## Materials and preparation

- A ruler with a visible zero, a scale, a dry flat table, a phone on a fixed support and a clean, dry grip. Take side views of both base edges and the mouth. Keep people and identifying reflections outside the frame.
- Note the empty and loaded mass, tissue dimensions, ply count, table surface, outer dimensions and opening. Photograph the undisturbed interfold. Record scale resolution. If a measurement cannot be made, leave it unknown.
- Pick a practical starting leader length, for example 40 mm, and reproduce it without stretching. Pilot a consistent draw time (for example half a second). Fix the operator, direction, table, hand and initial orientation within each block. Measure pull angle **from vertical** in the same plane, across the short side. Use the page 6 angle guide after checking its 100 mm span.
- Start with a 20 mm minimum free tip. Save the measured lengths so the threshold can be varied later. This is a test convention. A user who needs a longer tab should choose it before comparing outcomes.
- Keep any added weight securely attached to the holder, low and symmetric. Confirm that it rises with the holder. Keep loose pieces away from children. Keep the outlet smooth, use sacrificial paper and stop on a jam. There is no need to cut a commercial package.

## Part I. Change only the pull

Use a vertical pull and a 30° pull toward the same side. Keep the grip centred and the initial tip fixed. Use matched stacks and swap which angle goes first. A four-pair pilot can use vertical first, angled first, angled first, vertical first. Record direction, actual angle, speed and any deviation. Use one condition A with different series IDs for different angles. For example `Straight1` and `Slant1`. Compare paired outcomes using the exported rows. The on-page table pools attempts by format, protocol and arm, so use separate exports for isolated angle comparisons.

A small in-plane tilt of the base, movement of the entire base and the top film stretching are different observations. Mark lift when any **bottom** corner loses contact. Mark travel separately even if no lift occurred. Note film tenting in a separate notebook. A side-facing recording can miss motion out of plane. Keep the same camera and check ambiguous cases from another view.

## Part II. Separate mass and gap

| Arm | Secured mass change | Nominal approach | What stays fixed |
| --- | ---: | ---: | --- |
| A | 0 g | 0 mm | Original reference |
| B | +100 g | 0 mm | Opening, stack and height |
| C | 0 g | Up to 20 mm | Total assembly mass |
| D | +100 g | Up to 20 mm | Same height as C, same mass as B |

The 100 g and 20 mm changes are trial contrasts. They need not be optimal. If the rig cannot support them, declare smaller changes up front, measure them and keep a side note. Do not label an unsecured pad as attached mass. If the base itself changes material or footprint, that is an additional factor.

**Rigid holder.** Put the same shelf on two support levels in a repeatable frame. [Rail dimensions and alternatives](../models/README.md). Keep both sets of supports in place at all times. Check that the paper clears the upper ledges at the low setting. If the slot holds the stack down, the test confounds height with pressure.

**Soft film.** Use the same fixture on the sealed ends in all arms. Compare unaltered slack with the film gently settled from above. Keep the free path to the opening clear. Measure the actual gap before each pull if visible without forcing the cover. An opaque pack can still contribute event counts. A film shoulder can rise with no base lift. If no reproducible adjustment is possible, run A and B only and mark the geometry question unresolved. Keep a separate natural-use control without the frame.

### Sixteen starts per format

Use fresh, equivalently prepared ten-sheet stacks. A fresh start preserves the same number of sheets, interfold direction and exposed tip. Avoid an improvised refill when it changes the threading. Keep the handling order balanced. The first column below identifies a block, not a particular physical box.

| Block | Try 1 | Try 2 | Try 3 | Try 4 |
| --- | --- | --- | --- | --- |
| 1 | A | B | D | C |
| 2 | B | C | A | D |
| 3 | C | D | B | A |
| 4 | D | A | C | B |

Each arm appears once in each position. Every directed transition within blocks appears once. Randomly assign matched stacks to positions within each block. Repeat the four-block plan for the other format. Each arm gets four starts per format, sufficient for screening only. Use unique series IDs per block in the lab. The PDF converter appends the block number automatically.

### Runs to empty

Keep one condition for a whole pack, and use a separate ID per pack. Record from 20 left for a short run or 60 for a broader onset check. An unopened pack is preferable when asking about early failures. Start a new attempt when the hand begins to draw. Stop after one uninterrupted pull. If it failed, record the attempt before helping.

Use `left_after = left_before − out`. When nothing came out, keep the count. If two came out, subtract two. On a retry that needs rethreading or a second hand mark `assist = 1`. Keep all attempts, including retries at the same count. Do not turn a jam that ends the session into an empty pack.

To test an apparent improvement, compare new matched packs in A and the candidate arm. Alternate order, retain every pack, and show per-pack outcomes. Try another tissue lot and a second table before generalising. Twenty attempts on one pack do not constitute twenty independent packs.

## Scoring

Wait two seconds after release. Measure the free length of the next tip **along the paper**, from the active edge of the opening to the free end, without pulling it. The length can differ from vertical height. Aim to observe the outcome before disturbing the paper.

| Field | Rule |
| --- | --- |
| `out` | Number of sets removed, including any removed with damage. If only a fragment came away and the set remains, record 0 and a tear. |
| `tear` | Any visible sheet split or tab torn away, even on a multiple. |
| `lift` | Any lower edge of the holder or package leaves the table. A tented top alone is not a lift. |
| `assist` | Second hand, rethreading or operator support. A fixed holder defined as part of the rig needs no operator support. |
| `slide_mm` | Greatest observed horizontal displacement of the base from its starting mark. Blank if unmeasured. |
| `next_mm` | Zero for a hidden next tip. Positive length for an exposed tip. Enter `?` for unmeasured when another set should follow. Leave blank when zero came out or no set remains. |

A clean pull removes exactly one intact tissue without assistance or base lift. If another set remains, the next tip must reach the chosen length. The steady check additionally requires travel at or below 5 mm. A missing needed reading makes that result unknown unless another criterion already failed. Missing readings never become zero. A multiple on the last two sheets is still a failed clean pull.

Record both a tear and a double if both happen. A short tip is exposed but under target. A hidden tip was not visible at the reading time. To distinguish a tip that never came through from one that came through and fell back, code the video separately.

## Read the export

Use `node tools/check-log.js local/pulls.csv 20`. The second argument is the optional grip target in mm.

1. **Attempt table.** Counts are pooled within protocol, packaging format and arm. Report clean, known failures and unknown separately. For a next-tip denominator use hidden + short + ready and report missing and inapplicable alongside it.
2. **Bench contrasts.** Each complete block has one row per arm at ten left. For each indicator, mass = [(B−A)+(D−C)]/2, gap = [(C−A)+(D−B)]/2, interaction = (D−C)−(B−A). A positive number is an increase in the named outcome. Raw differences are on a 0 to 1 scale for the main effects. Multiply by 100 for percentage points. A block missing any of the four readings for an indicator is omitted from that indicator only. Check the order and measured changes before interpreting any contrast. The CLI checks membership. Execution quality needs a separate review.
3. **Continuous packs.** First reported events are given as the count left at that attempt. A complete final-ten record starts at attempt one with at least ten sheets and ends at zero. Only the first attempt at each count can earn a clean first try. An early double that skips a count leaves no success there. A retry cannot erase the original failure. Lower and upper clean counts treat unresolved first tries as failures and successes respectively. Incomplete records have no ten-position bounds.

Choose the primary comparison in advance. Show the raw counts per block or per pack. Comparing several openings after seeing the results needs a fresh validation set. If an intervention improves base support while increasing tearing, report both changes with their denominators.

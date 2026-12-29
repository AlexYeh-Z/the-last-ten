# Files, units and denominators

All CSVs are UTF-8. Files with a `source-` prefix contain [reported numbers](SOURCES.md). Other data tables are derived. No generated series is a measured pull. A sheet or set is one dispensing unit including all plies.

## Source and derived tables

| File | One row per | Interpretation |
| --- | --- | --- |
| [source-film](../data/source-film.csv) | Film design, 8 | Longitudinal and lateral dimensions in the order printed, in mm. The mass calculation uses their product. Per-ply basis weight in g/m², film thickness in µm, outlet dimensions and early mean peak force in gf. First fallback and lift are indices from one. Blanks mean no position reported. |
| [positions](../data/positions.csv) | Film design, 8 | Estimated dry set mass = width × length × plies × basis weight / 10⁶. Left counts include the tissue about to be pulled. Separation is lift index minus first drop index. Indicator blanks are inapplicable. |
| [windows](../data/windows.csv) | Observation window, 60 | How many reported positions are in the final k. Do not interpret as event rates. |
| [source-cartons](../data/source-cartons.csv) | Window, 7 | Boxes per test and rounded per-box averages for hidden, short and total misses. |
| [source-early-tears](../data/source-early-tears.csv) | Mill and opening, 10 | First twenty of 90, average number of tears per box. |
| [source-towels](../data/source-towels.csv) | Towel configuration, 7 | Extra visible flaps, multiple deliveries and tears as reported percentages. |
| [source-edges](../data/source-edges.csv) | Cup cover, 4 | Matched nominal shapes and areas. Whole-pack mean peak in gf. |

## Scenario ledgers

- [cases](../data/cases.csv) has 7,776 settings. The key is `kind,id`. IDs restart in each package. The pitch is the stack height lost per sheet. Follow is the fraction of this descent tracked by the film. `mu` is the static friction coefficient.
- [reference](../data/reference.csv) has 640 settings by count. Cross two formats, four angles, four arms and twenty counts. Both use a 50 gf load, 50 mm half-width, 0.50 friction, 0.85 g per set, 0.30 mm pitch, 60 mm effective reach and 20 mm target. The rigid case has a 38 g shell and 50 mm starting gap. The film case has a 9 g shell, 12 mm gap and 0.75 follow. `boundary_g` is required mass at onset. Margin is mass above this boundary, with a negative sign for a deficit. `closed_mm` is the realised reduction. `leader_mm` is blank at one. `both` includes that position if support passes.
- [grid](../data/grid.csv) has 32 rows. [stress](../data/stress.csv) has 192 rows across twelve sensitivity tests. `cases` is the number of settings in that format. `base_all` counts settings passing all 10 support checks, `feed_all` counts all 9 tip checks, `both_all` counts their intersection. `base_positions` and `joint_positions` each have 10 × cases opportunities. `ready_positions + no_tip + short_tip` totals 9 × cases. `gained / lost / same` compare the number of passing positions with A at 30° within the same world.
- [coverage](../data/coverage.csv) has 168 rows. Seven mass settings, six travel settings, two angles and two formats. The figure rounds to whole percentages. Model counts only.
- [angles](../data/angles.csv) has 20 rows for the default rigid example at ten left. The force ratio is the threshold for matching the vertical boundary. Smaller ratios favour the slanted pull.
- [films](../data/films.csv) has 80 endpoints from the [four pairs](../src/scenes.js). Each count is reset independently. The incoming and outgoing paper shapes in the artwork illustrate the handoff. Their speeds, curves and enlarged stack thickness carry no kinematic measurements.

## Local observations

Use [blank.csv](../examples/blank.csv) with the [protocol](PROTOCOL.md). The [plan](../examples/plan.csv) is a schedule, not an import file. The [synthetic file](../examples/synthetic.csv) tests awkward cases. Its entries were constructed for validation.

| Column | Accepted values |
| --- | --- |
| mode | `bench` for independent starts or `run` for a continuous pack |
| series | ID starting with an ASCII letter, up to 24 characters. Continue with letters, digits, underline or hyphen. Use a new ID for each new block or pack. |
| trial | Whole attempt number 1–99,999. Unique within mode, kind and series. Continuous rows must advance by one. |
| kind, arm | `box` or `pack`, then `A`, `B`, `C` or `D`. Keep arm fixed within a run. |
| left | Integer 1–5,000 before the pull. Consecutive rows must subtract actual out. |
| mass_g, gap_mm, angle_deg | Optional total 0.01–5,000 g, gap 0–500 mm, angle 0–90° from vertical. |
| out | Integer 0 through left. A torn set removed from the package counts. |
| tear, lift, assist | Each 0 or 1. A row can contain several 1s. |
| slide_mm | Optional greatest observed displacement, 0–2,000 mm. |
| next_mm | 0–500 mm or `?` for unknown. Must be empty when `out = 0` or `out = left`. |

Use ordinary nonnegative numbers with a decimal point and up to three decimals. No free text, quoting, delimiters inside fields or spreadsheet formulas. Keep notes separately. The lab validates an entire import before appending any observations. Limit to 5,000 records and 1.5 MB. The model export uses a different schema. Never append it to the log.

**Denominators.** The on-page table counts attempts, including retries. The command-line report also keeps independent blocks and whole packs. See [scoring](PROTOCOL.md#scoring) for the difference between a missed outcome, an unknown reading and an inapplicable handoff.

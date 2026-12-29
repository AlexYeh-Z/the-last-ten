# What changed, and where it stopped helping

[Study home](../README.md) · [Equations](METHODS.md) · [Primary sources](SOURCES.md) · [Test a pack](PROTOCOL.md)

## How far back to watch

In the [film-pack table](../data/source-film.csv) we can recover six first fallback positions and four lift positions. The position is the count **before** pulling. Empty cells in that source have been kept empty. No per-pull histories are available.

| Design | First fallback, left | Number of fallbacks reported | Lift, left | Difference in positions |
| --- | ---: | ---: | ---: | ---: |
| E1 | — | 0 | — | — |
| E2 | 21 | 3 | — | — |
| E3 | 18 | 2 | — | — |
| E4 | — | 0 | — | — |
| C1 | 53 | 7 | 14 | 39 |
| C2 | 32 | 2 | 20 | 12 |
| C3 | 36 | 5 | 5 | 31 |
| C4 | 46 | 6 | 15 | 31 |

A window starting at 20 would include all four lift positions and just one of the first drops. A window starting at 53 covers all listed positions. We suggest 60 for a practical check using three 20-row pages, and a whole pack when possible. The window is a sampling choice informed by **one table**, not a general onset threshold. [Recompute any window from one to sixty](../data/windows.csv).

A second observation concerns force. Each of the eight designs had a lower reported average peak force in pulls 6 to 10 than in pulls 1 to 5. The difference ranges from 5 to 56 gf. These are the **first** ten pulls. They are deliberately absent from our end-of-pack force inputs. Replication per design, restraint during early force readings and joint outcomes are too incomplete for a fit. [Original procedure and values](https://patents.justia.com/patent/11464370)

## Direction at fixed force

We counted a setting only if it passed support at all ten positions and reach at all nine opportunities. Each row keeps the same assembly and tissue parameters across angles. Arm A has no added weight or gap change.

| From vertical | Rigid box, out of 2,592 | Soft pack, out of 5,184 |
| --- | ---: | ---: |
| 0° | 432 | 1,008 |
| 15° | 312 | 630 |
| 30° | 276 | 462 |
| 45° | 252 | 252 |

Looking at partial gains instead, 624 rigid settings and 1,380 film settings gained at least one passing position going from 30° to 0°. None lost a position in the fixed, centred grid. That ordering follows from the friction range and equal force. The grid quantifies how often a limit was crossed **over these inputs**. It does not independently validate the assumption. [Counts](../data/grid.csv)

### Counterexamples

- When we multiply slanted loads by `exp(−θ)` with θ in radians, returning from 30° to vertical loses positions in **36 box** and **306 pack** cases. It still gains in 144 and 696 respectively. The reduction is a hypothetical stress, not a fitted paper law.
- Applying force 25 mm off centre can initiate edge lift even in a vertical pull. With a 50 mm half-width, the required mass becomes 1.5 times the vertical load in gram equivalents. At 30° the direction matters. With the application point shifted 25 mm toward the pull, 276 box and 462 pack settings clear every position in A. Moving the point the same distance away from the pull gives 272 and 450. Opposite offsets can reinforce or oppose the moment of the horizontal force. The two cases agree at 0° (324 and 504).
- A lighter last sheet can be easier to extract if the force falls faster than the weight. Halving the force by the last sheet raises the all-position count at 0° in A to 540 boxes and 1,764 packs. Raising it by 25% lowers those counts to 324 and 756.

The [stress table](../data/stress.csv) contains the counts under each override. Most of the conditions would be poor descriptions of any one real pack. Use them to locate an assumption worth measuring.

## Mass and gap at a vertical pull

| Format and arm | All 10 support checks | All 9 tips | Both conditions |
| --- | ---: | ---: | ---: |
| Box A · Original | 1,728 | 648 | 432 |
| Box B · Mass | 2,592 | 648 | 648 |
| Box C · Gap | 1,728 | 1,296 | 864 |
| Box D · Both | 2,592 | 1,296 | 1,296 |
| Pack A · Original | 1,152 | 4,536 | 1,008 |
| Pack B · Mass | 5,184 | 4,536 | 4,536 |
| Pack C · Gap | 1,152 | 5,184 | 1,152 |
| Pack D · Both | 5,184 | 5,184 | 5,184 |

Arm B attaches 100 g. Arm C requests up to 20 mm of travel, leaving 3 mm at the start. D combines them. The box grid includes deeper gaps. The film grid includes lower empty masses and two levels of film motion. Comparing absolute coverage between these two different grids would be misleading.

![Two tables showing the numerical effect of increasing attached mass and closing the gap.](../figures/coverage.svg)

**Why an entire column can pass.** The largest fixed load is 70 gf. At 0°, with full attachment, adding 100 g already covers it by construction. In D the greatest soft-pack gap at two left is 3 + 18 × 0.4 × 0.5 = 6.6 mm. Even the shortest grid reach, 32 mm, leaves 25.4 mm in that limiting case. All-pass coverage here shows the grid boundaries. It says nothing about real tears, multiples or attachment strength.

Change just one assumption. When only a quarter of the extra mass couples to the pack, D covers 2,880 of 5,184 soft settings. Raising the grip target to 30 mm covers 3,888. Combining a 20 gf load penalty with a 10 mm loss of travel when the film binds reduces D to the same 3,888 while C alone covers **zero**. That last result is a warning about the choice of assumptions, not a forecast of how often film binds. [Full design grid](../data/coverage.csv)

### How little might be enough?

For the default box at a 50 gf centred pull, the last loaded position has only 38.85 g without extra mass. The model needs **more than 11.15 g** coupled at the base. The worst handoff is at two left. With a 55.4 mm gap and 60 mm reach, it needs **at least 15.4 mm** of rise for a 20 mm target. The reference pack needs more than 40.15 g and no gap change. These are boundary calculations with no safety margin. The deliberately large 100 g trial contrast was chosen for separation, not as a product specification.

## Why we did not give every change one score

- The [carton results](../data/source-cartons.csv) separate hidden and short. The five bare ovals averaged 12.4 combined misses per box, and ten film windows had zero recorded. These are 200-sheet, whole-box averages.
- In the [early tear table](../data/source-early-tears.csv) the same oval changed from a line to an X. Average tears per carton over the first 20 sheets changed from 1.96 to 0.83 and 2.99 to 1.41 at the two mills. Sheet properties and the point in the stack matter.
- In the [towel examples](../data/source-towels.csv) A2 reported extra exposed ends at 2.5% and no multiple deliveries. E reported the reverse pattern, zero extra ends and multiple deliveries at 5%. A towel dispenser is a different product. Its useful contribution is the measurement distinction.
- Selected [rigid cup lid tests](../data/source-edges.csv) reported lower whole-stack average peak forces with rounded edges at matched nominal shape and area. The circle pair moved from 53 to 44 gf and the triangle pair from 75 to 49 gf. Measure whether a different edge also changes next-tip retention.

Adding those numbers would combine different products, denominators and depletion stages. The appropriate test uses the same attempted pulls and scores every outcome. The [paper log and analysis](PROTOCOL.md#scoring) let one row carry more than one failure.

## What would change our advice?

If support is adequate but the base still lifts, measure the effective force, where it acts, and the fraction of the attachment that moves. If the base stays put yet a given rise produces much less additional exposure, measure recoil and local film motion. If a shorter gap increases tearing or multiple feed, reduce the rise or reject the change. A solution that leaves the next person unable to start is a poor handoff.

No home data, brand rankings or guaranteed fixes are claimed. The one-body calculation does not resolve sheet-by-sheet contact, wrinkling, fingertip grip, dynamic rebound or tissue strength.

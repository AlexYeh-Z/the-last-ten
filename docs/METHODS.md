# What has to move first?

[Results](FINDINGS.md) · [Data dictionary](DATA.md) · [Test protocol](PROTOCOL.md)

A successful pull hands over one dry tissue, leaves the base down, and presents the next one. We check whether the base can remain at rest and whether the next sheet can reach the opening. Separation and tearing need measurements of their own. The calculation answers two **conditional** questions at a sequence of starting counts. It does not run a chain of successful pulls by assumption.

## Counting back from empty

For a source with `N` positions numbered from 1 at the full end, the count just before index `i` is `n = N + 1 − i`. This is a position conversion. For the published pack data we have sheet indices, without attempt histories. The conversion cannot reconstruct skips or retries. Retain the original integer in [source-film.csv](../data/source-film.csv).

A window of width `k` includes a reported position when `1 ≤ n ≤ k`. The denominator is the number of designs **with a reported position for that event**. A blank index means none reported. An observation starting at ten can see a later repetition without ever seeing the first one. We do not impute those unreported repeats.

## The table

Consider the cross-section along the pull, with the origin on the table under the centre of mass. Positive x points toward the person pulling. Let `b` be the distance to the near edge of the base, `h` the height of the applied load, `e` the signed offset (positive toward the pull, negative away from it) and `μ` the static friction coefficient. All lengths in a ratio use the same unit. We assume a flat, symmetric footprint with no adhesion.

Use gram-force for force and grams for mass. One gram-force is 0.00980665 N. In these units a supported mass of `M` g has a weight with numerical value `M` gf. Define `F` as an effective external load on the assembly at incipient motion. It lumps the moving paper into a quasi-static equivalent. A hand-force peak on an accelerating, partly detached sheet is a different measurement.

For angle `θ` from the vertical and a load applied at `(e,h)`,

```text
V = F cos θ                upward component
X = F sin θ                horizontal component
N = M − V                  normal reaction in gf
```

Three conditions keep contact.

1. `N > 0` to avoid vertical lift.
2. `X < μ N` to stay inside the friction cone.
3. `|h X − e V| < b N` so that the line of action of the normal reaction stays inside the footprint.

The moment applied about the base centre is `e V − h X`. The resultant table reaction acts at `x = (h X − e V) / N`. It must lie between the two edges, at −b and +b. On the near side the two moments can partially cancel, while on the far side they reinforce each other. At zero angle, either sign of offset has the same effect. An off-centre payload or a pull across a different support axis requires a new calculation of the footprint relative to the centre of mass.

The equivalent mass boundary is therefore

```text
M* = max(V, V + X/μ, V + |h X − e V|/b)
margin = M − M*
```

A positive margin greater than 10⁻⁹ g passes. Equality is marginal and is conservatively counted as a miss. The label names the first boundary under proportional loading. A centred vertical pull has the label `lift`. A `slide` label does not imply the base rose. After a limit is reached, the pack may move, the paper may release, or the hand may stop. We integrate none of that motion.

**A useful inequality.** At a fixed force, any positive angle through 85° raises the sliding boundary above the centred vertical one when `μ ≤ 1`. For angles strictly between 0° and 90°, `cos θ + sin θ > 1`. A sufficiently different force at the new angle can reverse that ordering. For a centred pull with unchanged geometry, the break-even force ratio is

```text
F(θ)/F(0) = 1 / [cos θ + sin θ × max(1/μ, h/b)]
```

Use [angles.csv](../data/angles.csv) for example ratios. This is a comparison at the same count. In practice, neither contact friction nor the force at the dispensing window is guaranteed to stay fixed.

## The opening

Let the starting count be 20 and consider `n = 20, …, 1`. One sheet includes all its plies. Define

| Symbol | Meaning |
| --- | --- |
| `s, m, a` | Empty assembly mass, mass per sheet and mass secured to the assembly, in g |
| `p` | Vertical pitch lost per sheet removed, mm. This includes the folding and packing geometry. |
| `G` | Unmodified gap from the top of a 20-sheet stack to the outlet, mm |
| `q` | Fraction of stack descent followed by the opening, zero for the rigid box |
| `c` | Maximum gap reduction requested at setup, mm |
| `R` | Effective feed travel above the stack after recoil, mm |
| `d` | Required free tip length, mm |

```text
M(n) = s + n m + a
r    = min(c, G − 3)
g(n) = G − r + (20 − n) p (1 − q)
h(n) = g(n) + n p + r    for a rigid box
h(n) = g(n) + n p        for a film pack
```

All inputs have `G ≥ 3`. The 3 mm allowance keeps the model from commanding a negative or zero initial gap. It is a design assumption. The change `r` stays fixed for the whole trace. The rigid shelf moves up inside a fixed-height box. In the soft pack, settling the film lowers the outlet itself. A loose sheet of film that tents, stretches, folds over or stays behind needs a local deformation model. The equation treats the pack as a single body until first motion.

For `n ≥ 2`, the conditional free length is `L = max(0, R − g)`. When `L = 0` we record hidden, when `0 < L < d` we record short, and when `L ≥ d` we record ready. The length test uses a 10⁻⁹ mm comparison tolerance. At `n = 1` the length is absent. There is no handoff to fail. A position clears both checks if support passes and either the tip is ready or no successor exists.

The calculation assumes a stationary opening, a single intact transfer and a nearly vertical internal paper path. A folded edge snagging the rim, deformation, wet paper, adhesive and changing inter-sheet forces are outside it. A modelled short tip does not distinguish insufficient initial lift from later recoil. For an observed transfer with an exposed tip, estimate `R ≈ g + L` on a separate calibration pull. A hidden tip only bounds `R ≤ g` under the geometric assumptions. Inferring `R` from a pull and then “predicting” that same tip is circular.

### Inverting the model

For a proposed setup, take the largest support deficit over positions 10 through 1. If that deficit is nonnegative, an attachment must contribute **more** than that amount to cross the boundary. For a rigid lid, an extra millimetre of rise gives one extra millimetre of exposure once the tip reaches the slot, provided `R` stays fixed. The required rise from the original position is the largest positive value of `g + d − R` over positions 10 through 2. If it exceeds `G − 3`, the requested clearance and tip target are incompatible under the assumed handoff. Adding weight cannot change that.

With constant load and a centred vertical pull, the smallest support margin occurs at one sheet because mass decreases. The largest handoff gap is at two sheets if `q < 1`. This explains why we keep two different endpoints. A changing force can move the worst support position to another count.

## The parameter grid

The [source](../study/run.js) takes the full Cartesian product. Values span contrasts, with no claim that the levels are equally common. No machine learning, fitting to the outcomes or random draws are involved.

| Input | Rigid | Film |
| --- | --- | --- |
| Empty mass, g | 24, 38, 58 | 5, 9, 14 |
| Gap at 20, mm | 30, 50, 70 | 5, 12, 22 |
| Opening follow fraction | 0 | 0.5, 1 |
| Mass per set, g | 0.80, 0.94 | Same |
| Pitch, mm | 0.25, 0.40 | Same |
| Friction coefficient | 0.3, 0.5, 0.8 | Same |
| Effective load, gf | 5, 10, 20, 35, 50, 70 | Same |
| Effective reach, mm | 32, 52, 72, 92 | Same |
| Settings | 2,592 | 5,184 |

Both formats use a 50 mm half-base, centred outlet and 20 mm target. Nominal sheet masses estimated from unfolded area, per-ply basis weight and ply count for the eight film designs run from 0.792 to 0.911 g. The grid uses round values near and above that range. The clamped or early-pull force tests in [Sources](SOURCES.md) motivate testing more than one load. They supply **no calibrated end-of-pack loads**. In particular, the low-load cases test the possibility of easy release in a light film pack. Body mass, friction, effective travel, remaining pitch and cover motion are chosen design inputs.

At every setting compare 0°, 15°, 30° and 45° with A original, B attached 100 g, C up to 20 mm less gap, and D both. The 16 branches share inputs. For `gained` and `lost` the comparator is the **same setting at 30° with A**, even in a stress test. Each comparison uses the count of positions clearing both checks. It differs from counting only cases that clear all ten.

The 42 design pairs cross seven added masses with six maximum travel settings at 0° and 30°. The lab defaults interpolate between grid points so that a small paper stack can be followed easily. Their input values are listed in [Data](DATA.md). The films use four named pairs from [scenes.js](../src/scenes.js).

## Stress tests

In each altered world, compare 0° and 30° under all four arms. A replaced dimension retains its original row multiplicity. Distinct row IDs under an override can therefore represent identical states.

| Key | Single change, unless specified |
| --- | --- |
| relax | Force decreases linearly to 50% by the last sheet |
| stiffen | Force increases linearly to 125% by the last sheet |
| redirect_up / redirect_down | Multiply force by `exp(k θ)` with θ in radians and k = 0.3 or −1. These are hypothetical alternative load paths. |
| sticky | Set μ to 1.4 |
| near_edge / far_edge | Move the point of application 25 mm toward the pull or 25 mm away from it |
| weak_coupling | Only a quarter of the nominal added mass resists the pull |
| binding | In C and D add 20 gf and reduce effective reach by 10 mm together, mimicking a pinched stack |
| grip10 / grip30 | Require 10 or 30 mm of exposed paper |
| short_reach | Fix the effective travel at 22 mm |

The first two use `F(n) = F20 [1 − decay × (20 − n)/19]`, with decay 0.50 or −0.25. The coupled binding case deliberately breaks the independence of force and gap. It is a way of finding a counterexample to an intervention.

## What a success count needs

If only marginal failure counts `fᵢ` on the **same** `N` attempts are available, clean attempts lie between `max(0, N − Σ fᵢ)` and `N − max fᵢ`. Overlapping failures prevent a unique answer. The published tables refer to different samples and denominators, so even these bounds cannot be combined across sources. The logger records all outcomes on each attempt. See the [scoring rules](PROTOCOL.md#scoring).

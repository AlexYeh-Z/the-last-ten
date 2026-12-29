# The Last Ten

### Why does pulling one tissue take two hands?

*Two packages. Four ways to fail. Ten sheets and only nine chances to pass the next one up.*

[Download the offline lab](https://github.com/AlexYeh-Z/the-last-ten/releases/download/v1.0.0/index.html) · [Illustrated guide and fillable worksheets](output/pdf/the-last-ten.pdf) · [中文摘要](docs/zh-CN.md) · [Reproduce the study](docs/REPRODUCE.md)

| [Part I · Change the pull](#part-i-change-the-pull) | [Part II · Change the package](#part-ii-change-the-package) |
| :---: | :---: |
| [![Soft pack. At equal force, pulling at 30 degrees can start a slide while a centred vertical pull clears the support check.](media/pack-pull.webp)](data/films.csv) | [![Rigid box. Both bases stay down. Raising the stack by 20 mm puts more of the next tissue through the slot.](media/box-gap.webp)](data/films.csv) |
| Soft pack · [Watch the rigid box](media/box-pull.webp) | Rigid box · [Watch the soft pack](media/pack-base.webp) |

**Try one pull with the box held down.** If the next tip still disappears, adding weight alone is unlikely to solve the handoff. Check the distance between the top tissue and the opening.

| What you see | First comparison to try | What else to count |
| --- | --- | --- |
| The box lifts or the pack slides | Pull straight through the centre. Then test a holder that catches the box or the sealed ends of the pack. | Log any base edge leaving the table and measure travel separately. |
| Several tissues come out | Start with one exposed tip. Check the interfold and retain the original window for comparison. | Count tissues actually removed. Two tips showing can still give one sheet. |
| The tissue tears | Try a wider dry grip and a straight pull. Compare a smooth replacement rim in a test holder. | Keep counting doubles and short tips. |
| The next tip falls back or stops short | Raise the stack in a rigid holder, or gently settle slack film on a soft pack. Stop if the stack binds. | Measure the exposed length two seconds after release. |

![Four failure drawings with separate labels.](figures/failures.svg)

**What we did.** We reanalysed published dispenser tests, calculated 7,776 combinations of mass, pull and handoff conditions, and built a protocol for fresh measurements. We have no new physical trials. The films are explanatory sections. The counter shows sheets left **before** each pull. The tip readout assumes one intact handoff. Every position starts afresh. It is possible to pass both model checks and still tear or take two tissues.

## Watch before ten

A surprisingly good way to miss the problem is to start watching at ten.

An [eight-design film pack test, Table 1](https://patents.justia.com/patent/11464370) lists four lift positions in packs of 150 tissues. Convert the reported pull number to the number still in the pack, including the one in hand. Pull 137 means **14 left**. The four positions were **14, 20, 5 and 15 left**. Only one falls in the last ten.

![A strip for each soft-pack design. The first fallback precedes the lift position in all four comparison designs.](figures/window.svg)

| Begin recording with | Reported lift positions in view | First fallback positions in view |
| --- | ---: | ---: |
| 10 left | 1 of 4 | 0 of 6 |
| 20 left | 4 of 4 | 1 of 6 |
| 60 left | 4 of 4 | 6 of 6 |

In the four comparison designs, the first fallback came **12 to 39 positions earlier** than the reported lift. Two other designs recorded fallback without lift. This is a reason to track the events separately. The patent varies paper, opening and film together. It does not tell us the chance a household pack will lift. Later fallback positions were not reported.

[Eight rows of source data](data/source-film.csv) · [Count back from empty](data/positions.csv) · [All 60 observation windows](data/windows.csv)

## Part I. Change the pull

**If you aim to keep the base still, start with a centred vertical pull.** Pulling sideways can trade lift for sliding. It can help if the paper releases much more easily at that angle.

Consider a steady effective load of 50 gram-force (gf) with the opening over the centre and a friction coefficient of 0.5. At 30° from vertical the upward component falls to 43.3 gf. The sideways component is 25 gf. Resisting that sideways load takes another 50 gf of normal force. The sliding boundary is now **93.3 g** of total mass, up from 50 g straight up. A 65 g assembly could slide even while both edges stay down.

![Mass boundary with angle, including a tipping limit for a tall box.](figures/angle.svg)

**A counterexample.** Suppose the slanted pull avoids a rough edge. In the example above, dropping the effective load below **26.8 gf** would put the 30° boundary below the vertical one. In a deliberately strong angle-relief stress test, returning to vertical lost passing positions in 36 box settings and 306 pack settings. [Check the angle assumptions](docs/METHODS.md#the-table) · [Inspect the stress tests](data/stress.csv)

A friction mat may resist sliding. It supplies no extra weight against a vertical pull if it stays on the table when the package lifts. What counts is the mass that has to come up too.

## Part II. Change the package

Keep the outlet fixed. In a rigid holder, move the **same shelf** between two levels. In a flexible pack, use the **same frame** and change how much loose film stands above the paper. Secure any ballast to the holder separately.

![The same shelf fits two heights while both stops remain in the holder.](figures/brackets.svg)

Here is the ten-left example from the [offline lab](https://github.com/AlexYeh-Z/the-last-ten/releases/download/v1.0.0/index.html). Both formats carry the same tissue and see the same hypothetical 50 gf vertical load. The model gives the next sheet 60 mm of effective travel beyond the stack. Subtract the gap to find what could remain exposed.

| Change | Rigid box margin | Rigid tip | Soft pack margin | Soft tip |
| --- | ---: | ---: | ---: | ---: |
| A · Original | −3.5 g | 7 mm | −32.5 g | 47.25 mm |
| B · Attach 100 g | +96.5 g | 7 mm | +67.5 g | 47.25 mm |
| C · Reduce gap by up to 20 mm | −3.5 g | 27 mm | −32.5 g | 56.25 mm |
| D · Both | +96.5 g | 27 mm | +67.5 g | 56.25 mm |

A positive margin clears the static support check. The example asks for **20 mm of exposed paper**. In the box only D clears both checks. In the pack B already does. The soft pack could only close its initial gap by 9 mm under the chosen clearance rule. The numbers are examples, so measure your own gap before making a spacer.

**Why keep the window?** In a [60-carton comparison](https://patents.google.com/patent/US5316177A/en), the bare oval averaged 7.8 missing and 4.6 short tips per 200-sheet box. The ten boxes with a film slit recorded zero of either. Removing a troublesome window can make the next sheet harder to catch. [See all seven openings](figures/cartons.svg).

**What about tears and doubles?** In two mills an X opening gave fewer tears than a line slit in the [first 20 pulls of upright boxes](https://patents.google.com/patent/US5415320A/en). An [interleaved towel test](https://patents.justia.com/patent/5118554) separated multiple exposed ends from multiple towels taken. Neither supplies a last-ten rate for facial tissues. Count both outcomes in the actual pack. If two tissues leave and one tears, mark both.

[Three printable shelf supports](models/README.md) · [Per-position calculations](data/reference.csv) · [Sensitivity map](figures/coverage.svg) · [What changes the conclusion](docs/FINDINGS.md)

## Bring a real box

- **Screen one change.** Use [four blocks of four reloads](examples/plan.csv) per format. Start each attempt with ten sheets. Record mass, gap and actual outcomes.
- **Follow a whole pack.** Begin with at least 20 to study the end. Start earlier for onset. Subtract the actual number removed and keep retries. The last sheet needs no successor.
- **Count a clean pull.** One intact tissue, one hand, no lifted edge, and at least 20 mm of the next tissue if one remains. Measure slide separately. The stricter steady check also limits travel to 5 mm.

Open the [standalone reader](https://github.com/AlexYeh-Z/the-last-ten/releases/download/v1.0.0/index.html) locally in English or Chinese. It makes no background network requests. Export before closing the tab. Pages 7 and 8 of the [field guide](output/pdf/the-last-ten.pdf) have fillable forms. [Instructions](docs/PROTOCOL.md) · [Blank log](examples/blank.csv) · [Synthetic example](examples/synthetic.csv)

## Reproduce

With Node.js 20+ and Python 3.9+, no package installation is needed for these checks.

```sh
npm test
npm run example
npm run verify
```

Verification regenerates the numerical tables, figures, meshes and reader in a scratch directory. A separate Python calculation checks force balance, position counts and the scenario summaries. The PDF and WebP files have their own build and inspection steps.

[Methods](docs/METHODS.md) · [Results and limits](docs/FINDINGS.md) · [Data dictionary](docs/DATA.md) · [Sources](docs/SOURCES.md) · [Reproduction](docs/REPRODUCE.md) · [Contribute](CONTRIBUTING.md) · [MIT](LICENSE)

The two-part format takes inspiration from [Poseidon’s Kiss](https://github.com/noclipepe/poseidons-kiss). Earlier household studies include [Cold Water Sandwich](https://github.com/AlexYeh-Z/cold-water-sandwich), [Poseidon’s Revenge](https://github.com/AlexYeh-Z/poseidons-revenge), [The Last Rain](https://github.com/AlexYeh-Z/the-last-rain), [The Bin Trap](https://github.com/AlexYeh-Z/the-bin-trap), [Mud Tattoo](https://github.com/AlexYeh-Z/mud-tattoo) and [The Brazil Nut Effect](https://github.com/AlexYeh-Z/brazil-nut-effect).

## 中文摘要

**先按住盒子试抽一次。** 盒底稳了，下一张仍缩回去，就该另查纸面到开口的距离。硬盒可以试托高纸叠，软包可以轻轻收拢多余薄膜。若整包跟手，先试从中心竖直抽，再试能扣住盒身或封边的底座。连抽和破纸分别记录。

一份 150 抽软包的公开试验中，四个带包位置分别还剩 14、20、5、15 张。只拍最后十抽，会漏掉其中三个。项目复核了公开试验，并计算了 7,776 组设定，尚无新增实物测量。模型只检查底座能否保持静止和下一张能否露够长度。[中文说明与实验步骤](docs/zh-CN.md)

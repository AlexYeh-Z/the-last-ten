# One shelf, two heights

The plate can sit at either level without adding or removing a gram of material. These are original **unprinted bench prototypes**. Fit and real dispensing behaviour need a physical check. Their job is to isolate one variable in a rigid holder.

![A movable shelf on the same two end rails.](../figures/brackets.svg)

| File | Bottom and top seating heights | Minimum clear gap above paper before switching* |
| --- | --- | --- |
| [10 mm](rail-10.stl) | 2 and 12 mm | 13 mm |
| [20 mm](rail-20.stl) | 2 and 22 mm | 23 mm |
| [30 mm](rail-30.stl) | 2 and 32 mm | 33 mm |

*Measured in the low position. This leaves the study's 3 mm trial allowance in the high position. A larger clearance may be needed in your holder. Do not force a tight fit.

## Fit a rigid test holder

1. Print two copies of **one** model in millimetres. Each C section is 76 mm long, 14 mm deep, with 2 mm walls and 12 mm of usable ledge. Check the units in your slicer. The extruded axis is Z. For a flat build, rotate onto the closed back of the C so both ledges point up. Smooth all edges.
2. Seat one against each short end of the holder with the ledges facing inwards and the 76 mm edges horizontal. Both stay in place for every trial. Use removable attachments on the back faces if necessary. Reject a loose or rocking fit.
3. Cut a rigid, smooth test shelf. As an example, a holder of **222 × 116 mm** internal footprint takes a **216 × 108 mm** shelf. The shelf has 11 mm of bearing on each end when centred. A stack of **185 × 100 mm** clears the upper ledges at the lower position. The stack length must be shorter than inside length minus 28 mm, with extra room for movement. Feed the shelf from the side of an open-ended test frame or assemble the rails around it before dropping the assembly into a box.
4. Weigh the complete assembly. Reload ten interfolded sheets and measure the clear distance to the outlet at each setting. Check sag at the centre. Record the actual change, especially when it differs from the nominal rise. Never trap sheets under the ledges.
5. To vary weight, secure a low, symmetrical load to the **holder** separately. Do not put weights on the paper. Keep the base material and footprint identical.

A nonprinted version uses two pairs of smooth card ledges mounted at fixed heights in a reusable holder. Move a single shelf between them. Keep the rails in place even in the low condition. Store small parts and loose weights away from children. Use sacrificial dry paper and keep trial materials separate from personal tissues.

## Flexible film needs a different fixture

Do not put hard rails inside film. Hold the sealed ends in a broader frame. Keep the same end supports, then compare loose slack with the upper film gently settled. The frame must move with the pack for its mass to count. Check for local tenting, pinching and added drag. Record these and the measured gap separately. If you cannot see the gap, leave it blank.

## Rebuild

Run `node tools/models.js`. To generate another test rise, call `require('./tools/models').extrude(rise, length)` from the repository root and save the binary buffer as an STL. The released meshes have 28 triangles each. The tests check edge incidence, winding, volume, dimensions and nondegenerate faces.

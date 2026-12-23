# AGENTS.md — Plate Tectonics

Sim-specific context for AI assistants. General SceneryStack guidance: [OpenLyceum/.github/AGENTS.md](https://github.com/OpenLyceum/.github/blob/main/AGENTS.md).

## Project

`src/main.ts` registers exactly three screens, in order: **Earth**, **Crust**,
and **Plate Motion**. The former **Deep Time** screen has been removed.

**Earth** is an interactive present-day map of the Earth's tectonic
plates, drawn either on a rotatable 3-D globe (the default) or on a pannable flat map;
everything on it is real data — plate model, earthquakes, volcanoes, elevation.
Earth opens on oceans and coastlines with every data layer off, including relief.
Layer switches add plates, boundaries, motion vectors, earthquakes, volcanoes and
hotspots, topography/bathymetry, and seafloor-age isochrons. The earthquake depth
filter selects all, shallow, intermediate or deep events. Reset All restores the
globe, disables every layer, resets the filter and returns both cameras home.
It has no cross-section mode, geological-time slider or reconstruction playback.
**Crust** and **Plate Motion** are ports of the two tabs of PhET's Java simulation
(`Baseline/PhET/trunk/simulations-java/simulations/plate-tectonics/`), and are
schematic rather than data-driven.

Changes that affect what is drawn should be checked against
[`doc/model.md`](doc/model.md), which records where each number comes from and what
each screen does not claim.

Forked from [SceneryStackTemplate](https://github.com/OpenLyceum/SceneryStackTemplate).

## Key files

| File | Purpose |
|---|---|
| `src/PlateTectonicsColors.ts` | All `ProfileColorProperty` instances, including the plate palette |
| `src/PlateTectonicsConstants.ts` | Layout px, Earth-science quantities, schematic timing |
| `src/common/PlateTectonicsViewConstants.ts` | Shared view fonts, spacings, margins, and corner radii |
| `src/PlateTectonicsNamespace.ts` | Namespace for color property names |
| `src/i18n/StringManager.ts` | Singleton localized string accessor |
| `src/common/EarthProjection.ts` | The interface both projections implement |
| `src/common/MapProjection.ts` | Equirectangular lon/lat ↔ view, plus the flat map's camera |
| `src/common/GlobeProjection.ts` | Orthographic lon/lat ↔ view, plus the globe's camera |
| `src/common/attachGlobeRotation.ts` | Drag and arrow keys → the globe's camera |
| `src/common/createParentDragListener.ts` | Pointer drags in the target's parent frame; never subtract global pointer points |
| `src/common/attachMapNavigation.ts` | Drag and arrow keys → the flat map's camera |
| `src/common/PlateReconstruction.ts` | Euler-pole rotation, plate velocities, `MOTION_FRAMES` |
| `src/common/data/dataTypes.ts` | Shapes of every dataset (hand-written) |
| `src/common/data/hotspots.ts` | Hand-maintained hotspot list |
| `src/common/data/generated/` | **Generated — do not edit.** `npm run build-data` owns it |
| `src/common/data/generated/motionFrameData.ts` | Rotations belonging to boundaries rather than plates |
| `src/common/data/generated/seafloorAgeData.ts` | Isochrons of the ocean floor, and the ages they are drawn at |
| `src/earth/model/EarthModel.ts` | All AXON state |
| `src/earth/model/EarthquakeDepthFilter.ts` | Depth bands and the filter predicate |
| `src/earth/view/EarthScreenView.ts` | Layout, view switching, `pdomOrder` |
| `src/earth/view/EarthCanvasNode.ts` | The layers both global views share (canvas painting) |
| `src/earth/view/MapCanvasNode.ts` | The flat global map |
| `src/earth/view/GlobeCanvasNode.ts` | The 3-D globe |
| `src/earth/view/PlateOverlayNode.ts` | Plate labels + motion arrows |
| `src/earth/view/LegendSwatches.ts` | Map symbols, shared by legend and checkboxes |
| `src/common/model/ColorMode.ts` | Density / temperature / both, shared by the two schematic screens |
| `src/common/model/SectionViewModel.ts` | Flat section vs 3-D block, and the vertical exaggeration |
| `src/common/model/EarthCurvature.ts` | Planar arc lengths → a point on the sphere (PhET's `convertToRadial`) |
| `src/common/model/Isostasy.ts` | Airy elevation incl. water loading, crustal density, geotherm |
| `src/common/model/MantleGeotherm.ts` | Conductive lid joined to an adiabat, shared by both schematic screens |
| `src/common/model/EarthStructure.ts` | PREM density table, layer boundaries and temperatures |
| `src/common/model/CrossSectionScale.ts` | Two-band model-metres → view-pixels mapping |
| `src/common/view/EarthMaterial.ts` | The density and temperature colour ramps |
| `src/common/view/ColorModeControlPanel.ts` | The shared "View" panel |
| `src/common/view/MaterialLegendNode.ts` | The ramp legend |
| `src/common/view/EarthProbeNode.ts` | The draggable temperature/density probe |
| `src/common/view/CanvasArrows.ts` | Arrow-heads, shared by every painter |
| `src/common/view/SceneCamera.ts` | The 3-D block's perspective projection, and the ray back out |
| `src/common/view/QuadRenderer.ts` | Face collection, depth sort, flat shading — the depth buffer's stand-in |
| `src/common/view/EarthBlockNode.ts` | **The 3-D block**: terrain, end walls, water, front face, camera |
| `src/common/view/TerrainColors.ts` | The elevation ramp on the block's top surface |
| `src/common/view/SectionPlacement.ts` | The one thing labels, the probe and the ruler need from a view |
| `src/common/view/RangeLabelNode.ts` | An extent bar naming a layer — a measurement, not a caption |
| `src/common/view/BoundaryLineNode.ts` | A dotted line along a surface, with an x window |
| `src/common/view/SectionRulerNode.ts` | The draggable ruler, and the button that turns it upright |
| `src/common/view/UprightRulerBody.ts` | The upright ruler: every tick projected through the vertical scale |
| `src/common/view/HaloText.ts` | Text readable over any rock colour; use it for every name on a picture |
| `src/crust/view/CrustBlockNode.ts` | The Crust screen's 3-D block |
| `src/plate-motion/view/PlateMotionBlockNode.ts` | The Plate Motion screen's 3-D block |
| `src/crust/model/CrustModel.ts` | Crust screen state; the three floating blocks |
| `src/crust/model/IsostaticRelaxation.ts` | Critically damped settling toward the Airy target |
| `src/crust/view/CrustCanvasNode.ts` | The painted Crust cross-section |
| `src/plate-motion/model/PlateType.ts` | The three plate kinds and their numbers |
| `src/plate-motion/model/BoundaryRules.ts` | What is legal, what happens, which side subducts |
| `src/plate-motion/model/SlabCurve.ts` | Arc-length-parameterised descending slab path |
| `src/plate-motion/model/PlateGeometry.ts` | **The whole behaviour port**: `(motion, plates, t) → shape` |
| `src/plate-motion/model/PlateMaterial.ts` | Which region a section point is in, its density and temperature (the probe) |
| `src/plate-motion/model/PlateMotionModel.ts` | The three-state machine and the clock |
| `src/plate-motion/view/PlateMotionCanvasNode.ts` | The painted boundary |
| `src/plate-motion/view/CrustChooserPanel.ts` | The three crust pieces: press to pick one up, or drag it into a zone |
| `src/plate-motion/view/PlateMotionLabelsNode.ts` | The drop zones and every name on the section |
| `src/plate-motion/view/PlateHandleNode.ts` | Manual mode: drag a plate, and the drag runs the clock |
| `src/plate-motion/view/PlayModeControl.ts` | Automatic / Manual |
| `src/common/view/GlobeFeaturePainter.ts` | **Sphere-on-a-disc path work** for the Earth globe |
| `scripts/build-data.ts` | Fetches and reshapes every dataset |
| `scripts/data/` | Fetch cache, GeoTIFF and netCDF readers, geodesy, contouring, emitters |

### Common components

### PlateTectonicsPanel

Every control panel and info box uses `PlateTectonicsPanel` so default/projector color
switching is automatic:

```typescript
import { PlateTectonicsPanel } from "../../common/PlateTectonicsPanel.js";
const panel = new PlateTectonicsPanel(content, { minWidth: CONTROL_PANEL_WIDTH });
```

### PlateTectonicsButtonOptions

SceneryStack's push/round buttons default to a 3-D look; every button here is flat.
Spread `FLAT_RESET_ALL_BUTTON_OPTIONS`, `FLAT_RECTANGULAR_BUTTON_OPTIONS` or
`FLAT_PLAY_PAUSE_STEP_BUTTON_OPTIONS` into the relevant options object, and use
`PLATE_TECTONICS_COMBO_BOX_OPTIONS` + `LIGHT_SURFACE_TEXT_FILL` for combo boxes.
Anything drawn on a light control surface (checkbox ticks, combo items) must use
`controlSurfaceTextColorProperty`, not `textColorProperty`.

### TimeModel

`PlateMotionModel` composes `TimeModel` for play/pause and elapsed wall-clock time.
Its schematic geological clock is `timeMillionsOfYearsProperty`. `EarthModel` has
no clock; it selects present-day data layers and the globe or flat map.

## Model

Physics and behavior: `doc/model.md`.

## Accessibility

The three required layers are wired up:

- `EarthScreenSummaryContent` builds a **live** `currentDetails` paragraph
  from the model — globe or flat map, layers and depth filter.
- Every control has an `accessibleName` from the `a11y` string group; several have
  `accessibleHelpText`.
- `EarthScreenView` sets an explicit `pdomOrder` ending at Reset All, and
  `EarthKeyboardHelpContent` documents moving the Earth and basic actions.

A11y strings live under `a11y.earth` in each locale JSON, exposed via
`StringManager.getEarthA11yStrings()`. Full checklist:
[Baton/ACCESSIBILITY.md](https://github.com/OpenLyceum/Baton/blob/main/ACCESSIBILITY.md).

## Compliance carve-outs

- `biome.json`: excludes `src/common/data/generated/`; `scripts/data/emit.ts` writes those files in a compact numeric layout that the formatter would expand.
- `build-data`: fetches and reshapes every dataset into `src/common/data/generated/` (`scripts/build-data.ts`; needs network).

## Design decisions

Deliberate departures from fleet conventions, kept here to explain them. No Baton check reads this section; exemptions a check needs stay under Compliance carve-outs.

- **Canvas painting instead of Scenery nodes** for the map and the cross-sections, for
  the performance reason above. The interactive controls are all standard sun components.

## Testing

| Path | Purpose |
|---|---|
| `tests/PlateReconstruction.test.ts` | Euler-pole rotation; plate speeds against published values |
| `tests/PlateEvolution.test.ts` | The mosaic staying closed; what each boundary rides; plate areas |
| `tests/EarthModel.test.ts` | Layer state, depth bands, view selection, reset |
| `tests/MapProjection.test.ts` | Projection round trips, 2:1 viewport, motion-arrow bearings |
| `tests/GlobeProjection.test.ts` | Orthographic projection and its inverse, visibility, bearings, camera |
| `tests/geophysicalData.test.ts` | Integrity of the generated datasets |
| `tests/Isostasy.test.ts` | Airy elevation, both branches, and the density expression |
| `tests/EarthStructure.test.ts` | PREM profile and the layer boundaries built on it |
| `tests/MantleGeotherm.test.ts` | Upper-mantle temperature bounds; both screens agreeing |
| `tests/CrossSectionScale.test.ts` | Two-band mapping, monotonicity, round trips |
| `tests/EarthCurvature.test.ts` | The bend onto the sphere, and its inverse |
| `tests/SceneCamera.test.ts` | Perspective projection, picking ray, framing solver |
| `tests/QuadRenderer.test.ts` | Depth sort, layer override, culling, flat shading |
| `tests/EarthBlockNode.test.ts` | The block's projection and its front-face inverse |
| `tests/TerrainColors.test.ts` | The elevation ramp on the block's surface |
| `tests/SectionPlacement.test.ts` | Both views agreeing about what a section point means |
| `tests/RangeLabelNode.test.ts` | Extent geometry in both views, the off-viewport clamp, the collapsed style |
| `tests/SectionRulerNode.test.ts` | Tick numbering and the ruler surviving a section that gives it no room |
| `tests/PlateMotionLabelsNode.test.ts` | Drop zones as drag targets: which side a release lands on, in both views |
| `tests/EarthMaterial.test.ts` | The two colour ramps and the combined mode |
| `tests/IsostaticRelaxation.test.ts` | Convergence, no overshoot, frame-rate independence |
| `tests/CrustModel.test.ts` | Slider → density → elevation chain, probe, reset |
| `tests/BoundaryRules.test.ts` | All 9 pairings × 2 motions; which side subducts |
| `tests/SlabCurve.test.ts` | Arc continuity and arc-length parameterisation |
| `tests/PlateGeometry.test.ts` | Rifting, subduction and collision as claims about the Earth |
| `tests/PlateMaterial.test.ts` | The probe resolving every region of the section |
| `tests/createParentDragListener.test.ts` | Map, globe and probe drags in a scaled window |
| `tests/screenSummaries.test.ts` | Summary text and announcements against model state |
| `tests/PlateMotionModel.test.ts` | The three-state machine and the clock |
| `tests/memory-leak.test.ts` | WeakRef + `forceGC` dispose regression |

Unit tests live only under root `tests/`, mirroring `src/`.

## Commands

`npm run build-data` regenerates every dataset from its public source and uses the network. The other scripts are the fleet set in `.github/AGENTS.md`.

## Development notes

### Working on this sim

### The generated data

`src/common/data/generated/` is written by `npm run build-data` and committed, so
normal builds are offline. Never hand-edit those files. To change what is in them,
change `scripts/build-data.ts` and re-run it; downloads are cached under `.cache/data/`
keyed by URL hash, so re-runs are fast and a changed query parameter re-fetches.

`tests/geophysicalData.test.ts` guards the regeneration: it checks structural
integrity and a few facts about the Earth (deep earthquakes cluster around the
Pacific; the Atlantic isochrons step out symmetrically from the ridge as they get
older). Run `npm test` after any regeneration.

`npm run build-data` with no arguments rebuilds everything. Naming steps —
`plate-model`, `land`, `earthquakes`, `volcanoes`, `seafloor-age`, `relief` — rebuilds
only those, so the PB2002 model can be regenerated without also pulling a newer
earthquake catalogue and a fresh DEM into an unrelated diff. `plate-model` covers the plates, their boundaries and the motion frames
together, because those three index into each other.

### Present-day geographic transforms

Earth draws source coordinates at the present day. Its canvas uses
`PlateReconstruction` at zero time as an identity transform, while motion arrows use
`PlateReconstruction.velocityAt` for present-day velocities. The retained motion
frames and rotation utilities have numerical tests, but no Earth clock or playback
controls. A frame index is **not** interchangeable with a plate index outside the
first `PLATES.length` entries.

### The three screens

`src/main.ts` owns the screen list. Keep `README.md`, the `package.json` description
and Baton's `structure/repos.json` descriptions and screen list aligned with it.
Do not describe the retained rotation utilities as an Earth playback feature.

`Earth` is data-driven: every geographic layer comes from a published dataset or
the documented hotspot list. `Crust` and `Plate Motion` are schematic and compute
their own geometry — they are where the cross-sections live.

`GlobeFeaturePainter` handles sphere-on-a-disc paths for the Earth globe: subdividing
long segments, cutting at the limb and closing polygons that run round the back.
It takes a `SurfaceTransform`; Earth's transform is the identity at zero time.

**On Plate Motion, time is a parameter, not an integrator.** `PlateGeometry` is a pure
function of elapsed time; nothing accumulates shape. That is what makes Rewind,
step-while-paused and the clock exact, and what makes every claim the screen makes
unit-testable without running a clock. Do not add per-frame mutation to it — see
[`doc/implementation-notes.md`](doc/implementation-notes.md#time-as-a-pure-parameter).

**Both schematic screens draw a 3-D block by default**, with the flat cross-section kept
as a switchable alternative (`SectionViewModel`). The block is rendered in software —
`SceneCamera` projects, `QuadRenderer` sorts faces back to front — rather than with
SceneryStack's `mobius`/three.js, to keep the projection a unit-tested pure function and
three.js out of the bundle. What that costs is a depth buffer and texturing; see
[`doc/implementation-notes.md`](doc/implementation-notes.md#the-3-d-block). **Draw-order
groups in `BLOCK_LAYER` are spaced ten apart** so a subclass can subdivide one — coplanar
faces on the front plane cannot be ordered by depth, so a collision there is a silent
z-order bug.

**Anything drawn over a section goes through `SectionPlacement`**, never through
`CrossSectionScale` directly, or it will be correct in one view and wrong in the other.

**Isostasy is the Crust screen's whole content**, and it deliberately diverges from
PhET in one place: the submarine branch accounts for water loading, which PhET omitted.
The provenance of every constant, including the `AIRY_REFERENCE_OFFSET_M` that PhET left
as a bare `- 3500`, is in [`doc/model.md`](doc/model.md#the-crust-screen).

**`Node` already has `bounds`, `scale()` and `renderer`**, so nodes holding a viewport, a
`CrossSectionScale` or a `QuadRenderer` name those fields `viewBounds`, `sectionScale` and
`faceRenderer`. Shadowing any of them breaks layout or rendering in ways that are hard to
trace.

### Rendering

The global map and the schematic cross-sections are `CanvasNode`s, not trees of
`Path`s, because camera changes move every projected geographic feature and the
schematic geometry evolves — see the rationale in each file's header and in
`doc/implementation-notes.md`. Text stays as Scenery `Text` so it can be localized
and reached by a screen reader.

Sphere-on-a-rectangle hazards (antimeridian wrapping, circumpolar rings, ring closure,
coastlines tearing at plate boundaries, the seams the datasets were cut along) are all
handled in `MapCanvasNode.appendPolyline`. Read its comments before touching it; each
rule is there because of a specific artifact.

The flat map **pans and zooms**, so ±180° is no longer reliably off screen and a
feature is traced relative to the camera rather than to the map's ±180° home. Both
global views therefore carry a camera in the *view*: `MapProjection` has a centre
longitude, a centre latitude and a zoom level, and `MapProjection.latitudeLimit` is
what makes vertical panning do nothing until the user zooms in — a bounded axis, not
an interaction rule. `EarthProjection.project` reports whether a point is on screen,
which on the flat map now means "inside the viewport" as well. The reasoning is in
[`doc/implementation-notes.md`](doc/implementation-notes.md#panning-and-zooming-the-flat-map).

The global map is drawn either flat or as a rotatable 3-D globe, from the same data.
`EarthCanvasNode` owns what they share — which layers exist, in what order, in what
colours — and each subclass supplies only what depends on the shape of the world: the
clip, the base map, and how a polyline of lon/lat becomes a canvas path. Anything that
draws geography (including `PlateOverlayNode`) is written against the `EarthProjection`
interface, whose `project` reports *whether* a point is visible as well as where it
goes. **A new layer added to `EarthCanvasNode` appears on both views for free; one
added to a subclass appears on only one, which is almost never what is wanted.**

Sphere-on-a-disc hazards — cutting at the limb, closing a fill that runs round the
back, 66°-long segments drawn as chords through the Earth, and the antimeridian seams
the dataset was cut along — are all handled in `GlobeCanvasNode`, and documented in
[`doc/implementation-notes.md`](doc/implementation-notes.md). The globe's camera lives
in the *view* (`EarthScreenView` resets it), because it is a camera, not
physics; `showGlobeProperty` is model state because it is a choice about what is shown.

### Colors

Every color is a `ProfileColorProperty` in `PlateTectonicsColors.ts`, including the
eight-entry `platePaletteColorProperties` used to tell neighbouring plates apart.
Canvas painting reads them through `.value.toCSS()`, and the canvas nodes link the
relevant properties so a Projector Mode switch repaints.

Boundary colors (red / cyan / violet) and earthquake-depth colors (yellow → orange →
magenta) have to stay mutually distinguishable *and* readable over the relief raster.
Check both profiles after changing any of them.

`seafloorAgeRampColorProperties` is a five-stop red → blue ramp, interpolated by age
rather than indexed, so the number of isochron ages and the number of color stops are
independent. Its young end deliberately sits near the divergent-boundary red — the
youngest crust *is* the crust at the ridge — and the two are kept apart by line width
and draw order instead of by hue.

### PWA

After `npm run build`, the sim is installable offline via Workbox
(`dist/manifest.webmanifest`). The relief raster is a build-time asset, so the offline
sim is complete.

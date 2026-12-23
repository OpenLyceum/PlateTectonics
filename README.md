# Plate Tectonics

[![CI](../../actions/workflows/ci.yml/badge.svg)](../../actions/workflows/ci.yml)

**[Launch the simulation](https://openlyceum.github.io/PlateTectonics/)**

Explore plate tectonics across three screens: a present-day map of the Earth,
crustal isostasy, and schematic plate motion. Built with
[SceneryStack](https://scenerystack.org/).

Start with a globe showing oceans and coastlines, then turn on layers to compare
plate boundaries, earthquakes, volcanoes, relief and seafloor age. Switch to a flat
map to compare patterns across the whole world.

## Features

**Earth** — a 3-D globe you can turn, or a flat map you can pan
and zoom, with the same present-day layers drawn on either. All layers start off;
turn them on to investigate where geological features coincide. Earth shows fixed
present-day geography, with motion arrows indicating current velocities. Geological
time evolves on the Plate Motion screen; the former Deep Time screen has been removed.

- **Plates**: a colour wash and outlines identifying the PB2002 tectonic plates.
- **Plate boundaries** from the PB2002 plate model, colour-coded divergent /
  convergent / transform.
- **Motion vectors**: each plate's absolute velocity, computed from its Euler pole and
  labelled in mm/year.
- **Earthquakes**: ~8 800 USGS events of M 5.8+ since 1990, sized by magnitude and
  coloured by depth, filterable to shallow, intermediate or deep.
- **Volcanoes and hotspots**: ~1 600 Holocene volcanoes plus the major mantle plumes.
- **Topography / bathymetry**: shaded relief rendered from the NOAA global DEM, so
  trenches, ridges and mountain belts are visible rather than implied.
- **Seafloor age (isochrons)**: lines of equal crustal age at 10, 20, 40 … 180 Ma,
  contoured from the EarthByte age grid. The youngest crust hugs every spreading
  ridge and the same ages appear at the same distance on both flanks, getting older
  out to the continental margins — seafloor spreading, drawn from the measurements.

**Crust** — three blocks of crust floating in the mantle: fixed oceanic on the left,
fixed continental on the right, and in the middle one whose temperature, composition
and thickness you set. Each settles to the height Airy isostasy puts it at, so a
thicker block stands higher *and* reaches deeper, and a denser one sinks. Zoom out from
the crust to the lithosphere to the whole Earth, and drag a probe through any of it to
read the temperature and density where it sits. Ported from the "Crust" tab of PhET's
Java simulation, with the water loading its isostasy omitted — which is what puts the
sea floor here at a realistic abyssal depth rather than a kilometre too shallow.

**Plate motion** — put two plates at a boundary, choose whether they converge or
diverge, and watch what follows over tens of millions of years. An ocean plate against
a continent subducts, digs a trench, and feeds a volcanic arc inland of it — the offset
set by how far the slab travelled before it was deep enough to melt. Two continents
cannot subduct, so they crumple into a mountain belt with a root beneath it, conserving
the crust's cross-sectional area. Two ocean plates rift apart and make new sea floor
that deepens as it cools. Combinations that have no physical answer, such as two
identical ocean plates converging, are refused rather than guessed at. Ported from the
"Plate Motion" tab; transform boundaries are out of scope, being motion into the page.

The science, the sources and the model's limits are documented in
[`doc/model.md`](doc/model.md); the code is documented in
[`doc/implementation-notes.md`](doc/implementation-notes.md).

## Quick Start

Requires **Node 26+** (run `nvm alias default 26` to select it locally). npm warns on
older Node, where scripts may fail. In Claude Code cloud sessions, `.claude/hooks/session-start.sh`
installs Node 26 and dependencies automatically.

```bash
npm install
npm start        # dev server → http://localhost:5173
```

## Scripts

| Command | Description |
|---|---|
| `npm start` / `npm run dev` | Start Vite dev server |
| `npm run build` | Type-check + production build → `dist/` |
| `npm run build:single` | Type-check + self-contained single-file HTML build |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run Vitest unit tests (includes memory-leak suite) |
| `npm run test:watch` | Vitest in watch mode |
| `npm run test:fuzz` | Playwright fuzz smoke: pointer (`?fuzz`) + keyboard (`?fuzzBoard`), with `?ea`, 30s each |
| `npm run test:fuzz -- 90` | Same fuzz for 90 seconds (`--duration 90` or `FUZZ_DURATION=90` also work) |
| `npm run test:fuzz:quick` | Shorter fuzz smoke (10s) |
| `npm run test:fuzz:long` | Longer fuzz smoke (300s) |
| `npm run test:soak` | By-hand leak soaks: headless, then browser |
| `npm run test:soak:headless` | Headless soak only (`tests/soak/headless.soak.ts`) |
| `npm run test:soak:browser` | Browser soak only (`tests/soak/browser.spec.ts`) |
| `npm run test:architecture` | Node tests of the dependency-cruiser and Biome plugin rules |
| `npm run check` | TypeScript type check (sources, scripts and tests) |
| `npm run watch` | TypeScript type check in watch mode |
| `npm run lint` | Biome check (warnings fail too) |
| `npm run check:unused` / `npm run knip` | Report unused files, exports, and dependencies (also a required CI step) |
| `npm run check:architecture` | dependency-cruiser layer and cycle rules on `src/` (also in pre-push, release and CI) |
| `npm run format` | Auto-format all files |
| `npm run fix` | Lint + auto-fix |
| `npm run icons` | Regenerate PNG icons from `public/icons/icon.svg` |
| `npm run release` | `check && lint && check:architecture && build && test`, then version patch + push tags |
| `npm run clean` | Remove `dist/` |
| `npm run build-data` | Re-fetch and regenerate every dataset (the only script that uses the network) |

`npm run build-data` writes `src/common/data/generated/`, which is committed — normal
builds never touch the network. Downloads are cached under `.cache/data/`.

## Tech Stack

| Tool | Version | Purpose |
|---|---|---|
| [SceneryStack](https://scenerystack.org/) | ^3.0.0 | Simulation framework |
| [Vite](https://vitejs.dev/) | ^8 | Build tool + dev server |
| [TypeScript](https://www.typescriptlang.org/) | ^7 | Type-safe JavaScript |
| [Biome](https://biomejs.dev/) | ^2.5 | Linting + formatting |
| [vite-plugin-pwa](https://vite-pwa-org.netlify.app/) | ^2 | PWA + service worker |

Localized in English, Spanish and French; ships default and projector colour profiles
and full Interactive Description support.

### Data sources

| Dataset | Source | Licence |
|---|---|---|
| Plate outlines, boundaries, Euler poles | Bird (2003), PB2002, doi:10.1029/2001GC000252, via [fraxen/tectonicplates](https://github.com/fraxen/tectonicplates) | ODC-BY 1.0 |
| Coastlines | [Natural Earth](https://www.naturalearthdata.com/) 1:110 m land | Public domain |
| Earthquakes | [USGS ANSS ComCat](https://earthquake.usgs.gov/fdsnws/event/1/) | Public domain |
| Volcanoes | [NOAA NCEI](https://www.ngdc.noaa.gov/hazel/) / Smithsonian GVP Holocene volcano list | Public domain |
| Elevation and bathymetry | [NOAA NCEI global DEM mosaic](https://gis.ngdc.noaa.gov/arcgis/rest/services/DEM_mosaics/DEM_global_mosaic/ImageServer) | Public domain |
| Age of the ocean floor | [EarthByte](https://www.earthbyte.org/category/resources/data-models/seafloor-age/) / Seton et al. (2020), doi:10.1029/2020GC009214 | CC BY 4.0 |

## License

GNU Affero General Public License v3.0 or later — see [OpenLyceum org license](https://github.com/OpenLyceum/.github/blob/main/LICENSE).

## Contributing

See [OpenLyceum contributing guidelines](https://github.com/OpenLyceum/.github/blob/main/CONTRIBUTING.md).
Report bugs via GitHub Issues; use org issue templates.

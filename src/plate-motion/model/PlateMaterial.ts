/**
 * PlateMaterial.ts
 *
 * What a point on the Plate Motion section is made of: which region it is in, how dense
 * that is and how hot. This is what the probe reads.
 *
 * The regions are tested in the reverse of the order the painters draw them — magma over
 * the plates, the plates over the slab, the slab over the mantle — so the probe always
 * reports the thing that is visibly under its tip, at the density it is painted with.
 *
 * Temperatures inside a plate follow a conductive gradient from its surface to its base,
 * where the painters use one representative temperature per layer. The slab and the magma
 * are each a single value in both.
 *
 * Pure, and unit-tested in tests/PlateMaterial.test.ts. Metres and kelvin.
 */

import { Vector2 } from "scenerystack/dot";
import { lidGeothermK, mantleAdiabatK, typicalGeothermK } from "../../common/model/MantleGeotherm.js";
import {
  AIR_DENSITY_KG_M3,
  LITHOSPHERIC_MANTLE_DENSITY_KG_M3,
  MAGMA_DENSITY_KG_M3,
  MAGMA_TEMPERATURE_K,
  MANTLE_DENSITY_KG_M3,
  SEAWATER_DENSITY_KG_M3,
  SLAB_DENSITY_KG_M3,
  SLAB_TEMPERATURE_K,
  SURFACE_TEMPERATURE_K,
} from "../../PlateTectonicsConstants.js";
import { type BoundaryGeometry, elevationAtX } from "./PlateGeometry.js";
import { type PlateType, plateProperties } from "./PlateType.js";

/** Everything the section can show at a point. */
type SectionRegion = "air" | "seawater" | "crust" | "lithosphere" | "slab" | "magma" | "mantle";

export type SectionMaterial = {
  readonly region: SectionRegion;
  readonly densityKgM3: number;
  readonly temperatureK: number;
};

/** A boundary with a plate on each side, at one moment. */
export type SectionBoundary = {
  readonly geometry: BoundaryGeometry;
  readonly left: PlateType;
  readonly right: PlateType;
};

/** Whether a point is inside a closed polygon, by counting edge crossings. */
function isInsidePolygon(points: readonly Vector2[], xM: number, elevationM: number): boolean {
  let inside = false;
  let previous = points[points.length - 1];
  for (const point of points) {
    if (previous && point.y > elevationM !== previous.y > elevationM) {
      const crossingXM = point.x + ((elevationM - point.y) * (previous.x - point.x)) / (previous.y - point.y);
      if (xM < crossingXM) {
        inside = !inside;
      }
    }
    previous = point;
  }
  return inside;
}

function isInMagma(geometry: BoundaryGeometry, xM: number, elevationM: number): boolean {
  return (
    isInsidePolygon(geometry.magma, xM, elevationM) ||
    isInsidePolygon(geometry.magmaConduit, xM, elevationM) ||
    geometry.magmaBlobs.some((blob) => Math.hypot(xM - blob.xM, elevationM - blob.elevationM) <= blob.radiusM)
  );
}

/**
 * Whether a point is inside the ribbon drawn about the slab's centreline.
 *
 * The ribbon has square ends, so a point nearest to either end of the centreline counts
 * only if it is beside the end segment and not beyond it.
 */
function isInSlab(geometry: BoundaryGeometry, xM: number, elevationM: number): boolean {
  const point = new Vector2(xM, elevationM);
  const { slab, slabHalfThicknessM } = geometry;
  let nearestM = Number.POSITIVE_INFINITY;
  let isBeyondEnd = false;

  for (let i = 1; i < slab.length; i++) {
    const start = slab[i - 1];
    const end = slab[i];
    if (!(start && end)) {
      continue;
    }
    const along = end.minus(start);
    const lengthSquared = along.magnitudeSquared;
    if (lengthSquared === 0) {
      continue;
    }
    const t = point.minus(start).dot(along) / lengthSquared;
    const distanceM = point.distance(start.plus(along.timesScalar(Math.min(1, Math.max(0, t)))));
    if (distanceM < nearestM) {
      nearestM = distanceM;
      isBeyondEnd = (i === 1 && t < 0) || (i === slab.length - 1 && t > 1);
    }
  }
  return nearestM <= slabHalfThicknessM && !isBeyondEnd;
}

/** Air above the section, or the sea where it is drawn. */
function fluidAt(elevationM: number, hasSeawater: boolean): SectionMaterial {
  const isWet = hasSeawater && elevationM < 0;
  return {
    region: isWet ? "seawater" : "air",
    densityKgM3: isWet ? SEAWATER_DENSITY_KG_M3 : AIR_DENSITY_KG_M3,
    temperatureK: SURFACE_TEMPERATURE_K,
  };
}

/**
 * What is at a point of the section.
 *
 * Pass null for `boundary` until both plates are down: the section is then open mantle
 * below sea level, which is how it is painted.
 */
export function materialAt(
  boundary: SectionBoundary | null,
  xM: number,
  elevationM: number,
  hasSeawater: boolean,
): SectionMaterial {
  const depthKm = -elevationM / 1000;
  if (!boundary) {
    return elevationM > 0
      ? fluidAt(elevationM, hasSeawater)
      : { region: "mantle", densityKgM3: MANTLE_DENSITY_KG_M3, temperatureK: typicalGeothermK(depthKm) };
  }

  const { geometry } = boundary;
  if (isInMagma(geometry, xM, elevationM)) {
    return { region: "magma", densityKgM3: MAGMA_DENSITY_KG_M3, temperatureK: MAGMA_TEMPERATURE_K };
  }

  const outline = xM < 0 ? geometry.left : geometry.right;
  const crustTopM = elevationAtX(outline.crustTop, xM);
  if (elevationM > crustTopM) {
    return fluidAt(elevationM, hasSeawater);
  }

  const lithosphereBaseM = elevationAtX(outline.lithosphereBase, xM);
  if (elevationM >= lithosphereBaseM) {
    const temperatureK = lidGeothermK(depthKm, -crustTopM / 1000, SURFACE_TEMPERATURE_K, -lithosphereBaseM / 1000);
    if (elevationM < elevationAtX(outline.crustBase, xM)) {
      return { region: "lithosphere", densityKgM3: LITHOSPHERIC_MANTLE_DENSITY_KG_M3, temperatureK };
    }
    const isNewFloor = Math.abs(xM) < geometry.newCrustHalfWidthM;
    const type = isNewFloor ? "youngOceanic" : xM < 0 ? boundary.left : boundary.right;
    return { region: "crust", densityKgM3: plateProperties(type).densityKgM3, temperatureK };
  }

  if (isInSlab(geometry, xM, elevationM)) {
    return { region: "slab", densityKgM3: SLAB_DENSITY_KG_M3, temperatureK: SLAB_TEMPERATURE_K };
  }
  return { region: "mantle", densityKgM3: MANTLE_DENSITY_KG_M3, temperatureK: mantleAdiabatK(depthKm) };
}

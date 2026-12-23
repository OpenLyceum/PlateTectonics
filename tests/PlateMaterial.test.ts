/**
 * PlateMaterial.test.ts
 *
 * The probe names what is under its tip: every region the section paints has to be
 * reachable, at the density it is painted with.
 */

import { describe, expect, it } from "vitest";
import {
  AIR_DENSITY_KG_M3,
  CONTINENTAL_PLATE_DENSITY_KG_M3,
  LITHOSPHERIC_MANTLE_DENSITY_KG_M3,
  MANTLE_DENSITY_KG_M3,
  OLD_OCEANIC_PLATE_DENSITY_KG_M3,
  SEAWATER_DENSITY_KG_M3,
  SLAB_DENSITY_KG_M3,
  YOUNG_OCEANIC_PLATE_DENSITY_KG_M3,
} from "../src/PlateTectonicsConstants.js";
import { boundaryGeometry } from "../src/plate-motion/model/PlateGeometry.js";
import { materialAt, type SectionBoundary } from "../src/plate-motion/model/PlateMaterial.js";

/** A continent on the left overriding old ocean floor from the right. */
function subduction(tMyr: number): SectionBoundary {
  return {
    geometry: boundaryGeometry("convergent", "continental", "oldOceanic", tMyr),
    left: "continental",
    right: "oldOceanic",
  };
}

describe("materialAt", () => {
  it("tells air, sea, crust, lithosphere and mantle apart", () => {
    const boundary = subduction(20);
    const at = (xM: number, elevationM: number) => materialAt(boundary, xM, elevationM, true);

    expect(at(-400000, 9000)).toMatchObject({ region: "air", densityKgM3: AIR_DENSITY_KG_M3 });
    expect(at(400000, -2000)).toMatchObject({ region: "seawater", densityKgM3: SEAWATER_DENSITY_KG_M3 });
    expect(at(-400000, -20000)).toMatchObject({ region: "crust", densityKgM3: CONTINENTAL_PLATE_DENSITY_KG_M3 });
    expect(at(400000, -7000)).toMatchObject({ region: "crust", densityKgM3: OLD_OCEANIC_PLATE_DENSITY_KG_M3 });
    expect(at(400000, -40000)).toMatchObject({
      region: "lithosphere",
      densityKgM3: LITHOSPHERIC_MANTLE_DENSITY_KG_M3,
    });
    expect(at(400000, -200000)).toMatchObject({ region: "mantle", densityKgM3: MANTLE_DENSITY_KG_M3 });
  });

  it("reads air where the sea has been switched off", () => {
    expect(materialAt(subduction(20), 400000, -2000, false).region).toBe("air");
  });

  it("finds the slab colder and denser than the mantle beside it", () => {
    const boundary = subduction(30);
    const inSlab = boundary.geometry.slab.find((point) => point.y < -180000);
    expect(inSlab).toBeDefined();
    const { x, y } = inSlab as { x: number; y: number };

    const slab = materialAt(boundary, x, y, true);
    const beside = materialAt(boundary, x + 300000, y, true);
    expect(slab).toMatchObject({ region: "slab", densityKgM3: SLAB_DENSITY_KG_M3 });
    expect(beside.region).toBe("mantle");
    expect(slab.temperatureK).toBeLessThan(beside.temperatureK - 500);
  });

  it("does not find slab beyond its tip", () => {
    const boundary = subduction(20);
    const slab = boundary.geometry.slab;
    const tip = slab[slab.length - 1];
    const before = slab[slab.length - 2];
    expect(tip && before).toBeTruthy();
    if (tip && before) {
      const ahead = tip.plus(tip.minus(before).normalized().timesScalar(5000));
      expect(materialAt(boundary, ahead.x, ahead.y, true).region).toBe("mantle");
    }
  });

  it("finds the melt that feeds the arc", () => {
    const boundary = subduction(40);
    const chamber = boundary.geometry.magma;
    const centreXM = chamber.reduce((sum, point) => sum + point.x, 0) / chamber.length;
    const centreYM = chamber.reduce((sum, point) => sum + point.y, 0) / chamber.length;
    expect(materialAt(boundary, centreXM, centreYM, true).region).toBe("magma");
  });

  it("reads new floor in a continental rift as ocean crust", () => {
    const boundary: SectionBoundary = {
      geometry: boundaryGeometry("divergent", "continental", "continental", 20),
      left: "continental",
      right: "continental",
    };
    expect(materialAt(boundary, 150000, -6000, true)).toMatchObject({
      region: "crust",
      densityKgM3: YOUNG_OCEANIC_PLATE_DENSITY_KG_M3,
    });
    expect(materialAt(boundary, 600000, -6000, true).densityKgM3).toBe(CONTINENTAL_PLATE_DENSITY_KG_M3);
  });

  it("is open mantle until both plates are down", () => {
    expect(materialAt(null, 0, -100000, true).region).toBe("mantle");
    expect(materialAt(null, 0, 5000, true).region).toBe("air");
  });
});

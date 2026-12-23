/**
 * MantleGeotherm.test.ts
 *
 * The upper mantle is close to 1400-1500 °C over hundreds of kilometres, because it
 * convects. A near-surface gradient carried on down would put it far past melting.
 */

import { describe, expect, it } from "vitest";
import { lidGeothermK, mantleAdiabatK, typicalGeothermK } from "../src/common/model/MantleGeotherm.js";
import { CrustModel } from "../src/crust/model/CrustModel.js";
import { SURFACE_TEMPERATURE_K } from "../src/PlateTectonicsConstants.js";
import { PlateMotionModel } from "../src/plate-motion/model/PlateMotionModel.js";

describe("the upper-mantle geotherm", () => {
  it.each([100, 200, 300])("stays within the range of real mantle at %i km", (depthKm) => {
    const celsius = typicalGeothermK(depthKm) - 273.15;
    expect(celsius).toBeGreaterThan(1300);
    expect(celsius).toBeLessThan(1600);
  });

  it("starts at the surface temperature and joins the adiabat without a step", () => {
    expect(typicalGeothermK(0)).toBe(SURFACE_TEMPERATURE_K);
    expect(lidGeothermK(49.999, 0, SURFACE_TEMPERATURE_K, 50)).toBeCloseTo(mantleAdiabatK(50), 0);
  });

  it.each([110, 200, 300])("reads the same on both schematic screens at %i km", (depthKm) => {
    const crust = new CrustModel();
    const plateMotion = new PlateMotionModel();
    plateMotion.setPlate("left", "continental");
    plateMotion.setPlate("right", "continental");
    const elevationM = -depthKm * 1000;
    expect(plateMotion.materialAtPoint(0, elevationM).temperatureK).toBeCloseTo(
      crust.temperatureAtPoint(0, elevationM),
      6,
    );
  });
});

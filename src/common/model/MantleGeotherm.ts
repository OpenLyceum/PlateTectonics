/**
 * MantleGeotherm.ts
 *
 * How hot the upper mantle is, for every screen that shows it.
 *
 * Two regimes, because heat crosses the upper mantle in two ways. The rigid lid at the
 * top *conducts*, so its temperature climbs steeply, from the surface to about 1400 °C in
 * roughly 100 km. Below the lid the rock is weak enough to *convect*, and a stirred fluid
 * keeps close to one adiabat: it warms only by being compressed, a fraction of a kelvin
 * per kilometre. Running the lid's gradient on down instead would put the mantle
 * thousands of kelvin above its melting point.
 *
 * Pure, and unit-tested in tests/MantleGeotherm.test.ts. Depths in km below sea level,
 * temperatures in kelvin.
 */

import {
  LITHOSPHERE_THICKNESS_KM,
  MANTLE_ADIABAT_K_PER_KM,
  MANTLE_POTENTIAL_TEMPERATURE_K,
  SURFACE_TEMPERATURE_K,
} from "../../PlateTectonicsConstants.js";

/** Temperature of the convecting mantle at a depth, K. */
export function mantleAdiabatK(depthKm: number): number {
  return MANTLE_POTENTIAL_TEMPERATURE_K + MANTLE_ADIABAT_K_PER_KM * Math.max(0, depthKm);
}

/**
 * Temperature at a depth inside or below a conductive lid, K.
 *
 * Linear from `topTemperatureK` at the top of the lid to the adiabat at its base, and the
 * adiabat from there down, so the two join without a step.
 */
export function lidGeothermK(
  depthKm: number,
  topDepthKm: number,
  topTemperatureK: number,
  baseDepthKm: number,
): number {
  if (depthKm >= baseDepthKm) {
    return mantleAdiabatK(depthKm);
  }
  if (depthKm <= topDepthKm) {
    return topTemperatureK;
  }
  const t = (depthKm - topDepthKm) / (baseDepthKm - topDepthKm);
  return topTemperatureK + t * (mantleAdiabatK(baseDepthKm) - topTemperatureK);
}

/** The geotherm under a typical lithosphere, where no particular plate is in question, K. */
export function typicalGeothermK(depthKm: number): number {
  return lidGeothermK(depthKm, 0, SURFACE_TEMPERATURE_K, LITHOSPHERE_THICKNESS_KM);
}

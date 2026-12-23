/**
 * UprightRulerBody.ts
 *
 * The body of the ruler when it stands upright, measuring depth and thickness.
 *
 * Not a `RulerNode`, because that spaces its ticks evenly and depth on these sections is
 * not drawn evenly: the flat view magnifies a shallow band and compresses everything below
 * it, and the block has perspective. Every tick here is projected on its own, so each one
 * is exactly at the depth it is numbered with, whichever view is showing and however it is
 * stretched. The numbers stay level instead of turning with the ruler.
 *
 * Built once per position and thrown away; the ruler node owns its disposal.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import { roundSymmetric, type Vector2 } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import { Node, Path, Text } from "scenerystack/scenery";
import PlateTectonicsColors from "../../PlateTectonicsColors.js";
import { FONTS } from "../PlateTectonicsViewConstants.js";
import type { SectionPlacement } from "./SectionPlacement.js";

/** Width of the body, view pixels: a tick, and a three-digit number beside it. */
export const UPRIGHT_RULER_WIDTH = 32;

/** Model metres between the finest ticks. Fine enough to read oceanic crust with. */
const FINE_TICK_M = 5000;

/** Closest two ticks, and two numbers, are drawn to one another, view pixels. */
const MIN_TICK_GAP = 3;
const MIN_LABEL_GAP = 12;

/** Lengths of a numbered tick and of a bare one, and the gap before the number. */
const LABELLED_TICK_LENGTH = 9;
const BARE_TICK_LENGTH = 5;
const LABEL_GAP = 2;

/** Where "km" is centred, measured down from the zero end, view pixels. */
const UNITS_OFFSET = 7;

/** One tick: the distance it stands for, and where it lands along the body. */
type UprightTick = { readonly distanceM: number; readonly pixel: number };

/**
 * Which ticks are drawn, and which of those carry a number.
 *
 * Coarse divisions claim their places first — the major ticks, then fifths of them, then
 * the rest — so what a squeezed ruler keeps is always the rounder number. The first
 * {@link UNITS_OFFSET} or so pixels are reserved for the units.
 * @internal Exported for unit tests; not part of the application API.
 */
export function fitUprightTicks(
  ticks: readonly UprightTick[],
  majorTickM: number,
): { readonly drawn: UprightTick[]; readonly labelled: UprightTick[] } {
  const drawn: UprightTick[] = [];
  const labelled: UprightTick[] = [];
  const labelPixels = [UNITS_OFFSET];
  const lastPixel = ticks[ticks.length - 1]?.pixel ?? 0;

  for (const divisionM of [majorTickM, majorTickM / 5, FINE_TICK_M]) {
    for (const tick of ticks) {
      if (tick.distanceM % divisionM !== 0 || drawn.includes(tick)) {
        continue;
      }
      if (drawn.some((other) => Math.abs(other.pixel - tick.pixel) < MIN_TICK_GAP)) {
        continue;
      }
      drawn.push(tick);

      const hasRoom =
        lastPixel - tick.pixel >= MIN_LABEL_GAP / 2 &&
        labelPixels.every((pixel) => Math.abs(pixel - tick.pixel) >= MIN_LABEL_GAP);
      if (hasRoom) {
        labelled.push(tick);
        labelPixels.push(tick.pixel);
      }
    }
  }
  return { drawn, labelled };
}

/**
 * The body hanging down from `position`, in view coordinates, or null when the section
 * leaves it no room at all.
 *
 * It stops at the bottom of the section: the flat view draws everything deeper *on* the
 * bottom edge, so ticks past it would pile up there under numbers that mean nothing.
 */
export function createUprightRulerBody(
  placement: SectionPlacement,
  position: Vector2,
  lengthM: number,
  majorTickM: number,
  unitsStringProperty: TReadOnlyProperty<string>,
): Node | null {
  const reachM = Math.min(lengthM, position.y - placement.bottomM);
  if (!(reachM > 0)) {
    return null;
  }

  const zero = placement.modelToView(position.x, position.y);
  const end = placement.modelToView(position.x, position.y - reachM);
  const pixelLength = zero.distance(end);
  if (!(pixelLength >= 1)) {
    return null;
  }

  const down = end.minus(zero).timesScalar(1 / pixelLength);
  const across = down.perpendicular;

  const ticks: UprightTick[] = [];
  for (let distanceM = 0; distanceM <= reachM; distanceM += FINE_TICK_M) {
    const point = placement.modelToView(position.x, position.y - distanceM);
    ticks.push({ distanceM, pixel: point.minus(zero).dot(down) });
  }
  const { drawn, labelled } = fitUprightTicks(ticks, majorTickM);

  const farZero = zero.plus(across.timesScalar(UPRIGHT_RULER_WIDTH));
  const farEnd = end.plus(across.timesScalar(UPRIGHT_RULER_WIDTH));
  const outline = new Path(new Shape().polygon([zero, end, farEnd, farZero]), {
    fill: PlateTectonicsColors.controlSurfaceColorProperty,
    stroke: PlateTectonicsColors.panelBorderColorProperty,
  });

  const tickShape = new Shape();
  for (const tick of drawn) {
    const point = zero.plus(down.timesScalar(tick.pixel));
    const length = labelled.includes(tick) ? LABELLED_TICK_LENGTH : BARE_TICK_LENGTH;
    tickShape.moveToPoint(point).lineToPoint(point.plus(across.timesScalar(length)));
  }

  /** Text beside the tick at `pixel`. */
  const label = (text: string | TReadOnlyProperty<string>, pixel: number): Text => {
    const anchor = zero.plus(down.timesScalar(pixel)).plus(across.timesScalar(LABELLED_TICK_LENGTH + LABEL_GAP));
    return new Text(text, {
      font: FONTS.RULER_TICK,
      fill: PlateTectonicsColors.controlSurfaceTextColorProperty,
      maxWidth: UPRIGHT_RULER_WIDTH - LABELLED_TICK_LENGTH - 2 * LABEL_GAP,
      left: anchor.x,
      centerY: anchor.y,
    });
  };

  return new Node({
    opacity: 0.92,
    children: [
      outline,
      new Path(tickShape, { stroke: PlateTectonicsColors.controlSurfaceTextColorProperty }),
      ...labelled.map((tick) => label(String(roundSymmetric(tick.distanceM / 1000)), tick.pixel)),
      ...(pixelLength >= 2 * UNITS_OFFSET ? [label(unitsStringProperty, UNITS_OFFSET)] : []),
    ],
  });
}

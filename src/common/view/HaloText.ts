/**
 * HaloText.ts
 *
 * Text with a heavy stroke of the halo colour behind it, for names drawn over a picture.
 *
 * What is under such a name can be anything from near-black mantle to near-white
 * continental crust, so no single text colour is readable over all of it. The halo carries
 * its own contrast with it.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import { Node, type NodeOptions, type TColor, Text } from "scenerystack/scenery";
import type { PhetFont } from "scenerystack/scenery-phet";
import PlateTectonicsColors from "../../PlateTectonicsColors.js";

/** Width of the stroke, half of which shows outside the letters, view pixels. */
const HALO_WIDTH = 3;

type SelfOptions = {
  font: PhetFont;
  fill: TColor;

  /** Longest the text is allowed to be drawn, view pixels. */
  maxTextWidth?: number;
};

export type HaloTextOptions = SelfOptions & NodeOptions;

export class HaloText extends Node {
  private readonly parts: readonly Text[];

  public constructor(text: string | TReadOnlyProperty<string>, providedOptions: HaloTextOptions) {
    const { font, fill, maxTextWidth = null, ...nodeOptions } = providedOptions;

    // Scenery fits a Text's letters to its bounds, and a stroke widens the bounds. The front
    // copy therefore carries the same stroke, unpainted, or its letters would drift out of
    // register with the halo along the line.
    const halo = new Text(text, {
      font,
      stroke: PlateTectonicsColors.labelHaloColorProperty,
      lineWidth: HALO_WIDTH,
      lineJoin: "round",
      opacity: 0.75,
    });
    const front = new Text(text, { font, fill, stroke: "transparent", lineWidth: HALO_WIDTH });

    super({ children: [halo, front], maxWidth: maxTextWidth });
    this.parts = [halo, front];
    this.mutate(nodeOptions);
  }

  public override dispose(): void {
    for (const part of this.parts) {
      part.dispose();
    }
    super.dispose();
  }
}

/**
 * PlateTectonicsViewConstants.ts
 *
 * Shared fonts, layout spacings, margins, and corner radii for panels, legends,
 * overlays, and controls across all three screens. Kept separate from
 * PlateTectonicsConstants.ts so model modules never depend on scenery-phet.
 */

import { PhetFont } from "scenerystack/scenery-phet";

/** Text styles shared by panels, legends, labels, and preferences. */
export const FONTS = {
  RULER_TICK: new PhetFont(9),
  CREDIT: new PhetFont(9.5),
  MICRO_LABEL: new PhetFont(10),
  CAPTION: new PhetFont(11),
  SMALL: new PhetFont(12),
  SMALL_BOLD: new PhetFont({ size: 12, weight: "bold" }),
  LABEL: new PhetFont(13),
  SUBHEADING: new PhetFont({ size: 13, weight: "bold" }),
  BODY: new PhetFont(14),
  PANEL_TITLE: new PhetFont({ size: 14, weight: "bold" }),
  SCREEN_TITLE: new PhetFont({ size: 17, weight: "bold" }),
  PREFERENCES_TITLE: new PhetFont({ size: 18, weight: "bold" }),
} as const;

/**
 * How the arrow and WASD keys move something across a picture: view pixels per press, the
 * finer step with Shift held, and the repeat while a key is down, ms.
 */
export const KEYBOARD_DRAG_OPTIONS = {
  dragDelta: 8,
  shiftDragDelta: 2,
  moveOnHoldDelay: 400,
  moveOnHoldInterval: 100,
} as const;

/** Gaps between controls, swatches, and sections, in screen pixels. */
export const SPACING = {
  HAIRLINE: 1,
  TIGHT: 2,
  RADIO_GROUP: 4,
  COMPACT_LIST: 5,
  CONTROL_ROW: 6,
  SECTION_TIGHT: 7,
  PANEL_ROW: 8,
  PANEL_SECTION: 10,
  PREFERENCES: 12,
  LEGEND_ITEMS: 13,
  HORIZONTAL_GROUP: 14,
} as const;

/** Insets for panels, readouts, and buttons, in screen pixels. */
export const MARGINS = {
  PROBE_X: 6,
  PROBE_Y: 4,
  ZOOM_BUTTON: 7,
  LEGEND_X: 10,
  LEGEND_Y: 6,
  LAYER_PANEL_Y: 8,
  PANEL_X: 12,
  PANEL_Y: 10,
} as const;

/** Corner radii beyond the shared PANEL_CORNER_RADIUS, in screen pixels. */
export const CORNER_RADII = {
  SWATCH: 2,
  BUTTON: 3,
  DROP_ZONE: 4,
} as const;

/**
 * EarthProbeNode.ts
 *
 * A probe the user drags through a cross-section; it reads out the temperature and
 * density of whatever it is sitting in.
 *
 * This replaces the three separate tools PhET's version had — a thermometer, a density
 * meter and a ruler. One probe reporting both quantities is better here for a reason
 * beyond tidiness: the point of the screen is that temperature and density are not
 * independent, and reading them at the same place at the same time is what makes that
 * legible.
 *
 * The reading is also a paragraph in the accessible description, and is announced whenever
 * the probe is put down.
 *
 * Draggable by pointer and by keyboard. Position is model metres and lives in the model; the transform
 * between model and view is supplied by the owning screen, so the probe stays correct
 * across a zoom change without knowing anything about zoom.
 */

import { DerivedProperty, type Property, type TReadOnlyProperty } from "scenerystack/axon";
import { type Bounds2, roundSymmetric, Vector2 } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import { StringUtils } from "scenerystack/phetcommon";
import { Circle, KeyboardDragListener, Node, type NodeOptions, Path, Text, VBox } from "scenerystack/scenery";
import { StringManager } from "../../i18n/StringManager.js";
import PlateTectonicsColors from "../../PlateTectonicsColors.js";
import { PANEL_CORNER_RADIUS } from "../../PlateTectonicsConstants.js";
import { createParentDragListener } from "../createParentDragListener.js";
import { PlateTectonicsPanel } from "../PlateTectonicsPanel.js";
import { FONTS, KEYBOARD_DRAG_OPTIONS, MARGINS, SPACING } from "../PlateTectonicsViewConstants.js";
import { describeSectionPoint, sectionPointDependencies } from "./sectionPointDescription.js";

const READOUT_FONT = FONTS.CAPTION;

/** Radius of the probe's tip, view pixels. */
const TIP_RADIUS = 5;

export type EarthProbeNodeOptions = {
  /** Model metres → view pixels, supplied by the owning screen's scale. */
  modelToView: (xM: number, elevationM: number) => Vector2;

  /** View pixels → model metres. */
  viewToModel: (viewX: number, viewY: number) => Vector2;

  /** Where the probe's tip may go, in view coordinates. */
  dragBounds: Bounds2;

  /** Temperature at a model point, K. */
  temperatureAt: (xM: number, elevationM: number) => number;

  /** Density at a model point, kg/m³. */
  densityAt: (xM: number, elevationM: number) => number;

  /**
   * Model properties that change what the probe is sitting in. Moving the thickness
   * slider has to update a stationary probe, because the rock under it has changed.
   */
  readoutDependencies: readonly TReadOnlyProperty<unknown>[];

  /** Accessible help text, from the owning screen's a11y strings. */
  probeAccessibleHelpText: TReadOnlyProperty<string>;
} & NodeOptions;

export class EarthProbeNode extends Node {
  /**
   * Re-places the probe from its unchanged model position.
   *
   * The owning screen calls this after swapping in a new scale. Without it the probe
   * would keep the view position it was last drawn at while the picture underneath it
   * changed scale, so it would end up pointing at the wrong depth — and reading out a
   * temperature and density for somewhere it is no longer sitting.
   */
  public readonly refreshPosition: () => void;

  public constructor(positionProperty: Property<Vector2>, providedOptions: EarthProbeNodeOptions) {
    const {
      modelToView,
      viewToModel,
      dragBounds,
      temperatureAt,
      densityAt,
      readoutDependencies,
      probeAccessibleHelpText,
      ...nodeOptions
    } = providedOptions;

    super(nodeOptions);

    const material = StringManager.getInstance().getMaterialStrings();

    this.cursor = "pointer";
    this.tagName = "div";
    this.focusable = true;
    this.accessibleName = material.probeStringProperty;
    this.accessibleHelpText = probeAccessibleHelpText;

    // ── The probe itself: a crosshair on a tip ────────────────────────────────
    const tip = new Circle(TIP_RADIUS, {
      fill: PlateTectonicsColors.controlSurfaceColorProperty,
      stroke: PlateTectonicsColors.accentColorProperty,
      lineWidth: 2,
    });
    const crosshair = new Path(
      new Shape()
        .moveTo(-TIP_RADIUS * 2.2, 0)
        .lineTo(TIP_RADIUS * 2.2, 0)
        .moveTo(0, -TIP_RADIUS * 2.2)
        .lineTo(0, TIP_RADIUS * 2.2),
      { stroke: PlateTectonicsColors.accentColorProperty, lineWidth: 1 },
    );

    // ── The readout, floating above the tip ───────────────────────────────────
    const readoutLine = (
      pattern: TReadOnlyProperty<string>,
      valueAt: (xM: number, elevationM: number) => number,
    ): { text: Text; property: TReadOnlyProperty<string> } => {
      const property = DerivedProperty.deriveAny([positionProperty, pattern, ...readoutDependencies], () => {
        const { x, y } = positionProperty.value;
        return StringUtils.fillIn(pattern.value, { value: roundSymmetric(valueAt(x, y)).toString() });
      });
      const text = new Text(property, {
        font: READOUT_FONT,
        fill: PlateTectonicsColors.controlSurfaceTextColorProperty,
      });
      return { text, property };
    };

    // Kelvin in the model, Celsius on screen: nobody reads a rock temperature in K.
    const temperature = readoutLine(
      material.probeTemperatureStringProperty,
      (xM, elevationM) => temperatureAt(xM, elevationM) - 273.15,
    );
    const density = readoutLine(material.probeDensityStringProperty, densityAt);

    const readout = new PlateTectonicsPanel(
      new VBox({ children: [temperature.text, density.text], spacing: SPACING.HAIRLINE }),
      {
        fill: PlateTectonicsColors.controlSurfaceColorProperty,
        stroke: PlateTectonicsColors.panelBorderColorProperty,
        cornerRadius: PANEL_CORNER_RADIUS,
        xMargin: MARGINS.PROBE_X,
        yMargin: MARGINS.PROBE_Y,
      },
    );

    this.children = [readout, crosshair, tip];

    // The same reading in words, with where it was taken.
    const readingPattern = StringManager.getInstance().getBlockViewA11yStrings().probeReadingStringProperty;
    const reading = DerivedProperty.deriveAny(
      [positionProperty, readingPattern, ...sectionPointDependencies(), ...readoutDependencies],
      () => {
        const { x, y } = positionProperty.value;
        return StringUtils.fillIn(readingPattern.value, {
          ...describeSectionPoint(positionProperty.value),
          temperature: roundSymmetric(temperatureAt(x, y) - 273.15).toString(),
          density: roundSymmetric(densityAt(x, y)).toString(),
        });
      },
    );
    this.accessibleParagraph = reading;

    // ── Follow the model position ─────────────────────────────────────────────
    const followPosition = (position: Vector2): void => {
      const view = modelToView(position.x, position.y);
      tip.center = view;
      crosshair.center = view;
      readout.centerX = view.x;
      // Above the tip by default, below it when there is no room above — otherwise the
      // readout slides off the top of the screen exactly when the probe is somewhere
      // interesting, like the base of the crust at the shallowest zoom.
      const above = view.y - TIP_RADIUS * 3 - readout.height;
      readout.top = above < dragBounds.minY ? view.y + TIP_RADIUS * 3 : above;
      // Keep it inside the viewport horizontally too, at the left and right edges.
      readout.left = Math.max(dragBounds.minX, Math.min(dragBounds.maxX - readout.width, readout.left));
    };
    positionProperty.link(followPosition);
    this.refreshPosition = () => followPosition(positionProperty.value);

    // ── Dragging, by pointer and by keyboard ──────────────────────────────────
    const viewPosition = (): Vector2 => modelToView(positionProperty.value.x, positionProperty.value.y);
    const moveToView = (viewPoint: Vector2): void => {
      const clamped = dragBounds.closestPointTo(viewPoint);
      positionProperty.value = viewToModel(clamped.x, clamped.y);
    };

    // Described once the probe has come to rest, not at every step on the way.
    const announceReading = (): void => this.addAccessibleObjectResponse(reading.value);

    // Carried by its offset from the pointer, so the tip keeps its place under the hand.
    let grabOffset = Vector2.ZERO;
    const dragListener = createParentDragListener(this, {
      start: (point) => {
        grabOffset = viewPosition().minus(point);
      },
      drag: (point) => moveToView(point.plus(grabOffset)),
      end: announceReading,
    });
    this.addInputListener(dragListener);

    const keyboardListener = new KeyboardDragListener({
      ...KEYBOARD_DRAG_OPTIONS,
      drag: (_event, listener) => moveToView(viewPosition().plus(listener.modelDelta)),
      end: announceReading,
    });
    this.addInputListener(keyboardListener);

    this.disposeEmitter.addListener(() => {
      positionProperty.unlink(followPosition);
      this.removeInputListener(keyboardListener);
      this.removeInputListener(dragListener);
      keyboardListener.dispose();
      dragListener.dispose();
      reading.dispose();
      density.property.dispose();
      temperature.property.dispose();
    });
  }
}

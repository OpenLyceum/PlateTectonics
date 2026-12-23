/**
 * createParentDragListener.test.ts
 *
 * A drag has to move things by the same distance in the layout however large the window
 * is. The layout is scaled to fit, so a drag of a given number of window pixels is a
 * different distance in it at every size.
 */

import { Property } from "scenerystack/axon";
import { Bounds2, Vector2 } from "scenerystack/dot";
import { type DragListener, type EventContext, Mouse, Node, Rectangle, SceneryEvent } from "scenerystack/scenery";
import { describe, expect, it } from "vitest";
import { attachGlobeRotation } from "../src/common/attachGlobeRotation.js";
import { attachMapNavigation } from "../src/common/attachMapNavigation.js";
import { GlobeProjection } from "../src/common/GlobeProjection.js";
import { MapProjection } from "../src/common/MapProjection.js";
import { EarthProbeNode } from "../src/common/view/EarthProbeNode.js";

const BOUNDS = new Bounds2(0, 0, 728, 364);
const NAME = new Property("Map");

/** Presses `target` with a mouse, moves it by `delta` *layout* pixels, and lets go. */
function dragBy(target: Node, scale: number, delta: Vector2): void {
  const parent = new Node({ scale, x: 40, children: [target] });
  const from = new Vector2(100, 100);
  const pointer = new Mouse(parent.localToGlobalPoint(from));
  const context = { domEvent: new MouseEvent("mousedown", { button: 0 }), activeElement: null };
  const event = new SceneryEvent<MouseEvent>(
    target.getUniqueTrail(),
    "down",
    pointer,
    context as unknown as EventContext<MouseEvent>,
  );
  event.currentTarget = target;
  const listener = target.inputListeners.find((candidate) => "press" in candidate) as DragListener;

  listener.press(event);
  pointer.point = parent.localToGlobalPoint(from.plus(delta));
  listener.drag(event);
  listener.release();
  parent.removeChild(target);
}

describe.each([0.5, 1, 2])("dragging in a window scaled by %d", (scale) => {
  it("moves the flat map with the pointer", () => {
    const projection = new MapProjection(BOUNDS);
    const start = projection.centerLongitudeProperty.value;
    const map = attachMapNavigation(new Rectangle(BOUNDS), { projection, accessibleNameProperty: NAME });
    dragBy(map, scale, new Vector2(100, 0));
    expect(projection.centerLongitudeProperty.value).toBeCloseTo(start - 100 * projection.degreesPerPixel, 6);
  });

  it("turns the globe with the pointer", () => {
    const projection = new GlobeProjection(BOUNDS);
    const start = projection.centerLatitudeProperty.value;
    const globe = attachGlobeRotation(new Rectangle(BOUNDS), { projection, accessibleNameProperty: NAME });
    dragBy(globe, scale, new Vector2(0, 20));
    expect(projection.centerLatitudeProperty.value).toBeCloseTo(start + 20 * projection.degreesPerPixel, 6);
  });

  it("carries the probe with the pointer", () => {
    const position = new Property(new Vector2(200, 200));
    const probe = new EarthProbeNode(position, {
      modelToView: (x, y) => new Vector2(x, y),
      viewToModel: (x, y) => new Vector2(x, y),
      dragBounds: BOUNDS,
      temperatureAt: () => 300,
      densityAt: () => 3000,
      readoutDependencies: [],
      probeAccessibleHelpText: NAME,
    });
    dragBy(probe, scale, new Vector2(60, -30));
    expect(position.value.x).toBeCloseTo(260, 6);
    expect(position.value.y).toBeCloseTo(170, 6);
    probe.dispose();
  });
});

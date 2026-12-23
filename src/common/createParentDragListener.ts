/**
 * createParentDragListener.ts
 *
 * A pointer drag reported in its target's *parent* frame, which is the frame everything on
 * these screens is laid out in.
 *
 * Scenery's pointer coordinates are global: they are window pixels, and the window scales
 * the whole layout to fit. Using a difference between two of them as a distance in the
 * layout is right only while that scale happens to be one, and on a larger display the
 * target runs ahead of the pointer by exactly the scale. So both points are converted
 * before anything is subtracted.
 */

import type { Vector2 } from "scenerystack/dot";
import { DragListener, type Node } from "scenerystack/scenery";

export type ParentDragCallbacks = {
  /** The press, in the parent frame. */
  start?: (point: Vector2) => void;

  /** Each movement: where the pointer is now and how far it came since the last one. */
  drag: (point: Vector2, delta: Vector2) => void;

  end?: () => void;
};

export function createParentDragListener(target: Node, callbacks: ParentDragCallbacks): DragListener {
  let lastPoint: Vector2 | null = null;

  return new DragListener({
    start: (event) => {
      lastPoint = target.globalToParentPoint(event.pointer.point);
      callbacks.start?.(lastPoint);
    },
    drag: (event) => {
      if (!lastPoint) {
        return;
      }
      const point = target.globalToParentPoint(event.pointer.point);
      const delta = point.minus(lastPoint);
      lastPoint = point;
      callbacks.drag(point, delta);
    },
    end: () => {
      lastPoint = null;
      callbacks.end?.();
    },
  });
}

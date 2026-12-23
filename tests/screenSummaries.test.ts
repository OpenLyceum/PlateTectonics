/**
 * screenSummaries.test.ts
 *
 * What the screens say about themselves has to agree with what they are doing.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import type { ScreenSummaryContent } from "scenerystack/sim";
import type { Utterance } from "scenerystack/utterance-queue";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CrustModel } from "../src/crust/model/CrustModel.js";
import { CrustScreenSummaryContent } from "../src/crust/view/CrustScreenSummaryContent.js";
import { EarthModel } from "../src/earth/model/EarthModel.js";
import { EarthScreenSummaryContent } from "../src/earth/view/EarthScreenSummaryContent.js";
import { PlateMotionModel } from "../src/plate-motion/model/PlateMotionModel.js";
import { PlateMotionScreenSummaryContent } from "../src/plate-motion/view/PlateMotionScreenSummaryContent.js";

/** Everything the summary's paragraphs currently say, as one string. */
function textOf(content: ScreenSummaryContent): string {
  return content
    .getSubtreeNodes()
    .map((node) => node.innerContent ?? "")
    .join(" ");
}

/** Records each context response as the words it was announced with. */
function record(content: ScreenSummaryContent): string[] {
  const heard: string[] = [];
  vi.spyOn(content, "addAccessibleContextResponse").mockImplementation((alertable) => {
    const { alert } = alertable as Utterance;
    heard.push(typeof alert === "string" ? alert : String((alert as TReadOnlyProperty<string>).value));
  });
  return heard;
}

afterEach(() => vi.restoreAllMocks());

describe("Plate Motion", () => {
  it("says whether the clock is running", () => {
    const model = new PlateMotionModel();
    const content = new PlateMotionScreenSummaryContent(model);
    expect(textOf(content)).not.toContain("clock is running");

    model.setPlate("left", "continental");
    model.setPlate("right", "oldOceanic");
    model.motionTypeProperty.value = "convergent";
    expect(textOf(content)).toContain("clock is running");

    model.rewind();
    expect(textOf(content)).toContain("clock is paused");

    model.isManualModeProperty.value = true;
    expect(textOf(content)).toContain("only while a plate handle is moved");
  });

  it("announces New Crust once, as it left things", () => {
    const model = new PlateMotionModel();
    const content = new PlateMotionScreenSummaryContent(model);
    model.setPlate("left", "continental");
    model.setPlate("right", "continental");
    model.motionTypeProperty.value = "divergent";

    const heard = record(content);
    model.newCrust();
    expect(heard).toEqual(["Both plates cleared and the clock set back to zero. Both drop zones are empty."]);
  });

  it("announces picking a piece up and placing it", () => {
    const model = new PlateMotionModel();
    const heard = record(new PlateMotionScreenSummaryContent(model));
    model.togglePiece("continental");
    model.activateZone("left");
    expect(heard[0]).toContain("Continental crust picked up");
    expect(heard[1]).toBe("Continental crust placed on the left. One drop zone has a plate; the other is empty.");
  });
});

describe("Earth", () => {
  it("mentions earthquake depths only while earthquakes are shown", () => {
    const model = new EarthModel();
    const content = new EarthScreenSummaryContent(model);
    expect(textOf(content)).toContain("No data layers are shown.");
    expect(textOf(content)).not.toContain("Earthquakes of all depths");

    model.showEarthquakesProperty.value = true;
    expect(textOf(content)).toContain("Earthquakes of all depths are shown.");
  });
});

describe("Crust", () => {
  it("gives the depth each zoom really reaches", () => {
    const model = new CrustModel();
    const content = new CrustScreenSummaryContent(model);
    expect(textOf(content)).toContain("down to 80 kilometres below sea level");
    model.zoomProperty.value = "lithosphere";
    expect(textOf(content)).toContain("down to 300 kilometres below sea level");
  });
});

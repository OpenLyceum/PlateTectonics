/**
 * PlateMotionScreenSummaryContent.ts
 *
 * The accessible screen summary for the Plate Motion screen.
 *
 * `currentDetailsContent` answers the questions the picture answers: what is at the
 * boundary, what it is doing, and how far through it is. The middle one names the
 * *behaviour* rather than the motion type — "the right plate is subducting beneath the
 * other" rather than "convergent" — because which plate goes down is the thing the screen
 * exists to teach, and it is not recoverable from the word "convergent" alone.
 */

import { DerivedStringProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { StringUtils } from "scenerystack/phetcommon";
import { ScreenSummaryContent } from "scenerystack/sim";
import { Utterance } from "scenerystack/utterance-queue";
import { createSectionViewDescription } from "../../common/view/sectionViewDescription.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { BoundaryBehavior, Side } from "../model/BoundaryRules.js";
import type { BoundaryEdit, PlateMotionModel } from "../model/PlateMotionModel.js";
import type { PlateType } from "../model/PlateType.js";
import { plateNameProperty } from "./plateNameProperty.js";

export class PlateMotionScreenSummaryContent extends ScreenSummaryContent {
  public constructor(model: PlateMotionModel) {
    const strings = StringManager.getInstance();
    const a11y = strings.getPlateMotionA11yStrings();
    const motion = strings.getPlateMotionStrings();

    const platesProperty = new DerivedStringProperty(
      [
        model.leftPlateTypeProperty,
        model.rightPlateTypeProperty,
        a11y.platesNoneStringProperty,
        a11y.platesOneStringProperty,
        a11y.platesBothStringProperty,
        motion.continentalStringProperty,
        motion.youngOceanicStringProperty,
        motion.oldOceanicStringProperty,
      ],
      (
        left: PlateType | null,
        right: PlateType | null,
        none: string,
        one: string,
        both: string,
        continental: string,
        youngOceanic: string,
        oldOceanic: string,
      ) => {
        if (left === null && right === null) {
          return none;
        }
        if (left === null || right === null) {
          return one;
        }
        const name = (type: PlateType): string =>
          type === "continental" ? continental : type === "youngOceanic" ? youngOceanic : oldOceanic;
        return StringUtils.fillIn(both, { left: name(left), right: name(right) });
      },
    );

    const motionDetailsProperty = new DerivedStringProperty(
      [
        model.behaviorProperty,
        model.subductingSideProperty,
        a11y.motionNoneStringProperty,
        a11y.motionSubductionStringProperty,
        a11y.motionCollisionStringProperty,
        a11y.motionRiftingStringProperty,
        a11y.sideLeftStringProperty,
        a11y.sideRightStringProperty,
      ],
      (
        behavior: BoundaryBehavior | null,
        side: Side | null,
        none: string,
        subduction: string,
        collision: string,
        rifting: string,
        leftWord: string,
        rightWord: string,
      ) => {
        if (behavior === null) {
          return none;
        }
        if (behavior === "collision") {
          return collision;
        }
        if (behavior === "rifting") {
          return rifting;
        }
        return StringUtils.fillIn(subduction, { side: side === "left" ? leftWord : rightWord });
      },
    );

    const timeDetailsProperty = new DerivedStringProperty(
      [
        model.timeMillionsOfYearsProperty,
        model.animationStartedProperty,
        model.isFinishedProperty,
        model.timeLimitMyrProperty,
        a11y.timeIdleStringProperty,
        a11y.timeRunningStringProperty,
        a11y.timeFinishedStringProperty,
      ],
      (
        tMyr: number,
        started: boolean,
        finished: boolean,
        limit: number,
        idle: string,
        running: string,
        done: string,
      ) => {
        if (!started) {
          return idle;
        }
        return finished
          ? StringUtils.fillIn(done, { value: toFixed(limit, 0) })
          : StringUtils.fillIn(running, { value: toFixed(tMyr, 0) });
      },
    );

    // Which mode is on decides what everything else on the screen does, so it is part of
    // the live description rather than something a reader has to go and check.
    // In automatic mode that includes whether the clock is actually running: Rewind and the
    // pause button both stop it, and a boundary that is standing still looks the same as one
    // that has yet to do anything.
    const modeDetailsProperty = new DerivedStringProperty(
      [
        model.isManualModeProperty,
        model.animationStartedProperty,
        model.isFinishedProperty,
        model.timer.isPlayingProperty,
        a11y.modeAutomaticStringProperty,
        a11y.modeAutomaticRunningStringProperty,
        a11y.modeAutomaticPausedStringProperty,
        a11y.modeManualStringProperty,
      ],
      (
        manual: boolean,
        started: boolean,
        finished: boolean,
        playing: boolean,
        automatic: string,
        running: string,
        paused: string,
        manualText: string,
      ) => {
        if (manual) {
          return manualText;
        }
        if (!started || finished) {
          return automatic;
        }
        return playing ? running : paused;
      },
    );

    const viewDetails = createSectionViewDescription(model.sectionView);

    const currentDetailsProperty = new DerivedStringProperty(
      [
        a11y.currentDetailsStringProperty,
        platesProperty,
        motionDetailsProperty,
        modeDetailsProperty,
        timeDetailsProperty,
        viewDetails,
      ],
      (pattern: string, platesText: string, motionText: string, modeText: string, timeText: string, viewText: string) =>
        StringUtils.fillIn(pattern, {
          plates: platesText,
          motion: motionText,
          mode: modeText,
          time: timeText,
          view: viewText,
        }),
    );

    super({
      playAreaContent: a11y.screenSummary.playAreaStringProperty,
      controlAreaContent: a11y.screenSummary.controlAreaStringProperty,
      currentDetailsContent: currentDetailsProperty,
      interactionHintContent: a11y.screenSummary.interactionHintStringProperty,
    });

    const boundaryUtterance = new Utterance();
    const onBehaviorChange = (behavior: BoundaryBehavior | null): void => {
      // Going back to no boundary is New Crust or Reset All, part-way through clearing
      // everything. The edit below describes it once that is finished.
      if (behavior === null) {
        return;
      }
      boundaryUtterance.alert = StringUtils.fillIn(a11y.responses.boundaryUpdatedPatternStringProperty.value, {
        plates: platesProperty.value,
        motion: motionDetailsProperty.value,
      });
      this.addAccessibleContextResponse(boundaryUtterance);
    };
    model.behaviorProperty.lazyLink(onBehaviorChange);

    // Each step of putting the boundary together: what it did, then what is on the two sides
    // as a result, or what is still to be chosen once both are down.
    const editUtterance = new Utterance();
    const onBoundaryEdit = (edit: BoundaryEdit): void => {
      const next = model.hasBothPlatesProperty.value ? a11y.motionNoneStringProperty.value : platesProperty.value;
      const name = "plate" in edit ? plateNameProperty(edit.plate).value : "";
      const side =
        "side" in edit ? (edit.side === "left" ? a11y.sideLeftStringProperty : a11y.sideRightStringProperty).value : "";
      const pattern = {
        pickedUp: a11y.responses.piecePickedUpStringProperty,
        putDown: a11y.responses.piecePutDownStringProperty,
        placed: a11y.responses.piecePlacedStringProperty,
        cleared: a11y.responses.zoneClearedStringProperty,
        newCrust: a11y.responses.newCrustStringProperty,
      }[edit.type];
      editUtterance.alert = StringUtils.fillIn(pattern.value, { name, side, next });
      this.addAccessibleContextResponse(editUtterance);
    };
    model.boundaryEditedEmitter.addListener(onBoundaryEdit);

    const finishedUtterance = new Utterance();
    const onFinishedChange = (finished: boolean): void => {
      if (finished) {
        finishedUtterance.alert = timeDetailsProperty.value;
        this.addAccessibleContextResponse(finishedUtterance);
      }
    };
    model.isFinishedProperty.lazyLink(onFinishedChange);

    this.disposeEmitter.addListener(() => {
      model.behaviorProperty.unlink(onBehaviorChange);
      model.isFinishedProperty.unlink(onFinishedChange);
      if (model.boundaryEditedEmitter.hasListener(onBoundaryEdit)) {
        model.boundaryEditedEmitter.removeListener(onBoundaryEdit);
      }
      currentDetailsProperty.dispose();
      viewDetails.dispose();
      modeDetailsProperty.dispose();
      timeDetailsProperty.dispose();
      motionDetailsProperty.dispose();
      platesProperty.dispose();
    });
  }
}

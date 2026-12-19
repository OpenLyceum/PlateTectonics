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
import type { PlateMotionModel } from "../model/PlateMotionModel.js";
import type { PlateType } from "../model/PlateType.js";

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
    const modeDetailsProperty = new DerivedStringProperty(
      [model.isManualModeProperty, a11y.modeAutomaticStringProperty, a11y.modeManualStringProperty],
      (manual: boolean, automatic: string, manualText: string) => (manual ? manualText : automatic),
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
    const onBehaviorChange = (): void => {
      boundaryUtterance.alert = StringUtils.fillIn(a11y.responses.boundaryUpdatedPatternStringProperty.value, {
        plates: platesProperty.value,
        motion: motionDetailsProperty.value,
      });
      this.addAccessibleContextResponse(boundaryUtterance);
    };
    model.behaviorProperty.lazyLink(onBehaviorChange);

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
      currentDetailsProperty.dispose();
      viewDetails.dispose();
      modeDetailsProperty.dispose();
      timeDetailsProperty.dispose();
      motionDetailsProperty.dispose();
      platesProperty.dispose();
    });
  }
}

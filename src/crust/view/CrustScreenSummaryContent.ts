/**
 * CrustScreenSummaryContent.ts
 *
 * The accessible screen summary for the Crust screen.
 *
 * `currentDetailsContent` is derived from the model, so a screen-reader user re-reading
 * the summary hears the same things a sighted user reads off the picture: how thick
 * and how dense the middle block is, how high it is floating, what the colours mean, how
 * far down the view reaches, and whether the section is drawn flat or as a block. The elevation sentence switches between "above" and
 * "below sea level" rather than reading out a negative number, because a block at
 * −4.2 km is a sea floor, and that is the fact worth hearing.
 */

import { DerivedStringProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { StringUtils } from "scenerystack/phetcommon";
import { ScreenSummaryContent } from "scenerystack/sim";
import { Utterance } from "scenerystack/utterance-queue";
import type { ColorMode } from "../../common/model/ColorMode.js";
import { createSectionViewDescription } from "../../common/view/sectionViewDescription.js";
import { StringManager } from "../../i18n/StringManager.js";
import { CRUST_ZOOM_DEPTH_KM, LITHOSPHERE_ZOOM_DEPTH_KM } from "../../PlateTectonicsConstants.js";
import type { CrustModel, CrustZoom } from "../model/CrustModel.js";

export class CrustScreenSummaryContent extends ScreenSummaryContent {
  public constructor(model: CrustModel) {
    const a11y = StringManager.getInstance().getCrustA11yStrings();

    const crustDetailsProperty = new DerivedStringProperty(
      [model.crustThicknessProperty, model.crustDensityProperty, a11y.crustDetailsStringProperty],
      (thicknessM: number, density: number, pattern: string) =>
        StringUtils.fillIn(pattern, { thickness: toFixed(thicknessM / 1000, 0), density: toFixed(density, 0) }),
    );

    const elevationDetailsProperty = new DerivedStringProperty(
      [model.crustElevationProperty, a11y.elevationAboveStringProperty, a11y.elevationBelowStringProperty],
      (elevationM: number, above: string, below: string) => {
        const km = toFixed(Math.abs(elevationM / 1000), 1);
        return StringUtils.fillIn(elevationM >= 0 ? above : below, { value: km });
      },
    );

    const colorModeDetailsProperty = new DerivedStringProperty(
      [
        model.colorModeProperty,
        a11y.colorModeDetailsStringProperty,
        a11y.modeDensityStringProperty,
        a11y.modeTemperatureStringProperty,
        a11y.modeBothStringProperty,
      ],
      (mode: ColorMode, pattern: string, density: string, temperature: string, both: string) => {
        const name = mode === "density" ? density : mode === "temperature" ? temperature : both;
        return StringUtils.fillIn(pattern, { mode: name });
      },
    );

    const zoomDetailsProperty = new DerivedStringProperty(
      [
        model.zoomProperty,
        a11y.zoomDetailsStringProperty,
        a11y.extentCrustStringProperty,
        a11y.extentLithosphereStringProperty,
        a11y.extentEarthStringProperty,
      ],
      (zoom: CrustZoom, pattern: string, crust: string, lithosphere: string, earth: string) => {
        const extent =
          zoom === "crust"
            ? StringUtils.fillIn(crust, { depth: CRUST_ZOOM_DEPTH_KM })
            : zoom === "lithosphere"
              ? StringUtils.fillIn(lithosphere, { depth: LITHOSPHERE_ZOOM_DEPTH_KM })
              : earth;
        return StringUtils.fillIn(pattern, { extent });
      },
    );

    const viewDetails = createSectionViewDescription(model.sectionView);

    const currentDetailsProperty = new DerivedStringProperty(
      [
        a11y.currentDetailsStringProperty,
        crustDetailsProperty,
        elevationDetailsProperty,
        colorModeDetailsProperty,
        zoomDetailsProperty,
        viewDetails,
      ],
      (pattern: string, crust: string, elevation: string, colorMode: string, zoom: string, view: string) =>
        StringUtils.fillIn(pattern, { crust, elevation, colorMode, zoom, view }),
    );

    super({
      playAreaContent: a11y.screenSummary.playAreaStringProperty,
      controlAreaContent: a11y.screenSummary.controlAreaStringProperty,
      currentDetailsContent: currentDetailsProperty,
      interactionHintContent: a11y.screenSummary.interactionHintStringProperty,
    });

    const crustUtterance = new Utterance();
    const onTargetElevationChange = (targetElevationM: number): void => {
      const km = toFixed(Math.abs(targetElevationM / 1000), 1);
      const elevationText = StringUtils.fillIn(
        targetElevationM >= 0 ? a11y.elevationAboveStringProperty : a11y.elevationBelowStringProperty,
        { value: km },
      );
      crustUtterance.alert = StringUtils.fillIn(a11y.responses.crustAdjustedPatternStringProperty.value, {
        crust: crustDetailsProperty.value,
        elevation: elevationText,
      });
      this.addAccessibleContextResponse(crustUtterance);
    };
    model.targetElevationProperty.lazyLink(onTargetElevationChange);

    const zoomUtterance = new Utterance();
    const onZoomChange = (): void => {
      zoomUtterance.alert = zoomDetailsProperty.value;
      this.addAccessibleContextResponse(zoomUtterance);
    };
    model.zoomProperty.lazyLink(onZoomChange);

    const colorModeUtterance = new Utterance();
    const onColorModeChange = (): void => {
      colorModeUtterance.alert = colorModeDetailsProperty.value;
      this.addAccessibleContextResponse(colorModeUtterance);
    };
    model.colorModeProperty.lazyLink(onColorModeChange);

    this.disposeEmitter.addListener(() => {
      model.targetElevationProperty.unlink(onTargetElevationChange);
      model.zoomProperty.unlink(onZoomChange);
      model.colorModeProperty.unlink(onColorModeChange);
      currentDetailsProperty.dispose();
      viewDetails.dispose();
      zoomDetailsProperty.dispose();
      colorModeDetailsProperty.dispose();
      elevationDetailsProperty.dispose();
      crustDetailsProperty.dispose();
    });
  }
}

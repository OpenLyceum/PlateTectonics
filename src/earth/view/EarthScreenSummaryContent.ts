/**
 * EarthScreenSummaryContent.ts
 *
 * The accessible screen summary: what the play area holds, what the controls do,
 * a live description of the current state, and a hint for getting started.
 *
 * `currentDetailsContent` is derived from the model, so a screen-reader user who
 * re-reads the summary always hears which view is on screen, which data layers are
 * drawn, and which earthquake depths pass the filter. All geography is present-day.
 */

import { DerivedStringProperty, PatternStringProperty } from "scenerystack/axon";
import { ScreenSummaryContent } from "scenerystack/sim";
import { Utterance } from "scenerystack/utterance-queue";
import { StringManager } from "../../i18n/StringManager.js";
import type { EarthModel } from "../model/EarthModel.js";
import type { EarthquakeDepthFilter } from "../model/EarthquakeDepthFilter.js";

export class EarthScreenSummaryContent extends ScreenSummaryContent {
  public constructor(model: EarthModel) {
    const strings = StringManager.getInstance();
    const a11y = strings.getEarthA11yStrings();
    const layerStrings = strings.getLayerStrings();

    // Which view is on screen.
    const viewDescriptionProperty = new DerivedStringProperty(
      [model.showGlobeProperty, a11y.viewDetails.globalStringProperty, a11y.viewDetails.globeStringProperty],
      (showGlobe: boolean, global: string, globe: string) => (showGlobe ? globe : global),
    );

    // Which layers are switched on, listed by name.
    const layerListProperty = new DerivedStringProperty(
      [
        model.showPlatesProperty,
        model.showBoundariesProperty,
        model.showVectorsProperty,
        model.showEarthquakesProperty,
        model.showVolcanoesProperty,
        model.showTopographyProperty,
        model.showSeafloorAgeProperty,
        layerStrings.platesStringProperty,
        layerStrings.plateBoundariesStringProperty,
        layerStrings.motionVectorsStringProperty,
        layerStrings.earthquakesStringProperty,
        layerStrings.volcanoesStringProperty,
        layerStrings.topographyStringProperty,
        layerStrings.seafloorAgeStringProperty,
      ],
      (
        plates: boolean,
        boundaries: boolean,
        vectors: boolean,
        earthquakes: boolean,
        volcanoes: boolean,
        topography: boolean,
        seafloorAge: boolean,
        platesName: string,
        boundariesName: string,
        vectorsName: string,
        earthquakesName: string,
        volcanoesName: string,
        topographyName: string,
        seafloorAgeName: string,
      ) =>
        [
          plates ? platesName : null,
          boundaries ? boundariesName : null,
          vectors ? vectorsName : null,
          earthquakes ? earthquakesName : null,
          volcanoes ? volcanoesName : null,
          topography ? topographyName : null,
          seafloorAge ? seafloorAgeName : null,
        ]
          .filter((name): name is string => name !== null)
          .join(", "),
    );
    const layersWithListProperty = new PatternStringProperty(a11y.layersDetailsStringProperty, {
      layers: layerListProperty,
    });
    const layersDescriptionProperty = new DerivedStringProperty(
      [layerListProperty, layersWithListProperty, a11y.noLayersStringProperty],
      (list: string, withLayers: string, none: string) => (list === "" ? none : withLayers),
    );

    // Which earthquake depths pass the filter. Said only while the layer is on: the filter
    // keeps its setting without it, but then no earthquakes are shown at any depth.
    const depthDescriptionProperty = new DerivedStringProperty(
      [
        model.showEarthquakesProperty,
        model.earthquakeDepthFilterProperty,
        a11y.depthDetails.allStringProperty,
        a11y.depthDetails.shallowStringProperty,
        a11y.depthDetails.intermediateStringProperty,
        a11y.depthDetails.deepStringProperty,
      ],
      (
        showEarthquakes: boolean,
        filter: EarthquakeDepthFilter,
        all: string,
        shallow: string,
        intermediate: string,
        deep: string,
      ) => {
        if (!showEarthquakes) {
          return "";
        }
        if (filter === "shallow") {
          return shallow;
        }
        if (filter === "intermediate") {
          return intermediate;
        }
        return filter === "deep" ? deep : all;
      },
    );

    const currentDetailsProperty = new PatternStringProperty(a11y.currentDetailsStringProperty, {
      view: viewDescriptionProperty,
      layers: layersDescriptionProperty,
      depths: depthDescriptionProperty,
    });

    super({
      playAreaContent: a11y.screenSummary.playAreaStringProperty,
      controlAreaContent: a11y.screenSummary.controlAreaStringProperty,
      currentDetailsContent: currentDetailsProperty,
      interactionHintContent: a11y.screenSummary.interactionHintStringProperty,
    });

    const viewUtterance = new Utterance();
    const onViewChange = (showGlobe: boolean): void => {
      viewUtterance.alert = showGlobe
        ? a11y.responses.viewSwitchedGlobeStringProperty
        : a11y.responses.viewSwitchedMapStringProperty;
      this.addAccessibleContextResponse(viewUtterance);
    };
    model.showGlobeProperty.lazyLink(onViewChange);

    const layersUtterance = new Utterance();
    const onLayersChange = (description: string): void => {
      layersUtterance.alert = description;
      this.addAccessibleContextResponse(layersUtterance);
    };
    layersDescriptionProperty.lazyLink(onLayersChange);

    const depthUtterance = new Utterance();
    const onDepthChange = (): void => {
      if (!model.showEarthquakesProperty.value) {
        return;
      }
      depthUtterance.alert = depthDescriptionProperty.value;
      this.addAccessibleContextResponse(depthUtterance);
    };
    model.earthquakeDepthFilterProperty.lazyLink(onDepthChange);

    this.disposeEmitter.addListener(() => {
      model.showGlobeProperty.unlink(onViewChange);
      layersDescriptionProperty.unlink(onLayersChange);
      model.earthquakeDepthFilterProperty.unlink(onDepthChange);
      currentDetailsProperty.dispose();
      depthDescriptionProperty.dispose();
      layersDescriptionProperty.dispose();
      layersWithListProperty.dispose();
      layerListProperty.dispose();
      viewDescriptionProperty.dispose();
    });
  }
}

/**
 * sectionPointDescription.ts
 *
 * Where a point of the cross-section is, in words: its elevation against sea level and its
 * distance from the centre. Shared by the probe and the ruler, the two things the user
 * puts somewhere on the section.
 */

import { toFixed, type Vector2 } from "scenerystack/dot";
import { StringUtils } from "scenerystack/phetcommon";
import { StringManager } from "../../i18n/StringManager.js";

/** Kilometres, to a tenth where the whole number would lose something worth hearing. */
function kilometres(lengthM: number): string {
  const km = Math.abs(lengthM) / 1000;
  return toFixed(km, km < 10 ? 1 : 0);
}

/** The string Properties {@link describeSectionPoint} reads, for a derivation to depend on. */
export function sectionPointDependencies() {
  const strings = StringManager.getInstance().getBlockViewA11yStrings();
  return [
    strings.aboveSeaLevelStringProperty,
    strings.belowSeaLevelStringProperty,
    strings.leftOfCentreStringProperty,
    strings.rightOfCentreStringProperty,
  ];
}

/** The `elevation` and `distance` placeholders for a point in model metres. */
export function describeSectionPoint(position: Vector2): { elevation: string; distance: string } {
  const strings = StringManager.getInstance().getBlockViewA11yStrings();
  const elevationPattern = position.y >= 0 ? strings.aboveSeaLevelStringProperty : strings.belowSeaLevelStringProperty;
  const distancePattern = position.x >= 0 ? strings.rightOfCentreStringProperty : strings.leftOfCentreStringProperty;
  return {
    elevation: StringUtils.fillIn(elevationPattern.value, { value: kilometres(position.y) }),
    distance: StringUtils.fillIn(distancePattern.value, { value: kilometres(position.x) }),
  };
}

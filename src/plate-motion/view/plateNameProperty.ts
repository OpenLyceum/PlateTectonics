/**
 * plateNameProperty.ts
 *
 * The localized name of one kind of crust, for the crust chooser and for everything that
 * describes the boundary in words.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import { StringManager } from "../../i18n/StringManager.js";
import type { PlateType } from "../model/PlateType.js";

export function plateNameProperty(type: PlateType): TReadOnlyProperty<string> {
  const motion = StringManager.getInstance().getPlateMotionStrings();
  return {
    continental: motion.continentalStringProperty,
    youngOceanic: motion.youngOceanicStringProperty,
    oldOceanic: motion.oldOceanicStringProperty,
  }[type];
}

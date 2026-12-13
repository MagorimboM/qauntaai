/**
 * recipeComponents.ts
 *
 * The constants for the three sections a recipe is made of (materials, labour,
 * overheads): the list of sections, their labels, and the word for one item of
 * each. The types that go with them are in quantityTakeOff.response.ts.
 */

import type { CatalogueKind } from "@/modules/quantityTakeoff/contracts/quantityTakeOff.request";
import type { ComponentSection } from "@/modules/quantityTakeoff/contracts/quantityTakeOff.response";

export const COMPONENT_SECTIONS: ComponentSection[] = [
  "materials",
  "labour",
  "overheads",
];

export const SECTION_LABEL: Record<ComponentSection, string> = {
  materials: "Materials",
  labour: "Labour",
  overheads: "Overheads",
};

// The word for ONE item of a section, used in "Create new material"
export const SECTION_KIND: Record<ComponentSection, CatalogueKind> = {
  materials: "material",
  labour: "labour",
  overheads: "overhead",
};
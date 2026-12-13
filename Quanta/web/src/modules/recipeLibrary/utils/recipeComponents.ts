/**
 * recipeComponents.ts
 *
 * The constants for the three sections a recipe is made of (materials, labour,
 * overheads): their order, their labels and the word for one item of each.
 */

import type { CatalogueKind } from "@/modules/recipeLibrary/contracts/recipeLibrary.request.contracts";
import type { ComponentSection } from "@/modules/recipeLibrary/contracts/recipeLibrary.response.contracts";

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
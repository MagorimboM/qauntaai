/**
 * recipeClassNames.ts
 *
 * getRecipeClassNames: the names of the building classes and site classes a
 * recipe is linked to, for the list rows and the details panel.
 */

import type {
  Recipe,
  RecipeWithClassNames,
} from "@/modules/recipeLibrary/contracts/recipeLibrary.response.contracts";

// The building classes and site classes a recipe is linked to, by name, for
// the list rows and the details panel.
//
// TODO :: [backend] The recipe responses don't carry these yet. Add
// `buildingClassNames: string[]` and `siteClassNames: string[]` to Recipe (and
// return them from getRecipes and updateRecipe). Until then both lists are
// empty and the screens show a dash. A recipe with no site class is meant for
// any site.
//
// This replaces getRecipeClassification (recipeClassification.ts), which looks
// up fixed lists that no longer match the user's own classes. Delete that file
// once nothing imports it.
export function getRecipeClassNames(recipe: Recipe): {
  building: string[];
  site: string[];
} {
  const fields = recipe as RecipeWithClassNames;
  return {
    building: fields.buildingClassNames ?? [],
    site: fields.siteClassNames ?? [],
  };
}
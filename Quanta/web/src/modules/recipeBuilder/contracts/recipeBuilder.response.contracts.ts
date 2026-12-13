/**
 * recipeBuilder.response.contracts.ts
 *
 * The shapes of what the backend sends to the recipe builder (recipe types,
 * site conditions, building and site classes, material search results and the
 * created recipe), plus the form state the builder keeps while the recipe is
 * being made.
 */

// A trade category. The same list classifies recipes and the materials in them.
export type Category = {
  id: string;
  name: string;
};

// A ground condition a recipe can be built for (muddy, sandy, coastal...)
export type SiteCondition = {
  id: string;
  name: string;
};

// A building class a recipe can suit (Residential, Commercial...)
export type BuildingClassOption = {
  id: string;
  name: string;
  description: string;
};

// A site (soil reactivity) class a recipe can suit (Class A, Class S...)
export type SiteClassOption = {
  id: string;
  name: string;
  description: string;
};

// A material found by the search, with the unit its quantities are measured in
export type MaterialSearchResult = {
  id: string;
  name: string;
  unit: string;
};

export type CreateRecipeResponse = {
  id: string;
  name: string;
};

// The recipe form's text fields
export type RecipeForm = {
  name: string;
  description: string;
  unit: string;
  categoryId: string;
};

// A material added to the recipe. The quantity stays text while the user types
// (so "0." or an empty box is fine) and becomes a number on save.
export type SelectedIngredient = {
  materialId: string;
  name: string;
  unit: string;
  quantity: string;
};
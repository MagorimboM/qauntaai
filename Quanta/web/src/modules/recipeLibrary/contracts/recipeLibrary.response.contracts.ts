/**
 * recipeLibrary.response.contracts.ts
 *
 * The shapes of everything the backend sends back to the recipe library
 * (recipes, categories, classes, the catalogue), plus the types the library's
 * own screens use for their state and rows.
 */

import type { Dispatch, SetStateAction } from "react";
import type { CatalogueKind } from "@/modules/recipeLibrary/contracts/recipeLibrary.request.contracts";

// One line of a recipe: a material and how much of it goes into 1 unit of the
// recipe. `id` is the line's own id (used when editing), not the material's.
export type RecipeMaterial = {
  id: string;
  name: string;
  quantity: number;
  unit: string;
};

// A trade category, with how many live (not archived) recipes it holds
export type Category = {
  companyId: string;
  companyName: string;
  categoryName: string;
  categoryId: string;
  numberOfRecipes: number;
};

// A recipe: what goes into ONE unit of work (`recipeUnit`, for example m²)
export type Recipe = {
  categoryId: string;
  categoryName: string;
  recipeId: string;
  recipeName: string;
  recipeDescription: string;
  recipeUnit: string;
  recipeMaterials: RecipeMaterial[];
};

export type UserRecipeCategoriesResponse = {
  companyId: string;
  companyName: string;
  categories: Category[];
};

// archivedCount: how many archived recipes the same filters would find, for
// the "Show Archived" button
export type GetRecipesResponse = {
  totalCount: number;
  archivedCount: number;
  page: number;
  limit: number;
  recipes: Recipe[];
};

export type ArchiveRecipeResponse = {
  recipeId: string;
  isArchived: boolean;
};

export type DeleteRecipeResponse = {
  success: boolean;
  deletedRecipeId: string;
};

// A site class (soil reactivity, AS 2870), with how many of the company's live
// recipes are linked to it
export type SiteClassItem = {
  siteClassId: string;
  siteClassName: string;
  siteClassDescription: string;
  numberOfRecipes: number;
};

// A building class (NCC), with how many of the company's live recipes are
// linked to it
export type BuildingClassItem = {
  buildingClassId: string;
  buildingClassName: string;
  buildingClassDescription: string;
  numberOfRecipes: number;
};

// A wind class (AS 4055, for example N2), with how many of the company's live
// recipes are linked to it
export type WindClassItem = {
  windClassId: string;
  windClassName: string;
  windClassDescription: string;
  numberOfRecipes: number;
};

// A newly added site class. It has no recipes yet.
export type CreateSiteClassResponse = SiteClassItem;

// A newly added building class. It has no recipes yet.
export type CreateBuildingClassResponse = BuildingClassItem;

// A newly added wind class. It has no recipes yet.
export type CreateWindClassResponse = WindClassItem;

// The options for the selectors at the top of the library and the Create
// recipe form
export type GetRecipeClassificationsResponse = {
  siteClass: SiteClassItem[];
  buildingClass: BuildingClassItem[];
  windClass: WindClassItem[];
};

export type CatalogueCategory = { id: string; name: string };

// A cost centre as the recipe form lists it: "3100.10 Masonry" is code 3100,
// sub code 10, name Masonry
export type CostCenterItem = {
  id: string;
  code: string;
  subCode: string | null;
  name: string;
  description: string | null;
};

// A material, labour or overhead as the recipe form lists it. `siteClassId` is
// null for a general-purpose item.
export type CatalogueItem = {
  id: string;
  name: string;
  unit: string;
  categoryId: string;
  costCenterId: string;
  siteClassId: string | null;
  // The item's own quantity column
  quant: number;
};

export type GetRecipeCatalogueResponse = {
  categories: CatalogueCategory[];
  costCenters: CostCenterItem[];
  materials: CatalogueItem[];
  labour: CatalogueItem[];
  overheads: CatalogueItem[];
};

export type CreateCatalogueItemResponse = CatalogueItem;

// A newly added cost centre
export type CreateCostCenterResponse = CostCenterItem;

export type CreateCategoryResponse = CatalogueCategory;

// A new recipe comes back as the library shows recipes: the existing `Recipe`.

// ---- The library's own screens ----

// Everything that decides which recipes the list shows
export type RecipeQuery = {
  categoryId: string;
  page: number;
  term: string;
  archived: boolean;
  buildingClassId: string;
  siteClassId: string;
};

// A recipe plus the names of the classes it is linked to, once the backend
// sends them (see recipeClassNames.ts)
export type RecipeWithClassNames = Recipe & {
  buildingClassNames?: string[];
  siteClassNames?: string[];
};

// An ingredient line being edited. The quantity stays text while the user types
// and becomes a number on save.
export type EditableLine = {
  id: string;
  name: string;
  unit: string;
  quantity: string;
};

// The fields of the Create recipe form's left column
export type RecipeFormState = {
  name: string;
  categoryId: string;
  unit: string;
  description: string;
};

// The fields of the small "Create new material / labour / overhead" form
export type CreateFormState = {
  name: string;
  unit: string;
  quant: string;
  costCenterId: string;
  siteClassId: string;
  labourType: string;
};

// The three sections a recipe is made of. The names match the catalogue
// response (materials, labour, overheads).
export type ComponentSection = "materials" | "labour" | "overheads";

// What is being made in the "create" dialog. A category is not a recipe
// component, so it has no section.
export type CreateKind = CatalogueKind | "category";

// What the "create" dialog is open for. null while it is closed.
export type CreateDialogState = { kind: CreateKind; name: string } | null;

// One component the user has added: the quantity stays text while typing so
// "0." and an empty box are allowed, and is checked when saving.
export type AddedComponent = {
  itemId: string;
  quantity: string;
};

export type AddedComponents = Record<ComponentSection, AddedComponent[]>;

// One row of the recipe being created: a component with its section
export type RecipeComponentRow = {
  section: ComponentSection;
  itemId: string;
  name: string;
  unit: string;
  quantity: string;
};

// The three kinds of class the "Where it applies" fields add
export type ClassKind = "building" | "site" | "wind";

// ---- The shared Create recipe form ----
// The shapes the shared "Create recipe" form works with. The form is used by
// more than one screen (the takeoff's Add line item and the recipe library), and
// each screen talks to its own backend routes, so the form never calls an API
// itself: the screen hands it a CreateRecipeApi with the calls it needs.

// A material, labour or overhead as the form lists it
export type RecipeCatalogueItem = {
  id: string;
  name: string;
  unit: string;
  categoryId: string;
  // The item's own quantity column
  quant: number;
};

// A cost centre as the form lists it: "3100.10 Masonry" is code 3100, sub code
// 10, name Masonry
export type CostCenterOption = {
  id: string;
  code: string;
  subCode: string | null;
  name: string;
  description: string | null;
};

// Everything a recipe can be built from
export type RecipeCatalogue = {
  categories: CatalogueCategory[];
  costCenters: CostCenterOption[];
  materials: RecipeCatalogueItem[];
  labour: RecipeCatalogueItem[];
  overheads: RecipeCatalogueItem[];
};

// A building class, site class or wind class as the form lists it
export type RecipeClassOption = {
  id: string;
  name: string;
  description: string;
};

// The building classes, site classes and wind classes a recipe can suit
export type RecipeClasses = {
  buildingClasses: RecipeClassOption[];
  siteClasses: RecipeClassOption[];
  windClasses: RecipeClassOption[];
};

// A cost centre the user is adding. Its code (and sub code) are letters and
// numbers; `subCode` and `description` are null when blank.
export type NewCostCenter = {
  code: string;
  subCode: string | null;
  name: string;
  description: string | null;
};

// A building, site or wind class the user is adding. The description is shown
// on hover and in the library, so it is kept short.
export type NewRecipeClass = {
  name: string;
  description: string;
};

// The earlier name for the same shape, kept so existing imports still work
export type NewSiteClass = NewRecipeClass;

// A missing catalogue item to create. `labourType` only applies to labour.
// Every item belongs to exactly one cost centre; the site class is optional
// (null = general purpose).
export type NewCatalogueItem = {
  kind: CatalogueKind;
  name: string;
  unit: string;
  categoryId: string;
  costCenterId: string;
  // The item's own quantity column (zero or more)
  quant: number;
  siteClassId: string | null;
  labourType: string | null;
};

// One thing a recipe is made of and how much of it 1 unit of the recipe needs
export type NewRecipeComponent = {
  itemId: string;
  quantity: number;
};

// buildingClassIds / siteClassIds / windClassIds: the classes the recipe suits.
// All three are empty when the screen offers no classes (see `loadClasses`
// below); when it does, at least one of each is required.
export type NewRecipe = {
  name: string;
  categoryId: string;
  // What the recipe is priced per, for example m² for a wall
  unit: string;
  description: string | null;
  materials: NewRecipeComponent[];
  labour: NewRecipeComponent[];
  overheads: NewRecipeComponent[];
  buildingClassIds: string[];
  siteClassIds: string[];
  windClassIds: string[];
};

// The calls the form makes, bound by the screen to its company (and project).
// `TCreated` is the shape the screen gets back for a saved recipe: the
// takeoff's picker and the library list recipes differently.
// The object must be stable between renders (build it with useMemo), because
// the form loads the catalogue when it appears.
//
// The class calls are optional. A screen that gives `loadClasses` gets the
// "Where it applies" section, and at least one building class, site class and
// wind class becomes required. Without it the section is hidden.
// `createBuildingClass`, `createSiteClass` and `createWindClass` add the "Add
// building class", "Add site class" and "Add wind class" chips, so the user can
// build up their lists from the form, starting from none.
export type CreateRecipeApi<TCreated> = {
  loadCatalogue: () => Promise<RecipeCatalogue>;
  createCatalogueItem: (item: NewCatalogueItem) => Promise<RecipeCatalogueItem>;
  createCategory: (name: string) => Promise<CatalogueCategory>;
  // Adds a cost centre from the "Create new material / labour / overhead"
  // form, which must pick one. Without it that form can only pick existing ones.
  createCostCenter?: (costCenter: NewCostCenter) => Promise<CostCenterOption>;
  createRecipe: (recipe: NewRecipe) => Promise<TCreated>;
  loadClasses?: () => Promise<RecipeClasses>;
  createBuildingClass?: (
    buildingClass: NewRecipeClass,
  ) => Promise<RecipeClassOption>;
  createSiteClass?: (siteClass: NewRecipeClass) => Promise<RecipeClassOption>;
  createWindClass?: (windClass: NewRecipeClass) => Promise<RecipeClassOption>;
};
// ---- The library's fixed class lists (recipeClassification.ts) ----

export type BuildingClass = {
  id: string;
  name: string;
  // Shown in the tile's icon box
  glyph: string;
};

export type SiteClass = {
  id: string;
  name: string;
  // e.g. "Standard / Sand", shown after the name in the pill
  detail?: string;
  // Used in the detail panel's badge, e.g. "Class P (Muddy)"
  badge: string;
};

// ---- From the library's earlier types file ----

export type Materials = {
  name: string;
  unitMeasureQuant: string;
  unitMeasure: string;
};

// Real React dispatch type (not just (recipes: Recipe[]) => void) so that
// components further down the tree (RecipeForm, RecipeActions) can use the
// functional updater form to patch a single recipe by id, e.g.:
//   setRecipeListState(prev => prev.map(r => r.recipeId === id ? updated : r))
export type SetRecipeListState = Dispatch<SetStateAction<Recipe[]>>;
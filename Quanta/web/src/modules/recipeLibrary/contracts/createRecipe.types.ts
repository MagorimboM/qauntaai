// The shapes the shared "Create recipe" form works with. The form is used by
// more than one screen (the takeoff's Add line item and the recipe library), and
// each screen talks to its own backend routes, so the form never calls an API
// itself: the screen hands it a CreateRecipeApi with the calls it needs.

// The three kinds of component a recipe is made of. A new catalogue item is
// created as exactly one of them.
export type CatalogueKind = "material" | "labour" | "overhead";

export type CatalogueCategory = { id: string; name: string };

// A material, labour or overhead as the form lists it
export type CatalogueItem = {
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
  materials: CatalogueItem[];
  labour: CatalogueItem[];
  overheads: CatalogueItem[];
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
  createCatalogueItem: (item: NewCatalogueItem) => Promise<CatalogueItem>;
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
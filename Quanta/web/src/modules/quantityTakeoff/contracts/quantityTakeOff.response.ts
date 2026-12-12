// Mirrors the back end's qto.response.contracts.ts. Keep the two in step.
// A category, site class, wind class or building class as the screens show it
export type CategoryRef = {
  id: string;
  name: string;
  description: string | null;
};

// A site class, building class or wind class
export type ClassRef = { id: string; name: string; description: string };

// A cost centre: its code, an optional sub code, and its name and description
export type CostCenterRef = {
  id: string;
  code: string;
  subCode: string | null;
  name: string;
  description: string | null;
};

// A material, labour item or overhead as a recipe or takeoff shows it: who owns
// it, its category, its site class (null = general purpose) and its one cost
// centre, each with the ids and the names behind them.
export type ComponentRef = {
  id: string;
  name: string;
  companyId: string;
  categoryId: string;
  siteClassId: string | null;
  costCenterId: string;
  // The item's own quantity column
  quant: number;
  siteClass: ClassRef | null;
  costCenter: CostCenterRef;
};

// A recipe with everything needed to show its components and calculate their
// totals: each component's quantity is the amount needed per 1 unit of the recipe.
export type RecipeDetail = {
  id: string;
  companyId: string;
  name: string;
  unit: string;
  category: CategoryRef;
  siteClasses: ClassRef[];
  buildingClasses: ClassRef[];
  windClasses: ClassRef[];
  recipeMaterials: {
    id: string;
    quantity: number;
    unit: string;
    material: ComponentRef;
  }[];
  recipeLabour: {
    id: string;
    quantity: number;
    unit: string;
    labour: ComponentRef;
  }[];
  recipeOverheads: {
    id: string;
    quantity: number;
    unit: string;
    overhead: ComponentRef;
  }[];
};

// One line of the takeoff: a recipe applied to a measurement.
// `description` holds the location ("North, south and west wall").
export type GetBillOfQuantsResponse = {
  id: string;
  companyId: string;
  description: string;
  measurement: number;
  unit: string;
  notes: string | null;
  recipe: RecipeDetail | null;
};

// A recipe as the "Add line item" picker shows it: a RecipeDetail plus the
// recipe's own description, so the user can read it before adding it.
export type RecipeOption = RecipeDetail & {
  description: string | null;
};

export type GetRecipeOptionsResponse = RecipeOption[];

export type UpdateLineItemsResponse = {
  success: boolean;
  updatedItems: number;
};

export type UpdateProjectStatusResponse = {
  id: string;
  completed: boolean;
};

// The ids of the line items that were deleted
export type DeletedLineItemsResponse = { id: string }[];

export type DeleteProjectBillOfQuantitiesResponse = {
  success: boolean;
  deletedItems: number;
};

// ---- Create recipe ----

export type CatalogueCategory = CategoryRef;

// A material, labour or overhead as the recipe form lists it
export type CatalogueItem = ComponentRef & {
  unit: string;
};

// Everything the recipe form needs, including the lists for its dropdowns
export type GetRecipeCatalogueResponse = {
  categories: CatalogueCategory[];
  costCenters: CostCenterRef[];
  siteClasses: ClassRef[];
  buildingClasses: ClassRef[];
  windClasses: ClassRef[];
  materials: CatalogueItem[];
  labour: CatalogueItem[];
  overheads: CatalogueItem[];
};

export type CreateCatalogueItemResponse = CatalogueItem;

export type CreateCategoryResponse = CatalogueCategory;

// The new recipe, shaped like the picker lists recipes so it can be added to
// the list and selected straight away
export type CreateRecipeResponse = RecipeOption;

export type billOfQuantsPdfItemsResponse = {
  name: string;
  unit: string;
  materialQuants: number;
  costCenterName: string;
  costCenterCode: string;
  siteClassName: string | null;
  categoryName: string;
}[];

export type PDFProjectDetailsResponse = {
  projectName: string;
  clientName: string;
  projectAddress: string;
  projectCity: string;
  projectPostCode: string;
  projectState: string;
  projectType: string;
  companyName: string;
  companyAddress: string;
  companyState: string;
  companyPostCode: string;
  companyCountry: string;
};

export type billOfQuantsPDFCreationResponse = {
  projectDetails: PDFProjectDetailsResponse;
  billOfQuants: billOfQuantsPdfItemsResponse;
};
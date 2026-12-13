/**
 * quantityTakeOff.response.ts
 *
 * The shapes of what the backend sends to the takeoff screens (the takeoff
 * lines, recipes, catalogue, create results and PDF data), plus the other
 * types the takeoff components use (grid row patches, page state, the recipe
 * form's sections and the summed quantities).
 */

import type { CatalogueKind } from "@/modules/quantityTakeoff/contracts/quantityTakeOff.request";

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
  siteClassName: string | null;
  windClassName: string | null;
  buildingClassName: string | null;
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

// ---- Types the takeoff components use ----

// What the takeoff grid can change on a line: location (stored in
// `description`), measurement and notes
export type LineItemPatch = Partial<
  Pick<GetBillOfQuantsResponse, "description" | "measurement" | "notes">
>;

// One component of a recipe as the breakdown and the calculator list it
export type ComponentRow = {
  id: string;
  name: string;
  unit: string;
  quantity: number;
};

// Recipes grouped under their category's name
export type RecipeGroup = [categoryName: string, recipes: RecipeOption[]];

// The project details shown under the page title
export type ProjectInfo = {
  clientName: string | null;
  buildingClass: string | null;
  siteClass: string | null;
  windClass: string | null;
  address: string | null;
};

export type PageView = "items" | "summary";

export type AddedNotice = { id: string; name: string; detail: string };

// The form state of the "Create new material, labour, overhead or category" dialog
export type CreateFormState = {
  name: string;
  unit: string;
  labourType: string;
  costCenterId: string;
  // "" = general purpose (no particular site class)
  siteClassId: string;
};

// The three sections a recipe is made of. The names match the catalogue
// response (materials, labour, overheads).
export type ComponentSection = "materials" | "labour" | "overheads";

// What is being made in the "create" dialog. A category is not a recipe
// component, so it has no section.
export type CreateKind = CatalogueKind | "category";

// One component the user has added: the quantity stays text while typing so
// "0." and an empty box are allowed, and is checked when saving.
export type AddedComponent = {
  itemId: string;
  quantity: string;
};

export type AddedComponents = Record<ComponentSection, AddedComponent[]>;

// A row of the recipe's component list
export type RecipeComponentRow = {
  section: ComponentSection;
  itemId: string;
  name: string;
  unit: string;
  quantity: string;
};

// One component added up across every line item
export type AggregatedComponent = {
  key: string;
  name: string;
  unit: string;
  total: number;
};

export type AggregatedQuantities = {
  materials: AggregatedComponent[];
  labour: AggregatedComponent[];
  overheads: AggregatedComponent[];
};
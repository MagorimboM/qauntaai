import { apiClient } from "@/core/api/axios.api";
import type {
  UserRecipeCategoriesRequest,
  GetRecipesRequest,
  UpdateRecipeRequest,
  ArchiveRecipeRequest,
  DeleteRecipeRequest,
  GetRecipeCatalogueRequest,
  GetRecipeClassificationsRequest,
  CreateCatalogueItemRequest,
  CreateCategoryRequest,
  CreateCostCenterRequest,
  CreateRecipeRequest,
  CreateBuildingClassRequest,
  CreateSiteClassRequest,
  CreateWindClassRequest,
} from "@/modules/recipeLibrary/contracts/recipeLibrary.request.contracts";
import type {
  Recipe,
  UserRecipeCategoriesResponse,
  GetRecipesResponse,
  GetRecipeClassificationsResponse,
  ArchiveRecipeResponse,
  DeleteRecipeResponse,
  CreateCatalogueItemResponse,
  GetRecipeCatalogueResponse,
  CreateCategoryResponse,
  CreateCostCenterResponse,
  CreateSiteClassResponse,
  CreateBuildingClassResponse,
  CreateWindClassResponse,
} from "@/modules/recipeLibrary/contracts/recipeLibrary.response.contracts";

// The backend identifies the user from the Clerk token that apiClient attaches
// to every request, and checks the company belongs to them.

// The user's site classes, building classes and wind classes, for the
// selectors at the top of the library and the Create recipe form, each with the
// company's live recipe count
export async function getRecipeClassifications(
  request: GetRecipeClassificationsRequest,
): Promise<GetRecipeClassificationsResponse> {
  const response = await apiClient.get(
    `${request.companyId}/recipe-library/classifications`,
  );
  return response.data;
}

// Adds a building class. Refused (409) if the user already has one with that
// name.
export async function createBuildingClass(
  request: CreateBuildingClassRequest,
): Promise<CreateBuildingClassResponse> {
  const { companyId, ...buildingClass } = request;
  const response = await apiClient.post(
    `${companyId}/recipe-library/building-classes`,
    buildingClass,
  );
  return response.data;
}

// Adds a site class. Refused (409) if the user already has one with that name.
export async function createSiteClass(
  request: CreateSiteClassRequest,
): Promise<CreateSiteClassResponse> {
  const { companyId, ...siteClass } = request;
  const response = await apiClient.post(
    `${companyId}/recipe-library/site-classes`,
    siteClass,
  );
  return response.data;
}

// Adds a wind class. Refused (409) if the user already has one with that name.
export async function createWindClass(
  request: CreateWindClassRequest,
): Promise<CreateWindClassResponse> {
  const { companyId, ...windClass } = request;
  const response = await apiClient.post(
    `${companyId}/recipe-library/wind-classes`,
    windClass,
  );
  return response.data;
}

// The company's categories, with a leading "All" entry, each with its recipe
// count for the chosen building class and site class ("all" or left out = every class)
export async function getUserRecipeCategories(
  request: UserRecipeCategoriesRequest,
): Promise<UserRecipeCategoriesResponse> {
  const response = await apiClient.get(
    `${request.companyId}/recipe-library/categories`,
    {
      // axios leaves out a class that is undefined
      params: {
        buildingClassId: request.buildingClassId,
        siteClassId: request.siteClassId,
      },
    },
  );
  return response.data;
}

// One page of recipes: live or archived, one category or all, one building
// class and site class or all, optionally matching a search term
export async function getRecipes(
  request: GetRecipesRequest,
): Promise<GetRecipesResponse> {
  const response = await apiClient.get(
    `${request.companyId}/recipe-library/recipes`,
    {
      // axios leaves out a term or class that is undefined
      params: {
        categoryId: request.categoryId,
        buildingClassId: request.buildingClassId,
        siteClassId: request.siteClassId,
        term: request.term,
        archived: request.archived,
        page: request.page,
        limit: request.limit,
      },
    },
  );
  return response.data;
}

// Saves an edited recipe and returns it as the library shows it
export async function updateRecipe(request: UpdateRecipeRequest): Promise<Recipe> {
  const { companyId, recipeId, ...changes } = request;
  const response = await apiClient.patch(
    `${companyId}/recipe-library/recipes/${recipeId}`,
    changes,
  );
  return response.data;
}

// Archives a recipe (hides it, keeps it) or restores an archived one
export async function archiveRecipe(
  request: ArchiveRecipeRequest,
): Promise<ArchiveRecipeResponse> {
  const response = await apiClient.patch(
    `${request.companyId}/recipe-library/recipes/${request.recipeId}/archive`,
    { archived: request.archived },
  );
  return response.data;
}

// Permanently deletes a recipe. Refused if a takeoff still uses it.
export async function deleteRecipe(
  request: DeleteRecipeRequest,
): Promise<DeleteRecipeResponse> {
  const response = await apiClient.delete(
    `${request.companyId}/recipe-library/recipes/${request.recipeId}`,
  );
  return response.data;
}



// The categories, cost centres, materials, labour and overheads a new recipe
// can be built from
export async function getRecipeCatalogue(
  request: GetRecipeCatalogueRequest,
): Promise<GetRecipeCatalogueResponse> {
  const response = await apiClient.get(
    `${request.companyId}/recipe-library/catalogue`,
  );
  return response.data;
}

// Adds a material, labour or overhead that was missing from the catalogue
export async function createCatalogueItem(
  request: CreateCatalogueItemRequest,
): Promise<CreateCatalogueItemResponse> {
  const response = await apiClient.post(
    `${request.companyId}/recipe-library/catalogue-items`,
    {
      kind: request.kind,
      name: request.name,
      unit: request.unit,
      categoryId: request.categoryId,
      costCenterId: request.costCenterId,
      quant: request.quant,
      siteClassId: request.siteClassId,
      labourType: request.labourType,
    },
  );
  return response.data;
}

// Adds a cost centre. Refused (409) if the company already has that code and
// sub code.
export async function createCostCenter(
  request: CreateCostCenterRequest,
): Promise<CreateCostCenterResponse> {
  const { companyId, ...costCenter } = request;
  const response = await apiClient.post(
    `${companyId}/recipe-library/cost-centers`,
    costCenter,
  );
  return response.data;
}

export async function createCategory(
  request: CreateCategoryRequest,
): Promise<CreateCategoryResponse> {
  const response = await apiClient.post(
    `${request.companyId}/recipe-library/categories`,
    { name: request.name },
  );
  return response.data;
}

// Creates a recipe with its components, linked to the building classes, site
// classes and wind classes it suits (all sent in `recipe`), and returns it as
// the library shows it
export async function createRecipe(request: CreateRecipeRequest): Promise<Recipe> {
  const { companyId, ...recipe } = request;
  const response = await apiClient.post(
    `${companyId}/recipe-library/recipes`,
    recipe,
  );
  return response.data;
}
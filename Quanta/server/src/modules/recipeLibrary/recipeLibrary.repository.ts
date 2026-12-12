import { Injectable, NotFoundException } from "@nestjs/common";
import { prisma } from "@/core/database/postgres";
import type {
  UserRecipeCategoriesRequest,
  GetRecipesRequest,
  UpdateRecipeRecord,
  GetRecipeCatalogueRequest,
  GetRecipeClassificationsRequest,
  CreateCatalogueItemRecord,
  CreateCategoryRecord,
  CreateCostCenterRecord,
  CreateRecipeRecord,
  CreateSiteClassRecord,
  CreateBuildingClassRecord,
  CreateWindClassRecord,
} from "@/modules/recipeLibrary/contracts/recipeLibrary.request.contracts";
import type {
  Recipe,
  UserRecipeCategoriesResponse,
  GetRecipesResponse,
  GetRecipeClassificationsResponse,
  ArchiveRecipeResponse,
  GetRecipeCatalogueResponse,
  CreateCatalogueItemResponse,
  CreateCategoryResponse,
  CreateCostCenterResponse,
  CreateSiteClassResponse,
  CreateBuildingClassResponse,
  CreateWindClassResponse,
} from "@/modules/recipeLibrary/contracts/recipeLibrary.response.contracts";

// The pseudo-ids that mean "every category / site class / building class"
const ALL_CATEGORIES_ID = "all";
const ALL_CLASSES_ID = "all";

// What a recipe card needs. Materials are listed alphabetically so the lines
// never shuffle between loads.
const RECIPE_SELECT = {
  id: true,
  name: true,
  description: true,
  unit: true,
  categoryId: true,
  category: { select: { name: true } },
  recipeMaterials: {
    orderBy: { material: { name: "asc" as const } },
    select: {
      id: true,
      quantity: true,
      unit: true,
      material: { select: { name: true } },
    },
  },
};

// What a material, labour or overhead looks like in the recipe form
const CATALOGUE_ITEM_SELECT = {
  id: true,
  name: true,
  unit: true,
  categoryId: true,
  costCenterId: true,
  siteClassId: true,
  quant: true,
} as const;

// What a cost centre looks like in the recipe form: "3100.10 Masonry" is code
// 3100, sub code 10, name Masonry
const COST_CENTER_SELECT = {
  id: true,
  code: true,
  subCode: true,
  name: true,
  description: true,
} as const;

// The catalogue rows a company can build recipes from: the user's own rows for
// it. Every row belongs to a company (companyId is required), so there are no
// shared company-less rows to include.
function catalogueScope(companyId: string, userId: string) {
  return { OR: [{ companyId, userId }] };
}

// Narrows recipes to one building class and/or one site class. A recipe is in a
// class when it has a link row to it. Missing or 'all' means no narrowing.
function classFilter(buildingClassId?: string, siteClassId?: string) {
  return {
    ...(buildingClassId && buildingClassId !== ALL_CLASSES_ID
      ? { recipeBuildingClasses: { some: { buildingClassId } } }
      : {}),
    ...(siteClassId && siteClassId !== ALL_CLASSES_ID
      ? { recipeSiteClasses: { some: { siteClassId } } }
      : {}),
  };
}

// The same ids once each, so a repeated id can't create a duplicate link
function unique(ids: string[] | undefined): string[] {
  return [...new Set(ids ?? [])];
}

type RecipeRow = {
  id: string;
  name: string;
  description: string | null;
  // null for an Advanced recipe, which has several inputs instead of one unit
  unit: string | null;
  categoryId: string;
  category: { name: string };
  recipeMaterials: {
    id: string;
    // null for an Advanced recipe, where a formula gives the quantity
    quantity: number | null;
    unit: string;
    material: { name: string };
  }[];
};

// Turns a stored recipe into the shape the library shows
function toRecipe(row: RecipeRow): Recipe {
  return {
    categoryId: row.categoryId,
    categoryName: row.category.name,
    recipeId: row.id,
    recipeName: row.name,
    recipeDescription: row.description ?? "",
    // Only Advanced recipes have no unit, and they can't be built yet
    recipeUnit: row.unit ?? "",
    recipeMaterials: row.recipeMaterials.map((line) => ({
      id: line.id,
      name: line.material.name,
      // Only Advanced recipes have no rate (a formula gives the quantity)
      quantity: line.quantity ?? 0,
      unit: line.unit,
    })),
  };
}

// OWNERSHIP MODEL: userId owns all data; companyId is a tag on it. Every query
// is filtered by both, so a company's library only ever holds the caller's own
// recipes. Site, building and wind classes belong to a company (companyId) and
// are filtered by it.
//
// "Archived" recipes stay in the table but are hidden from the library and from
// the category counts. Takeoff lines that use them keep working.
@Injectable()
export class RecipeLibraryRepository {
  // The company's site, building and wind classes, for the selectors at the
  // top of the library. Each carries the number of the company's live recipes
  // linked to it.
  async getRecipeClassifications(
    request: GetRecipeClassificationsRequest,
  ): Promise<GetRecipeClassificationsResponse> {
    const liveRecipe = {
      companyId: request.companyId,
      userId: request.userId,
      isArchived: false,
    };
    const orderBy = [{ name: "asc" as const }, { id: "asc" as const }];

    const [siteClasses, buildingClasses, windClasses] = await Promise.all([
      prisma.siteClasses.findMany({
        where: { companyId: request.companyId },
        orderBy,
        select: {
          id: true,
          name: true,
          description: true,
          _count: {
            select: { recipeSiteClasses: { where: { recipe: liveRecipe } } },
          },
        },
      }),
      prisma.buildingClasses.findMany({
        where: { companyId: request.companyId },
        orderBy,
        select: {
          id: true,
          name: true,
          description: true,
          _count: {
            select: {
              recipeBuildingClasses: { where: { recipe: liveRecipe } },
            },
          },
        },
      }),
      prisma.windClasses.findMany({
        where: { companyId: request.companyId },
        orderBy,
        select: {
          id: true,
          name: true,
          description: true,
          _count: {
            select: { recipeWindClasses: { where: { recipe: liveRecipe } } },
          },
        },
      }),
    ]);

    return {
      siteClass: siteClasses.map((siteClass) => ({
        siteClassId: siteClass.id,
        siteClassName: siteClass.name,
        siteClassDescription: siteClass.description,
        numberOfRecipes: siteClass._count.recipeSiteClasses,
      })),
      buildingClass: buildingClasses.map((buildingClass) => ({
        buildingClassId: buildingClass.id,
        buildingClassName: buildingClass.name,
        buildingClassDescription: buildingClass.description,
        numberOfRecipes: buildingClass._count.recipeBuildingClasses,
      })),
      windClass: windClasses.map((windClass) => ({
        windClassId: windClass.id,
        windClassName: windClass.name,
        windClassDescription: windClass.description,
        numberOfRecipes: windClass._count.recipeWindClasses,
      })),
    };
  }

  // True if the company already has a site class with this name (ignoring case)
  async siteClassNameExists(
    companyId: string,
    name: string,
  ): Promise<boolean> {
    const count = await prisma.siteClasses.count({
      where: { companyId, name: { equals: name, mode: "insensitive" } },
    });
    return count > 0;
  }

  // Adds a site class the user was missing. The service has already checked
  // the name is new for them. A new class has no recipes yet.
  async createSiteClass(
    record: CreateSiteClassRecord,
  ): Promise<CreateSiteClassResponse> {
    const created = await prisma.siteClasses.create({
      data: {
        companyId: record.companyId,
        userId: record.userId,
        name: record.name,
        description: record.description,
      },
      select: { id: true, name: true, description: true },
    });
    return {
      siteClassId: created.id,
      siteClassName: created.name,
      siteClassDescription: created.description,
      numberOfRecipes: 0,
    };
  }

  // True if the company already has a building class with this name (ignoring case)
  async buildingClassNameExists(
    companyId: string,
    name: string,
  ): Promise<boolean> {
    const count = await prisma.buildingClasses.count({
      where: { companyId, name: { equals: name, mode: "insensitive" } },
    });
    return count > 0;
  }

  // Adds a building class the user was missing. The service has already
  // checked the name is new for them. A new class has no recipes yet.
  async createBuildingClass(
    record: CreateBuildingClassRecord,
  ): Promise<CreateBuildingClassResponse> {
    const created = await prisma.buildingClasses.create({
      data: {
        companyId: record.companyId,
        userId: record.userId,
        name: record.name,
        description: record.description,
      },
      select: { id: true, name: true, description: true },
    });
    return {
      buildingClassId: created.id,
      buildingClassName: created.name,
      buildingClassDescription: created.description,
      numberOfRecipes: 0,
    };
  }

  // True if the company already has a wind class with this name (ignoring case)
  async windClassNameExists(
    companyId: string,
    name: string,
  ): Promise<boolean> {
    const count = await prisma.windClasses.count({
      where: { companyId, name: { equals: name, mode: 'insensitive' } },
    });
    return count > 0;
  }

  // Adds a wind class the user was missing. The service has already checked the
  // name is new for them. A new class has no recipes yet.
  async createWindClass(
    record: CreateWindClassRecord,
  ): Promise<CreateWindClassResponse> {
    const created = await prisma.windClasses.create({
      data: {
        companyId: record.companyId,
        userId: record.userId,
        name: record.name,
        description: record.description,
      },
      select: { id: true, name: true, description: true },
    });
    return {
      windClassId: created.id,
      windClassName: created.name,
      windClassDescription: created.description,
      numberOfRecipes: 0,
    };
  }

  // The company's categories, preceded by an "All" entry. Each carries the
  // number of live recipes in it for the chosen building class and site class;
  // archived recipes aren't counted, so a count always matches what the list
  // shows.
  async getUserRecipeCategories(
    request: UserRecipeCategoriesRequest,
  ): Promise<UserRecipeCategoriesResponse> {
    const countedRecipes = {
      isArchived: false,
      ...classFilter(request.buildingClassId, request.siteClassId),
    };

    const [company, categories] = await Promise.all([
      prisma.companies.findFirst({
        where: { id: request.companyId, userId: request.userId },
        select: { name: true },
      }),
      prisma.categories.findMany({
        where: { companyId: request.companyId, userId: request.userId },
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          _count: { select: { recipes: { where: countedRecipes } } },
        },
      }),
    ]);

    const companyName = company?.name ?? "";
    const totalRecipeCount = categories.reduce(
      (sum, category) => sum + category._count.recipes,
      0,
    );

    return {
      companyId: request.companyId,
      companyName,
      categories: [
        {
          companyId: request.companyId,
          companyName,
          categoryId: ALL_CATEGORIES_ID,
          categoryName: "All",
          numberOfRecipes: totalRecipeCount,
        },
        ...categories.map((category) => ({
          companyId: request.companyId,
          companyName,
          categoryId: category.id,
          categoryName: category.name,
          numberOfRecipes: category._count.recipes,
        })),
      ],
    };
  }

  // One page of recipes: live or archived, one category or all, one building
  // class and one site class or all, optionally matching a search term in the
  // name or description (ignoring case).
  // The order is alphabetical with id as the tie-breaker, so paging is stable
  // and each recipe appears on exactly one page.
  // archivedCount is how many archived recipes the same filters would find, so
  // the "Show Archived" button can say how many are there.
  async getRecipes(request: GetRecipesRequest): Promise<GetRecipesResponse> {
    const filters = {
      companyId: request.companyId,
      userId: request.userId,
      ...(request.categoryId !== ALL_CATEGORIES_ID
        ? { categoryId: request.categoryId }
        : {}),
      ...classFilter(request.buildingClassId, request.siteClassId),
      ...(request.term
        ? {
            OR: [
              {
                name: { contains: request.term, mode: "insensitive" as const },
              },
              {
                description: {
                  contains: request.term,
                  mode: "insensitive" as const,
                },
              },
            ],
          }
        : {}),
    };
    const where = { ...filters, isArchived: request.archived };

    const [rows, totalCount, archivedCount] = await Promise.all([
      prisma.recipes.findMany({
        where,
        orderBy: [{ name: "asc" }, { id: "asc" }],
        skip: (request.page - 1) * request.limit,
        take: request.limit,
        select: RECIPE_SELECT,
      }),
      prisma.recipes.count({ where }),
      prisma.recipes.count({ where: { ...filters, isArchived: true } }),
    ]);

    return {
      totalCount,
      archivedCount,
      page: request.page,
      limit: request.limit,
      recipes: rows.map(toRecipe),
    };
  }

  // The recipe and the ids of its ingredient lines, or null if it isn't the
  // caller's (or doesn't exist).
  async findRecipe(
    companyId: string,
    userId: string,
    recipeId: string,
  ): Promise<{ id: string; ingredientIds: string[] } | null> {
    const recipe = await prisma.recipes.findFirst({
      where: { id: recipeId, companyId, userId },
      select: { id: true, recipeMaterials: { select: { id: true } } },
    });
    if (!recipe) return null;

    return {
      id: recipe.id,
      ingredientIds: recipe.recipeMaterials.map((line) => line.id),
    };
  }

  async categoryExists(
    companyId: string,
    userId: string,
    categoryId: string,
  ): Promise<boolean> {
    const count = await prisma.categories.count({
      where: { id: categoryId, companyId, userId },
    });
    return count > 0;
  }

  // True if the company already has a live recipe with this name (ignoring
  // case), other than `excludeRecipeId` (the recipe being edited or restored).
  async recipeNameExists(
    companyId: string,
    userId: string,
    name: string,
    excludeRecipeId?: string,
  ): Promise<boolean> {
    const count = await prisma.recipes.count({
      where: {
        companyId,
        userId,
        isArchived: false,
        name: { equals: name, mode: "insensitive" },
        ...(excludeRecipeId ? { NOT: { id: excludeRecipeId } } : {}),
      },
    });
    return count > 0;
  }

  // Everything a new recipe can be built from, in one request: the form searches
  // it in the browser while the user types. The categories are the company's own,
  // the same ones the library lists, so a new recipe always lands in a category
  // the library shows.
  // TODO :: [backend] Sends the whole catalogue at once. Search on the server
  // when catalogues grow large.
  async getRecipeCatalogue(
    request: GetRecipeCatalogueRequest,
  ): Promise<GetRecipeCatalogueResponse> {
    const scope = catalogueScope(request.companyId, request.userId);
    const orderBy = [{ name: "asc" as const }, { id: "asc" as const }];

    const [categories, costCenters, materials, labour, overheads] =
      await Promise.all([
        prisma.categories.findMany({
          where: { companyId: request.companyId, userId: request.userId },
          orderBy,
          select: { id: true, name: true },
        }),
        prisma.costCenters.findMany({
          where: { companyId: request.companyId, userId: request.userId },
          orderBy: [{ code: "asc" }, { subCode: "asc" }],
          select: COST_CENTER_SELECT,
        }),
        prisma.materials.findMany({
          where: scope,
          orderBy,
          select: CATALOGUE_ITEM_SELECT,
        }),
        prisma.labour.findMany({
          where: scope,
          orderBy,
          select: CATALOGUE_ITEM_SELECT,
        }),
        prisma.overheads.findMany({
          where: scope,
          orderBy,
          select: CATALOGUE_ITEM_SELECT,
        }),
      ]);

    return { categories, costCenters, materials, labour, overheads };
  }

  // Adds a material, labour or overhead that was missing. The service has already
  // checked the category is one of the company's. The cost centre must be one of
  // the company's too, and the site class (optional) one of the company's.
  async createCatalogueItem(
    record: CreateCatalogueItemRecord,
  ): Promise<CreateCatalogueItemResponse> {
    const ownCostCenter = await prisma.costCenters.count({
      where: {
        id: record.costCenterId,
        companyId: record.companyId,
        userId: record.userId,
      },
    });
    if (ownCostCenter === 0) {
      throw new NotFoundException("That cost centre was not found");
    }
    if (record.siteClassId) {
      const ownSiteClass = await prisma.siteClasses.count({
        where: { id: record.siteClassId, companyId: record.companyId },
      });
      if (ownSiteClass === 0) {
        throw new NotFoundException("That site class was not found");
      }
    }

    const data = {
      userId: record.userId,
      companyId: record.companyId,
      categoryId: record.categoryId,
      costCenterId: record.costCenterId,
      quant: record.quant,
      siteClassId: record.siteClassId ?? null,
      name: record.name,
      unit: record.unit,
    };

    if (record.kind === "material") {
      return await prisma.materials.create({
        data,
        select: CATALOGUE_ITEM_SELECT,
      });
    }
    if (record.kind === "labour") {
      return await prisma.labour.create({
        data: { ...data, labourType: record.labourType! },
        select: CATALOGUE_ITEM_SELECT,
      });
    }
    return await prisma.overheads.create({
      data,
      select: CATALOGUE_ITEM_SELECT,
    });
  }

  // True if the company already has a cost centre with this code and sub code
  // (ignoring case). Checked here because the database's unique rule can't see
  // two rows with no sub code as the same.
  async costCenterExists(
    companyId: string,
    userId: string,
    code: string,
    subCode: string | null,
  ): Promise<boolean> {
    const count = await prisma.costCenters.count({
      where: {
        companyId,
        userId,
        code: { equals: code, mode: 'insensitive' },
        subCode:
          subCode === null ? null : { equals: subCode, mode: 'insensitive' },
      },
    });
    return count > 0;
  }

  // Adds a cost centre the company was missing. The service has already checked
  // the code is new for the company.
  async createCostCenter(
    record: CreateCostCenterRecord,
  ): Promise<CreateCostCenterResponse> {
    return await prisma.costCenters.create({
      data: {
        userId: record.userId,
        companyId: record.companyId,
        code: record.code,
        subCode: record.subCode,
        name: record.name,
        description: record.description,
      },
      select: COST_CENTER_SELECT,
    });
  }

  async createCategory(
    record: CreateCategoryRecord,
  ): Promise<CreateCategoryResponse> {
    return await prisma.categories.create({
      data: {
        userId: record.userId,
        companyId: record.companyId,
        name: record.name,
      },
      select: { id: true, name: true },
    });
  }

  // True if the company already has a category with this name (ignoring case)
  async categoryNameExists(
    companyId: string,
    userId: string,
    name: string,
  ): Promise<boolean> {
    const count = await prisma.categories.count({
      where: {
        companyId,
        userId,
        name: { equals: name, mode: "insensitive" },
      },
    });
    return count > 0;
  }

  // Creates a recipe and its components together, or nothing at all: a recipe
  // saved without its components would be an empty shell in the library.
  //
  // Every component must be a catalogue row this company can use, and each takes
  // its unit from its catalogue item (a brick is counted in Nr wherever it is
  // used), which is why the browser never sends one.
  //
  // The recipe is also linked to the building classes, site classes and wind
  // classes it suits.
  // Each must be one of the company's own; without a link it won't show when the
  // library is narrowed to that class.
  async createRecipe(record: CreateRecipeRecord): Promise<Recipe> {
    return await prisma.$transaction(async (tx) => {
      const scope = catalogueScope(record.companyId, record.userId);
      const buildingClassIds = unique(record.buildingClassIds);
      const siteClassIds = unique(record.siteClassIds);
      const windClassIds = unique(record.windClassIds);

      const materialUnits = await tx.materials.findMany({
        where: { id: { in: record.materials.map((c) => c.itemId) }, ...scope },
        select: { id: true, unit: true },
      });
      const labourUnits = await tx.labour.findMany({
        where: { id: { in: record.labour.map((c) => c.itemId) }, ...scope },
        select: { id: true, unit: true },
      });
      const overheadUnits = await tx.overheads.findMany({
        where: { id: { in: record.overheads.map((c) => c.itemId) }, ...scope },
        select: { id: true, unit: true },
      });

      const ownBuildingClasses = await tx.buildingClasses.count({
        where: { id: { in: buildingClassIds }, companyId: record.companyId },
      });
      if (ownBuildingClasses !== buildingClassIds.length) {
        throw new NotFoundException(
          "A building class in this recipe was not found",
        );
      }
      const ownSiteClasses = await tx.siteClasses.count({
        where: { id: { in: siteClassIds }, companyId: record.companyId },
      });
      if (ownSiteClasses !== siteClassIds.length) {
        throw new NotFoundException(
          "A site class in this recipe was not found",
        );
      }
      const ownWindClasses = await tx.windClasses.count({
        where: { id: { in: windClassIds }, companyId: record.companyId },
      });
      if (ownWindClasses !== windClassIds.length) {
        throw new NotFoundException(
          "A wind class in this recipe was not found",
        );
      }

      const unitOf = (rows: { id: string; unit: string }[], label: string) => {
        const byId = new Map(rows.map((row) => [row.id, row.unit]));
        return (itemId: string) => {
          const unit = byId.get(itemId);
          if (unit === undefined) {
            throw new NotFoundException(
              `A ${label} in this recipe was not found`,
            );
          }
          return unit;
        };
      };
      const materialUnit = unitOf(materialUnits, "material");
      const labourUnit = unitOf(labourUnits, "labour");
      const overheadUnit = unitOf(overheadUnits, "overhead");

      // Every recipe uses the Rate-based form until the form chooser exists.
      // Needs the Rate-based form type and a form of that type to be seeded.

      const row = await tx.recipes.create({
        data: {
          userId: record.userId,
          companyId: record.companyId,
          categoryId: record.categoryId,
          name: record.name,
          description: record.description,
          unit: record.unit,
          recipeMaterials: {
            create: record.materials.map((c) => ({
              userId: record.userId,
              materialId: c.itemId,
              quantity: c.quantity,
              unit: materialUnit(c.itemId),
            })),
          },
          recipeLabour: {
            create: record.labour.map((c) => ({
              userId: record.userId,
              labourId: c.itemId,
              quantity: c.quantity,
              unit: labourUnit(c.itemId),
            })),
          },
          recipeOverheads: {
            create: record.overheads.map((c) => ({
              userId: record.userId,
              overheadId: c.itemId,
              quantity: c.quantity,
              unit: overheadUnit(c.itemId),
            })),
          },
          recipeBuildingClasses: {
            create: buildingClassIds.map((buildingClassId) => ({
              userId: record.userId,
              buildingClassId,
            })),
          },
          recipeSiteClasses: {
            create: siteClassIds.map((siteClassId) => ({
              userId: record.userId,
              siteClassId,
            })),
          },
          recipeWindClasses: {
            create: windClassIds.map((windClassId) => ({
              userId: record.userId,
              windClassId,
            })),
          },
        },
        select: RECIPE_SELECT,
      });

      return toRecipe(row);
    });
  }

  // Saves the edits together or not at all: the lines left out are removed,
  // the kept lines get their new quantities, and the recipe's own fields change.
  async updateRecipe(record: UpdateRecipeRecord): Promise<Recipe> {
    return await prisma.$transaction(async (tx) => {
      await tx.recipeMaterials.deleteMany({
        where: {
          recipeId: record.recipeId,
          id: { notIn: record.ingredients.map((line) => line.id) },
        },
      });

      for (const line of record.ingredients) {
        await tx.recipeMaterials.update({
          where: { id: line.id },
          data: { quantity: line.quantity },
        });
      }

      const row = await tx.recipes.update({
        where: { id: record.recipeId, companyId: record.companyId },
        data: {
          name: record.name,
          description: record.description,
          categoryId: record.categoryId,
        },
        select: RECIPE_SELECT,
      });

      return toRecipe(row);
    });
  }

  // Archives or restores the recipe. Returns false if it isn't the caller's.
  async setArchived(
    companyId: string,
    userId: string,
    recipeId: string,
    archived: boolean,
  ): Promise<ArchiveRecipeResponse | null> {
    const result = await prisma.recipes.updateMany({
      where: { id: recipeId, companyId, userId },
      data: { isArchived: archived },
    });
    if (result.count === 0) return null;

    return { recipeId, isArchived: archived };
  }

  // How many takeoff lines point at this recipe
  async countTakeoffLinesUsingRecipe(recipeId: string): Promise<number> {
    return await prisma.takeoffItems.count({ where: { recipeId } });
  }

  // Deletes the recipe. Its ingredient lines and class links go with it. Only
  // called once nothing uses it.
  async deleteRecipe(
    companyId: string,
    userId: string,
    recipeId: string,
  ): Promise<void> {
    await prisma.recipes.deleteMany({
      where: { id: recipeId, companyId, userId },
    });
  }
}
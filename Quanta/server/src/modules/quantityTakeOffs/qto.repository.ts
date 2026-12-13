import {
  BadRequestException,
  Injectable,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { prisma } from '@/core/database/postgres';
import type {
  BillOfQuantsScope,
  UpdateProjectLineItemsRequest,
  UpdateProjectStatusRequest,
  DeleteProjectLineItemsRequest,
  GetRecipeOptionsRequest,
  AddLineItemRequest,
  GetRecipeCatalogueRequest,
  CreateCatalogueItemRequest,
  CreateCategoryRequest,
  CreateRecipeRequest,
} from '@/modules/quantityTakeOffs/contracts/qto.request.contracts';
import type {
  RecipeDetail,
  RecipeOption,
  GetBillOfQuantsResponse,
  GetRecipeOptionsResponse,
  GetRecipeCatalogueResponse,
  CreateCatalogueItemResponse,
  CreateCategoryResponse,
  CreateRecipeResponse,
  CategoryRef,
  ClassRef,
  ComponentRef,
  UpdateLineItemsResponse,
  UpdateProjectStatusResponse,
  DeletedLineItemsResponse,
  DeleteProjectBillOfQuantsResponse,
  billOfQuantsPdfItemsResponse,
  PDFProjectDetailsResponse,
} from '@/modules/quantityTakeOffs/contracts/qto.response.contracts';

// What a company can see in its catalogue: its own rows. Every row belongs to a
// company (companyId is required), so there are no shared company-less rows.
function visibleTo(companyId: string) {
  return { OR: [{ companyId }] };
}

// Site, building and wind classes are owned by a user, but a company's data is
// shared by the company, so a class is usable by a company when its owner is
// the company's owner.
function classesOfCompany(companyId: string) {
  return { user: { companies: { some: { id: companyId } } } };
}

const categorySelect = { id: true, name: true, description: true } as const;

const classSelect = { id: true, name: true, description: true } as const;

const costCenterSelect = {
  id: true,
  code: true,
  subCode: true,
  name: true,
  description: true,
} as const;

// What a material, labour item or overhead carries on every screen: who owns it,
// its category, site class and cost centre (ids and the names behind them), and
// its own `quant`.
const componentSelect = {
  id: true,
  name: true,
  companyId: true,
  categoryId: true,
  siteClassId: true,
  costCenterId: true,
  quant: true,
  siteClass: { select: classSelect },
  costCenter: { select: costCenterSelect },
} as const;

// A catalogue row is a component plus its unit
const catalogueItemSelect = { ...componentSelect, unit: true } as const;

// The one place that decides what a recipe looks like in the picker, so a recipe
// that was just created is shaped exactly like one that was loaded.
const recipeOptionSelect = {
  id: true,
  companyId: true,
  name: true,
  unit: true,
  description: true,
  category: { select: categorySelect },
  recipeSiteClasses: {
    select: { siteClass: { select: classSelect } },
    orderBy: { siteClass: { name: 'asc' } },
  },
  recipeBuildingClasses: {
    select: { buildingClass: { select: classSelect } },
    orderBy: { buildingClass: { name: 'asc' } },
  },
  recipeWindClasses: {
    select: { windClass: { select: classSelect } },
    orderBy: { windClass: { name: 'asc' } },
  },
  recipeMaterials: {
    select: {
      id: true,
      quantity: true,
      unit: true,
      material: { select: componentSelect },
    },
  },
  recipeLabour: {
    select: {
      id: true,
      quantity: true,
      unit: true,
      labour: { select: componentSelect },
    },
  },
  recipeOverheads: {
    select: {
      id: true,
      quantity: true,
      unit: true,
      overhead: { select: componentSelect },
    },
  },
} as const;

// A recipe as the database returns it. An Advanced recipe has no single unit
// and no per-unit rates (a formula gives the quantities), so those can be null.
type RecipeRowForDetail = {
  id: string;
  companyId: string;
  name: string;
  unit: string | null;
  category: CategoryRef;
  recipeSiteClasses: { siteClass: ClassRef }[];
  recipeBuildingClasses: { buildingClass: ClassRef }[];
  recipeWindClasses: { windClass: ClassRef }[];
  recipeMaterials: {
    id: string;
    quantity: number | null;
    unit: string;
    material: ComponentRef;
  }[];
  recipeLabour: RecipeDetail['recipeLabour'];
  recipeOverheads: RecipeDetail['recipeOverheads'];
};

// Turns a stored recipe into the shape the screens use. Only Advanced recipes
// have a null unit or rate, and they can't be built yet, so a null becomes
// '' / 0 here. Revisit when Advanced recipes arrive. The class links become
// plain lists of classes.
function toRecipeDetail(row: RecipeRowForDetail): RecipeDetail {
  return {
    id: row.id,
    companyId: row.companyId,
    name: row.name,
    unit: row.unit ?? '',
    category: row.category,
    siteClasses: row.recipeSiteClasses.map((link) => link.siteClass),
    buildingClasses: row.recipeBuildingClasses.map(
      (link) => link.buildingClass,
    ),
    windClasses: row.recipeWindClasses.map((link) => link.windClass),
    recipeMaterials: row.recipeMaterials.map((line) => ({
      id: line.id,
      quantity: line.quantity ?? 0,
      unit: line.unit,
      material: line.material,
    })),
    recipeLabour: row.recipeLabour,
    recipeOverheads: row.recipeOverheads,
  };
}

function toRecipeOption(
  row: RecipeRowForDetail & { description: string | null },
): RecipeOption {
  return { ...toRecipeDetail(row), description: row.description };
}

// Throws when any of the wanted ids was not found among the rows that were read
function assertAllFound(
  found: { id: string }[],
  wantedIds: string[],
  label: string,
) {
  const foundIds = new Set(found.map((row) => row.id));
  if (wantedIds.some((id) => !foundIds.has(id))) {
    throw new NotFoundException(`A ${label} was not found`);
  }
}

// Every method here assumes the caller was already checked to own the project
// (see AccessService), so queries only need to stay inside its company and project.
//
// A takeoff is stored as takeoff_items: one row per line, each pointing at the
// recipe it applies and holding the measurement the quantities are worked out from.
@Injectable()
export class QuantityTakeOffsRepository {
  // Every line of the project's takeoff, each with its recipe and the
  // components needed to calculate quantities.
  async getProjectBillOfQuants(
    request: BillOfQuantsScope,
  ): Promise<GetBillOfQuantsResponse[]> {
    return await this.findLineItems({
      companyId: request.companyId,
      projectId: request.projectId,
    });
  }

  // The one place that decides what a takeoff line looks like to the screen, so
  // a line that was just added is shaped exactly like one that was loaded. Only
  // the fields the screen uses are read. The order is stable so lines don't
  // shuffle after a save: createdAt alone isn't enough (rows inserted in one
  // statement share a timestamp), so id is the tie-breaker.
  private async findLineItems(where: {
    companyId: string;
    projectId: string;
    id?: string;
  }): Promise<GetBillOfQuantsResponse[]> {
    const rows = await prisma.takeoffItems.findMany({
      where,
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      select: {
        id: true,
        companyId: true,
        description: true,
        measurement: true,
        unit: true,
        notes: true,
        recipe: { select: recipeOptionSelect },
      },
    });

    return rows.map((row) => ({
      ...row,
      recipe: row.recipe ? toRecipeDetail(row.recipe) : null,
    }));
  }

  // The company's recipes that can newly be put on a takeoff, each with its
  // description and every component, so the picker can preview it and work out
  // totals in the browser as the measurement is typed. Archived recipes are
  // left out: they keep working on takeoffs that already use them, but can't be
  // picked again.
  // TODO :: [backend] Sends every recipe at once. Page or search on the server
  // when libraries grow large.
  async getRecipeOptions(
    request: GetRecipeOptionsRequest,
  ): Promise<GetRecipeOptionsResponse> {
    const rows = await prisma.recipes.findMany({
      where: { companyId: request.companyId, isArchived: false },
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
      select: recipeOptionSelect,
    });
    return rows.map(toRecipeOption);
  }

  // Everything a recipe can be built from, in one request: the form searches it
  // in the browser while the user types. Rows with no company are shared ones.
  // TODO :: [backend] Sends the whole catalogue at once. Search on the server
  // when catalogues grow large.
  async getRecipeCatalogue(
    request: GetRecipeCatalogueRequest,
  ): Promise<GetRecipeCatalogueResponse> {
    const where = visibleTo(request.companyId);
    const orderBy = [{ name: 'asc' as const }, { id: 'asc' as const }];

    const classWhere = classesOfCompany(request.companyId);
    const classOrderBy = [{ name: 'asc' as const }, { id: 'asc' as const }];

    const [
      categories,
      costCenters,
      siteClasses,
      buildingClasses,
      windClasses,
      materials,
      labour,
      overheads,
    ] = await Promise.all([
      prisma.categories.findMany({
        where: { companyId: request.companyId },
        orderBy,
        select: categorySelect,
      }),
      prisma.costCenters.findMany({
        where: { companyId: request.companyId },
        orderBy: [{ code: 'asc' }, { subCode: 'asc' }, { id: 'asc' }],
        select: costCenterSelect,
      }),
      prisma.siteClasses.findMany({
        where: classWhere,
        orderBy: classOrderBy,
        select: classSelect,
      }),
      prisma.buildingClasses.findMany({
        where: classWhere,
        orderBy: classOrderBy,
        select: classSelect,
      }),
      prisma.windClasses.findMany({
        where: classWhere,
        orderBy: classOrderBy,
        select: classSelect,
      }),
      prisma.materials.findMany({
        where: { companyId: request.companyId },
        orderBy,
        select: catalogueItemSelect,
      }),
      prisma.labour.findMany({
        where: { companyId: request.companyId },
        orderBy,
        select: catalogueItemSelect,
      }),
      prisma.overheads.findMany({
        where: { companyId: request.companyId },
        orderBy,
        select: catalogueItemSelect,
      }),
    ]);

    return {
      categories,
      costCenters,
      siteClasses,
      buildingClasses,
      windClasses,
      materials,
      labour,
      overheads,
    };
  }

  // Adds a material, labour or overhead that was missing. The category must be
  // one this company can see, otherwise someone could file the item under
  // another company's category by sending its id.
  async createCatalogueItem(
    request: CreateCatalogueItemRequest,
  ): Promise<CreateCatalogueItemResponse> {
    const category = await prisma.categories.findFirst({
      where: { id: request.categoryId, companyId: request.companyId },
      select: { id: true },
    });
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    // Every item has exactly one cost centre, and it must be this company's
    const costCenter = await prisma.costCenters.findFirst({
      where: { id: request.costCenterId, companyId: request.companyId },
      select: { id: true },
    });
    if (!costCenter) {
      throw new NotFoundException('Cost centre not found');
    }

    // The site class is optional (none = general purpose)
    let siteClassId: string | null = null;
    if (request.siteClassId) {
      const siteClass = await prisma.siteClasses.findFirst({
        where: {
          id: request.siteClassId,
          ...classesOfCompany(request.companyId),
        },
        select: { id: true },
      });
      if (!siteClass) {
        throw new NotFoundException('Site class not found');
      }
      siteClassId = siteClass.id;
    }

    const data = {
      userId: request.userId,
      companyId: request.companyId,
      categoryId: category.id,
      costCenterId: costCenter.id,
      siteClassId,
      name: request.name,
      unit: request.unit,
      quant: request.quant,
    };

    if (request.kind === 'material') {
      return await prisma.materials.create({
        data,
        select: catalogueItemSelect,
      });
    }
    if (request.kind === 'labour') {
      return await prisma.labour.create({
        data: { ...data, labourType: request.labourType! },
        select: catalogueItemSelect,
      });
    }
    return await prisma.overheads.create({
      data,
      select: catalogueItemSelect,
    });
  }

  async createCategory(
    request: CreateCategoryRequest,
  ): Promise<CreateCategoryResponse> {
    return await prisma.categories.create({
      data: {
        userId: request.userId,
        companyId: request.companyId,
        name: request.name,
      },
      select: categorySelect,
    });
  }

  // Creates a recipe and its components together, or nothing at all: a recipe
  // saved without its components would be an empty shell on the takeoff.
  //
  // The category and every component must be rows this company can see, and
  // each component takes its unit from its catalogue item (a brick is counted
  // in Nr wherever it is used), which is why the browser never sends one.
  async createRecipe(
    request: CreateRecipeRequest,
  ): Promise<CreateRecipeResponse> {
    return await prisma.$transaction(async (tx) => {
      const visible = visibleTo(request.companyId);

      const category = await tx.categories.findFirst({
        where: { id: request.categoryId, ...visible },
        select: { id: true },
      });
      if (!category) {
        throw new NotFoundException('Category not found');
      }

      // The classes the recipe is for. Site, building and wind classes are all
      // required on a new recipe; each id must be a class this company can use.
      const classWhere = classesOfCompany(request.companyId);
      const siteClassIds = request.siteClassIds ?? [];
      const buildingClassIds = request.buildingClassIds ?? [];
      const windClassIds = request.windClassIds ?? [];

      assertAllFound(
        await tx.siteClasses.findMany({
          where: { id: { in: siteClassIds }, ...classWhere },
          select: { id: true },
        }),
        siteClassIds,
        'site class',
      );
      assertAllFound(
        await tx.buildingClasses.findMany({
          where: { id: { in: buildingClassIds }, ...classWhere },
          select: { id: true },
        }),
        buildingClassIds,
        'building class',
      );
      assertAllFound(
        await tx.windClasses.findMany({
          where: { id: { in: windClassIds }, ...classWhere },
          select: { id: true },
        }),
        windClassIds,
        'wind class',
      );

      const materialUnits = await tx.materials.findMany({
        where: {
          id: { in: request.materials.map((c) => c.itemId) },
          ...visible,
        },
        select: { id: true, unit: true },
      });
      const labourUnits = await tx.labour.findMany({
        where: { id: { in: request.labour.map((c) => c.itemId) }, ...visible },
        select: { id: true, unit: true },
      });
      const overheadUnits = await tx.overheads.findMany({
        where: {
          id: { in: request.overheads.map((c) => c.itemId) },
          ...visible,
        },
        select: { id: true, unit: true },
      });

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
      const materialUnit = unitOf(materialUnits, 'material');
      const labourUnit = unitOf(labourUnits, 'labour');
      const overheadUnit = unitOf(overheadUnits, 'overhead');

      // Every recipe uses the Rate-based form until the form chooser exists.
      // Needs the Rate-based form type and a form of that type to be seeded.

      const created = await tx.recipes.create({
        data: {
          userId: request.userId,
          companyId: request.companyId,
          categoryId: category.id,
          name: request.name,
          description: request.description,
          unit: request.unit,
          recipeSiteClasses: {
            create: siteClassIds.map((siteClassId) => ({
              userId: request.userId,
              siteClassId,
            })),
          },
          recipeBuildingClasses: {
            create: buildingClassIds.map((buildingClassId) => ({
              userId: request.userId,
              buildingClassId,
            })),
          },
          recipeWindClasses: {
            create: windClassIds.map((windClassId) => ({
              userId: request.userId,
              windClassId,
            })),
          },
          recipeMaterials: {
            create: request.materials.map((c) => ({
              userId: request.userId,
              materialId: c.itemId,
              quantity: c.quantity,
              unit: materialUnit(c.itemId),
            })),
          },
          recipeLabour: {
            create: request.labour.map((c) => ({
              userId: request.userId,
              labourId: c.itemId,
              quantity: c.quantity,
              unit: labourUnit(c.itemId),
            })),
          },
          recipeOverheads: {
            create: request.overheads.map((c) => ({
              userId: request.userId,
              overheadId: c.itemId,
              quantity: c.quantity,
              unit: overheadUnit(c.itemId),
            })),
          },
        },
        select: recipeOptionSelect,
      });

      return toRecipeOption(created);
    });
  }

  // Adds one line: the recipe applied to one measurement. The line takes its
  // unit from the recipe (a wall recipe per m² gives an m² line), which is why
  // the browser never sends a unit. The recipe must be one of this company's
  // and not archived, otherwise someone could attach another company's recipe
  // by sending its id.
  async addLineItem(
    request: AddLineItemRequest,
  ): Promise<GetBillOfQuantsResponse> {
    const recipe = await prisma.recipes.findFirst({
      where: {
        id: request.recipeId,
        companyId: request.companyId,
        isArchived: false,
      },
      select: { id: true, unit: true },
    });
    if (!recipe) {
      throw new NotFoundException('Recipe not found');
    }
    // An Advanced recipe has no single unit to take off against yet
    if (recipe.unit === null) {
      throw new BadRequestException(
        'This recipe has no single unit, so it cannot be added to a takeoff yet.',
      );
    }

    const created = await prisma.takeoffItems.create({
      data: {
        userId: request.userId,
        companyId: request.companyId,
        projectId: request.projectId,
        recipeId: recipe.id,
        description: request.description,
        measurement: request.measurement,
        unit: recipe.unit,
        notes: request.notes,
      },
      select: { id: true },
    });

    const [lineItem] = await this.findLineItems({
      companyId: request.companyId,
      projectId: request.projectId,
      id: created.id,
    });
    return lineItem;
  }

  // Saves the edited location, notes and measurement of several lines at once.
  // All or nothing: if any line isn't in this project, nothing is saved.
  async updateProjectLineItems(
    request: UpdateProjectLineItemsRequest,
  ): Promise<UpdateLineItemsResponse> {
    const ids = request.lineItems.map((item) => item.id);

    return await prisma.$transaction(async (tx) => {
      // One query finds which of the lines really belong to this project
      const existing = await tx.takeoffItems.findMany({
        where: {
          id: { in: ids },
          companyId: request.companyId,
          projectId: request.projectId,
        },
        select: { id: true },
      });
      const existingIds = new Set(existing.map((item) => item.id));
      const missing = ids.filter((id) => !existingIds.has(id));
      if (missing.length > 0) {
        throw new NotFoundException(
          `Line items not found in this project: ${missing.join(', ')}`,
        );
      }

      for (const item of request.lineItems) {
        await tx.takeoffItems.update({
          where: { id: item.id },
          data: {
            description: item.description,
            measurement: item.measurement,
            notes: item.notes,
          },
        });
      }

      return { success: true, updatedItems: request.lineItems.length };
    });
  }

  // Marks the project's takeoff finished or reopens it. The status shown on the
  // projects list, the completed flag the dashboard counts, and the completion
  // time are all kept in step, so they can't disagree.
  async updateProjectStatus(
    request: UpdateProjectStatusRequest,
  ): Promise<UpdateProjectStatusResponse> {
    return await prisma.projects.update({
      where: { id: request.projectId, companyId: request.companyId },
      data: {
        completed: request.completed,
        completedAt: request.completed ? new Date() : null,
        status: request.completed ? 'completed' : 'in_progress',
      },
      select: { id: true, completed: true },
    });
  }

  // Deletes the chosen lines. All or nothing: if any isn't in this project,
  // nothing is deleted. Returns the ids that were deleted.
  async deleteProjectLineItems(
    request: DeleteProjectLineItemsRequest,
  ): Promise<DeletedLineItemsResponse> {
    return await prisma.$transaction(async (tx) => {
      const existing = await tx.takeoffItems.findMany({
        where: {
          id: { in: request.lineItemIds },
          companyId: request.companyId,
          projectId: request.projectId,
        },
        select: { id: true },
      });
      const existingIds = new Set(existing.map((item) => item.id));
      const missing = request.lineItemIds.filter((id) => !existingIds.has(id));
      if (missing.length > 0) {
        throw new NotFoundException(
          `Line items not found in this project: ${missing.join(', ')}`,
        );
      }

      await tx.takeoffItems.deleteMany({
        where: {
          id: { in: [...existingIds] },
          companyId: request.companyId,
          projectId: request.projectId,
        },
      });

      return [...existingIds].map((id) => ({ id }));
    });
  }

  // "Start afresh": removes every line of the project's takeoff. The project
  // itself stays.
  async deleteProjectBillOfQuants(
    request: BillOfQuantsScope,
  ): Promise<DeleteProjectBillOfQuantsResponse> {
    const deleted = await prisma.takeoffItems.deleteMany({
      where: { projectId: request.projectId, companyId: request.companyId },
    });

    return { success: true, deletedItems: deleted.count };
  }

  async getBillOfQuantsForPdfDownload({
    projectId,
    companyId,
    clerkId,
  }: {
    projectId: string;
    companyId: string;
    clerkId: string;
  }) {
    const response = await prisma.$transaction(async (tx) => {
      // check if the user id exist

      const user = await tx.users.findFirst({ where: { clerkId: clerkId } });
      if (user == null || user == undefined) {
        throw new NotFoundException('user not found, cannot process operation');
      }

      // get project details and company nae

      const projectDetails = await tx.$queryRaw<PDFProjectDetailsResponse[]>`
      SELECT
    p."name"     AS "projectName",
    p."clientName" AS "clientName",
    p."address"  AS "projectAddress",
    p."city"     AS "projectCity",
    p."postcode" AS "projectPostCode",
    p."state"    AS "projectState",
    p."type"     AS "projectType",
    sc."name"    AS "siteClassName",
    wc."name"    AS "windClassName",
    bc."name"    AS "buildingClassName",
    c."name"     AS "companyName",
    c."address"  AS "companyAddress",
    c."state"    AS "companyState",
    c."postcode" AS "companyPostCode",
    c."country"  AS "companyCountry"
  FROM projects p
  JOIN companies c ON c."id" = p."companyId"
  LEFT JOIN site_classes sc     ON sc."id" = p."siteClassId"
  LEFT JOIN wind_classes wc     ON wc."id" = p."windClassId"
  LEFT JOIN building_classes bc ON bc."id" = p."buildingClassId"
  WHERE p."id" = ${projectId}
    AND p."companyId" = ${companyId}
    AND p."userId" = ${user.id}
  LIMIT 1`;

      if (
        projectDetails.length == 0 ||
        projectDetails == null ||
        projectDetails == undefined
      ) {
        throw new InternalServerErrorException(
          'project and company does not exist.',
        );
      }

      const billOfQuantsPDF: billOfQuantsPdfItemsResponse = [];

      const materialResponse = await tx.$queryRaw<billOfQuantsPdfItemsResponse>`
SELECT
    m."name"  AS "name",
    m."unit"  AS "unit",
    SUM(ti."measurement" * rm."quantity") AS "materialQuants",
    cc."name" AS "costCenterName",
    cc."code" AS "costCenterCode",
    sc."name" AS "siteClassName",
    c."name"  AS "categoryName"
  FROM takeoff_items ti
  JOIN recipes r            ON r."id" = ti."recipeId"
  JOIN recipe_materials rm  ON rm."recipeId" = r."id"
  JOIN materials m          ON m."id" = rm."materialId"
  JOIN cost_centers cc      ON cc."id" = m."costCenterId"
  JOIN categories c         ON c."id" = m."categoryId"
  LEFT JOIN site_classes sc ON sc."id" = m."siteClassId"
  WHERE ti."projectId" = ${projectId}
    AND ti."companyId" = ${companyId}
        AND ti."userId" = ${user.id}
  GROUP BY m."id", m."name", m."unit", cc."name", cc."code", sc."name", c."name"
  ORDER BY cc."name", m."name"
`;
      const labourResponse = await tx.$queryRaw<billOfQuantsPdfItemsResponse>`

SELECT
    l."name"  AS "name",
    l."unit"  AS "unit",
    SUM(ti."measurement" * rl."quantity") AS "labourQuants",
    cc."name" AS "costCenterName",
    cc."code" AS "costCenterCode",
    sc."name" AS "siteClassName",
    c."name"  AS "categoryName"
  FROM takeoff_items ti
  JOIN recipes r            ON r."id" = ti."recipeId"
  JOIN recipe_labour rl     ON rl."recipeId" = r."id"
  JOIN labour l             ON l."id" = rl."labourId"
  JOIN cost_centers cc      ON cc."id" = l."costCenterId"
  JOIN categories c         ON c."id" = l."categoryId"
  LEFT JOIN site_classes sc ON sc."id" = l."siteClassId"
  WHERE ti."projectId" = ${projectId}
    AND ti."companyId" = ${companyId}
    AND ti."userId" = ${user.id}
  GROUP BY l."id", l."name", l."unit", cc."name", cc."code", sc."name", c."name"
  ORDER BY cc."name", l."name"
`;

      const overheadResponse = await tx.$queryRaw<billOfQuantsPdfItemsResponse>`

 SELECT
    o."name"  AS "name",
    o."unit"  AS "unit",
    SUM(ti."measurement" * ro."quantity") AS "overheadQuants",
    cc."name" AS "costCenterName",
    cc."code" AS "costCenterCode",
    sc."name" AS "siteClassName",
    c."name"  AS "categoryName"
  FROM takeoff_items ti
  JOIN recipes r            ON r."id" = ti."recipeId"
  JOIN recipe_overheads ro  ON ro."recipeId" = r."id"
  JOIN overheads o          ON o."id" = ro."overheadId"
  JOIN cost_centers cc      ON cc."id" = o."costCenterId"
  JOIN categories c         ON c."id" = o."categoryId"
  LEFT JOIN site_classes sc ON sc."id" = o."siteClassId"
  WHERE ti."projectId" = ${projectId}
    AND ti."companyId" = ${companyId}
        AND ti."userId" = ${user.id}
  GROUP BY o."id", o."name", o."unit", cc."name", cc."code", sc."name", c."name"
  ORDER BY cc."name", o."name"
`;

      for (const eachLabourItem of labourResponse) {
        // add the items to the bill of quants

        billOfQuantsPDF.push(eachLabourItem);
      }

      for (const eachMaterialItem of materialResponse) {
        billOfQuantsPDF.push(eachMaterialItem);
      }

      for (const eachOverheadItem of overheadResponse) {
        billOfQuantsPDF.push(eachOverheadItem);
      }
      return {
        projectDetails: projectDetails[0],
        billOfQuants: billOfQuantsPDF,
      };
    });

    return response;
  }
}

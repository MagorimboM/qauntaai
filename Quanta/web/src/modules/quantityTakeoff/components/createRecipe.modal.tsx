/**
 * createRecipe.modal.tsx
 *
 * CreateRecipeModal: the takeoff's "Create recipe" form. It is the recipe
 * library's shared form, bound to the takeoff's own routes for this project, so
 * the two can't drift apart.
 */

import { useMemo } from "react";
import { CreateRecipeModal as SharedCreateRecipeModal } from "@/modules/recipeLibrary/components/createRecipeModal";
import type { CreateRecipeApi } from "@/modules/recipeLibrary/contracts/recipeLibrary.response.contracts";
import {
  createCatalogueItem,
  createCategory,
  createRecipe,
  getRecipeCatalogue,
} from "@/modules/quantityTakeoff/api/api";
import {
  createBuildingClass,
  createCostCenter,
  createSiteClass,
  createWindClass,
} from "@/modules/recipeLibrary/api/api";
import type { RecipeOption } from "@/modules/quantityTakeoff/contracts/quantityTakeOff.response";

/**
 * The takeoff's "Create recipe" form. It is the same form as the recipe
 * library's (one form, so the two can't drift apart). This file only binds that
 * form to the takeoff's own routes for this project.
 *
 * The catalogue, new catalogue items, new categories and the recipe itself go
 * through the takeoff's routes. The site, building and wind classes and the cost
 * centres come back in the same catalogue response, so the form's dropdowns are
 * filled from it. New building and site classes are still made through the
 * recipe library's routes.
 *
 * `onCreated` receives the saved recipe shaped like the "Add line item" list,
 * so the picker can show it and select it straight away.
 */
export function CreateRecipeModal({
  companyId,
  projectId,
  onCreated,
  onClose,
}: {
  companyId: string;
  projectId: string;
  onCreated: (recipe: RecipeOption) => void;
  onClose: () => void;
}) {
  // Stable between renders: the form loads the catalogue when `api` changes
  const api = useMemo<CreateRecipeApi<RecipeOption>>(
    () => ({
      loadCatalogue: () => getRecipeCatalogue({ companyId, projectId }),
      createCatalogueItem: (item) =>
        createCatalogueItem({ companyId, projectId, ...item }),
      createCategory: (name) => createCategory({ companyId, projectId, name }),
      createRecipe: (recipe) => createRecipe({ companyId, projectId, ...recipe }),

      loadClasses: async () => {
        const catalogue = await getRecipeCatalogue({ companyId, projectId });
        return {
          buildingClasses: catalogue.buildingClasses,
          siteClasses: catalogue.siteClasses,
          windClasses: catalogue.windClasses,
        };
      },
      createCostCenter: (costCenter) =>
        createCostCenter({ companyId, ...costCenter }),
      createBuildingClass: async (buildingClass) => {
        const created = await createBuildingClass({ companyId, ...buildingClass });
        return {
          id: created.buildingClassId,
          name: created.buildingClassName,
          description: created.buildingClassDescription,
        };
      },
      createSiteClass: async (siteClass) => {
        const created = await createSiteClass({ companyId, ...siteClass });
        return {
          id: created.siteClassId,
          name: created.siteClassName,
          description: created.siteClassDescription,
        };
      },
      createWindClass: async (windClass) => {
        const created = await createWindClass({ companyId, ...windClass });
        return {
          id: created.windClassId,
          name: created.windClassName,
          description: created.windClassDescription,
        };
      },
    }),
    [companyId, projectId],
  );

  return (
    <SharedCreateRecipeModal api={api} onCreated={onCreated} onClose={onClose} />
  );
}
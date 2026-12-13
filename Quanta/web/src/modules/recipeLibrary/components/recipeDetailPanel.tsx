/**
 * recipeDetailPanel.tsx
 *
 * RecipeDetailPanel: the selected recipe in full, with its Edit, Archive/Restore
 * and Delete actions. EmptyRecipeDetail is shown when there is no recipe.
 */

import { useState } from "react";
import type { ReactNode } from "react";
import { MdOutlineLayers } from "react-icons/md";
import { RecipeForm } from "@/modules/recipeLibrary/components/recipeForm";
import { archiveRecipe, deleteRecipe } from "@/modules/recipeLibrary/api/api";
import type {
  Category,
  Recipe,
} from "@/modules/recipeLibrary/contracts/recipeLibrary.response.contracts";
import { getRecipeClassNames } from "@/modules/recipeLibrary/utils/recipeClassNames";
import { ConfirmDeletionModal } from "@/modules/recipeLibrary/components/confirmDeletion";
import { LoadingModal } from "@/common/components/loadingModal";
import { apiErrorMessage } from "@/common/utils/apiErrorMessage";

// A value the backend doesn't send yet
function Missing() {
  return <span className="font-normal text-[#8a8678]">&mdash;</span>;
}

function SectionHeading({
  children,
  extra,
}: {
  children: ReactNode;
  extra?: ReactNode;
}) {
  return (
    <div className="mb-1.5 flex items-center justify-between">
      <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#a8a496]">
        {children}
      </h3>
      {extra}
    </div>
  );
}

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-[9px]">
      <dt className="text-[#a8a496]">{label}</dt>
      <dd className="m-0 text-right font-medium text-[#f2efe6]">{children}</dd>
    </div>
  );
}

// Shown in the right-hand column when there is no recipe to show
export function EmptyRecipeDetail() {
  return (
    <aside
      className="flex min-h-0 min-w-0 flex-col border border-[#2a2a2a] bg-[#1f1f1f] items-center justify-center gap-1.5 p-8 text-center"
    >
      <span className="flex size-9 items-center justify-center rounded-[2px] border border-[#2e2e2e] bg-[#151515] text-[#8a8678]">
        <MdOutlineLayers size={18} />
      </span>
      <p className="mt-1 text-sm font-medium text-[#f2efe6]">
        No recipe selected
      </p>
      <p className="text-xs text-[#a8a496]">
        Select a recipe to see what goes into it.
      </p>
    </aside>
  );
}

/**
 * The selected recipe in full, with its actions:
 *  - Edit: change the name, description, category and ingredient quantities.
 *  - Archive: hide the recipe without losing it. Takeoffs that already use it
 *    keep working. In the archived view this becomes Restore.
 *  - Delete: remove it for good. Refused if a takeoff still uses the recipe
 *    (archive it instead), because deleting would strip the recipe from those
 *    takeoff lines.
 * The panel never changes the list itself; it tells the page what happened
 * through `onUpdated` and `onRemoved`. The page gives it a `key` of the recipe's
 * id, so choosing another recipe starts it fresh (dialogs closed).
 *
 * Layout: name and actions on top, then the components table, then the details
 * and notes.
 *
 * TODO :: [backend] The design also shows each component's type (material,
 * labour or overhead), the recipe's source and when it was last edited. The
 * recipe response only carries materials, so those aren't shown.
 * TODO :: [feature] The design has a "Duplicate" button. There is no duplicate
 * call yet, so it isn't shown.
 */
export function RecipeDetailPanel({
  recipe,
  companyId,
  categories,
  isArchivedView,
  onUpdated,
  onRemoved,
}: {
  recipe: Recipe;
  companyId: string;
  categories: Category[];
  isArchivedView: boolean;
  onUpdated: (recipe: Recipe) => void;
  onRemoved: (recipeId: string) => void;
}) {
  const [showEditForm, setShowEditForm] = useState<boolean>(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);
  const [isArchiving, setIsArchiving] = useState<boolean>(false);

  // Archives (or restores) the recipe, then it leaves the list being viewed
  async function toggleArchived() {
    setIsArchiving(true);
    try {
      await archiveRecipe({
        companyId,
        recipeId: recipe.recipeId,
        archived: !isArchivedView,
      });
      onRemoved(recipe.recipeId);
    } catch {
      // apiClient already reports the failure; the recipe stays where it is
    } finally {
      setIsArchiving(false);
    }
  }

  // Run by the confirm dialog. Throwing keeps the dialog open and shows the
  // reason, for example "used by 3 takeoff lines".
  async function deleteThisRecipe() {
    try {
      await deleteRecipe({ companyId, recipeId: recipe.recipeId });
    } catch (error) {
      throw new Error(
        apiErrorMessage(error, "Couldn't delete the recipe. Please try again."),
      );
    }
    onRemoved(recipe.recipeId);
  }

  const materials = recipe.recipeMaterials;
  const { building, site } = getRecipeClassNames(recipe);

  return (
    <aside
      aria-label="Recipe details"
      className="flex min-h-0 min-w-0 flex-col border border-[#2a2a2a] bg-[#1f1f1f] overflow-y-auto"
    >
      {/* name and actions */}
      <div className="flex flex-col gap-3.5 border-b border-[#2a2a2a] p-5">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold leading-6 tracking-[-0.01em] text-[#f2efe6]">
            {recipe.recipeName}
          </h2>
          <p className="mt-0.5 text-[#a8a496]">
            Per {recipe.recipeUnit} &middot; {recipe.categoryName}
          </p>
        </div>

        <div className="flex gap-2.5">
          {isArchivedView ? (
            <button
              type="button"
              onClick={toggleArchived}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[2px] font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 bg-[#f4e0ad] font-semibold text-[#1f1f1f] hover:bg-[#fff1cc] focus-visible:ring-[#f4e0ad]/40 h-10 flex-1 px-4 text-sm"
            >
              Restore
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setShowEditForm(true)}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[2px] font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 bg-[#f4e0ad] font-semibold text-[#1f1f1f] hover:bg-[#fff1cc] focus-visible:ring-[#f4e0ad]/40 h-10 flex-1 px-4 text-sm"
              >
                Edit recipe
              </button>
              <button
                type="button"
                onClick={toggleArchived}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[2px] font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 border border-[#2e2e2e] bg-transparent text-[#f2efe6] hover:bg-[#262626] focus-visible:ring-[#f4e0ad]/30 h-10 px-4 text-sm"
              >
                Archive
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setShowDeleteConfirm(true)}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[2px] font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 border border-[#ff8a7a] bg-transparent text-[#ff8a7a] hover:bg-[#ff8a7a]/10 focus-visible:ring-[#ff8a7a]/30 h-10 px-4 text-sm"
          >
            Delete
          </button>
        </div>
      </div>

      {/* what it is made of */}
      <div className="pb-2 pt-4">
        <div className="px-5">
          <SectionHeading
            extra={
              <span className="text-[13px] tabular-nums text-[#a8a496]">
                {materials.length} item{materials.length === 1 ? "" : "s"}
              </span>
            }
          >
            Components
          </SectionHeading>
        </div>

        <div className="grid grid-cols-[1fr_110px_64px] gap-3 px-5 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#a8a496]">
          <span>Name</span>
          <span className="text-right">Qty per {recipe.recipeUnit}</span>
          <span>Unit</span>
        </div>

        {materials.length > 0 ? (
          materials.map((material) => (
            <div
              key={material.id}
              className="grid grid-cols-[1fr_110px_64px] items-center gap-3 border-t border-[#2a2a2a] px-5 py-2.5 hover:bg-[#242424]"
            >
              <span className="min-w-0 truncate font-medium text-[#f2efe6]">
                {material.name}
              </span>
              <span className="text-right font-medium tabular-nums text-[#f2efe6]">
                {material.quantity.toLocaleString(undefined, {
                  maximumFractionDigits: 4,
                })}
              </span>
              <span className="text-[#a8a496]">{material.unit}</span>
            </div>
          ))
        ) : (
          <p className="border-t border-[#2a2a2a] px-5 py-6 text-center text-xs text-[#a8a496]">
            This recipe has no components.
          </p>
        )}
      </div>

      <div className="border-t border-[#2a2a2a] px-5 py-4">
        <SectionHeading>Details</SectionHeading>
        <dl className="m-0">
          <DetailRow label="Category">{recipe.categoryName}</DetailRow>
          <DetailRow label="Site class">
            {site.length > 0 ? site.join(", ") : <Missing />}
          </DetailRow>
          <DetailRow label="Building class">
            {building.length > 0 ? building.join(", ") : <Missing />}
          </DetailRow>
          <DetailRow label="Unit">{recipe.recipeUnit}</DetailRow>
        </dl>
      </div>

      {recipe.recipeDescription ? (
        <div className="border-t border-[#2a2a2a] px-5 pb-5 pt-4">
          <SectionHeading>Notes</SectionHeading>
          <p className="mt-1.5 leading-relaxed text-[#a8a496]">
            {recipe.recipeDescription}
          </p>
        </div>
      ) : null}

      {showEditForm ? (
        <RecipeForm
          recipe={recipe}
          companyId={companyId}
          categories={categories}
          onSaved={(updated) => {
            onUpdated(updated);
            setShowEditForm(false);
          }}
          onClose={() => setShowEditForm(false)}
        />
      ) : null}

      {showDeleteConfirm ? (
        <ConfirmDeletionModal
          header="Delete recipe"
          message={`Delete "${recipe.recipeName}" for good? This cannot be undone. If you only want it out of the way, archive it instead.`}
          workingMessage="Deleting recipe"
          onConfirm={deleteThisRecipe}
          onClose={() => setShowDeleteConfirm(false)}
        />
      ) : null}

      <LoadingModal
        show={isArchiving}
        message={isArchivedView ? "Restoring recipe" : "Archiving recipe"}
      />
    </aside>
  );
}
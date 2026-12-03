import { useState } from "react";
import { MdMoreVert, MdOutlineLayers } from "react-icons/md";
import { FiArchive, FiRotateCcw, FiTrash2 } from "react-icons/fi";
import { RecipeForm } from "@/modules/recipeLibrary/components/recipeForm";
import { archiveRecipe, deleteRecipe } from "@/modules/recipeLibrary/api/api";
import type {
  Category,
  Recipe,
} from "@/modules/recipeLibrary/contracts/recipeLibrary.response.contracts";
import { getRecipeClassification } from "@/modules/recipeLibrary/contracts/recipeClassification";
import { ConfirmDeletionModal } from "@/modules/recipeLibrary/components/confirmDeletion";
import {
  badgeClass,
  iconButton,
  menuClass,
  menuItemClass,
  panelClass,
  panelTitleClass,
  secondaryButton,
} from "@/modules/recipeLibrary/components/recipeLibrary.styles";
import { LoadingModal } from "@/common/components/loadingModal";
import { apiErrorMessage } from "@/common/utils/apiErrorMessage";

// Shown in the right-hand column when there is no recipe to show
export function EmptyRecipeDetail() {
  return (
    <aside
      className={`${panelClass} items-center justify-center gap-1.5 p-8 text-center`}
    >
      <span className="flex size-9 items-center justify-center rounded-lg bg-[#f5f5f6] text-[#a1a1aa]">
        <MdOutlineLayers size={18} />
      </span>
      <p className="mt-1 text-xs font-medium text-[#27272a]">
        No recipe selected
      </p>
      <p className="text-[11px] text-[#71717a]">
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
 * id, so choosing another recipe starts it fresh (menu and dialogs closed).
 *
 * TODO :: [feature] The design has an "Add component" button. The edit form
 * can't add materials yet (see RecipeForm), so it isn't shown.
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
  const [showMenu, setShowMenu] = useState<boolean>(false);
  const [showEditForm, setShowEditForm] = useState<boolean>(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);
  const [isArchiving, setIsArchiving] = useState<boolean>(false);

  // Archives (or restores) the recipe, then it leaves the list being viewed
  async function toggleArchived() {
    setShowMenu(false);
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
  // The recipe's own building and site class (empty until the backend has them)
  const { building, site } = getRecipeClassification(recipe);

  return (
    <aside className={`${panelClass} overflow-hidden`}>
      <div className={panelTitleClass}>
        <span className="truncate">{recipe.categoryName}</span>

        <div className="relative -mr-1.5">
          <button
            type="button"
            title="recipe-actions-toggle"
            aria-label="Recipe actions"
            onClick={() => setShowMenu((prev) => !prev)}
            className={iconButton}
          >
            <MdMoreVert size={16} />
          </button>
          {showMenu ? (
            <div title="recipe-action-option" className={menuClass}>
              <button onClick={toggleArchived} className={menuItemClass}>
                {isArchivedView ? (
                  <FiRotateCcw size={14} />
                ) : (
                  <FiArchive size={14} />
                )}
                {isArchivedView ? "Restore" : "Archive"}
              </button>
              <button
                onClick={() => {
                  setShowMenu(false);
                  setShowDeleteConfirm(true);
                }}
                className={`${menuItemClass} text-[#b91c1c] hover:bg-[#fef2f2]`}
              >
                <FiTrash2 size={14} />
                Delete
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <div className="shrink-0 border-b border-[#f0f0f1] px-3 py-3">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-sm font-semibold leading-snug text-[#18181b]">
            {recipe.recipeName}
          </h2>
          {!isArchivedView ? (
            <button
              type="button"
              onClick={() => setShowEditForm(true)}
              className={`${secondaryButton} h-7 shrink-0`}
            >
              Edit
            </button>
          ) : null}
        </div>

        {recipe.recipeDescription ? (
          <p className="mt-1.5 text-xs leading-relaxed text-[#52525b]">
            {recipe.recipeDescription}
          </p>
        ) : null}

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          <span className={badgeClass}>{recipe.categoryName}</span>
          {building ? <span className={badgeClass}>{building.name}</span> : null}
          {site ? <span className={badgeClass}>{site.badge}</span> : null}
          <span className={badgeClass}>Unit: {recipe.recipeUnit}</span>
        </div>
      </div>

      <div className="flex h-8 shrink-0 items-center justify-between border-b border-[#e4e4e7] bg-[#f5f5f6] px-3 text-[11px] font-medium text-[#52525b]">
        <span>
          Components &amp; ratios
          <span className="ml-1.5 font-normal text-[#a1a1aa]">
            per {recipe.recipeUnit}
          </span>
        </span>
        <span className="font-normal tabular-nums text-[#71717a]">
          {materials.length} item{materials.length === 1 ? "" : "s"}
        </span>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {materials.map((material, index) => (
          <div
            key={material.id}
            className="flex min-h-9 items-center gap-3 border-b border-[#f0f0f1] px-3 py-1.5 hover:bg-[#fafafa]"
          >
            <span className="w-5 shrink-0 text-[11px] tabular-nums text-[#a1a1aa]">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="min-w-0 flex-1 text-xs text-[#27272a]">
              {material.name}
            </span>
            <span className="shrink-0 text-xs tabular-nums text-[#18181b]">
              {material.quantity.toLocaleString(undefined, {
                maximumFractionDigits: 4,
              })}{" "}
              <span className="text-[#71717a]">
                {material.unit} / {recipe.recipeUnit}
              </span>
            </span>
          </div>
        ))}
      </div>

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
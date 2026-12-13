/**
 * recipeList.tsx
 *
 * RecipeList: the recipes of the current page as selectable rows, a placeholder
 * while they load, or a message when there are none.
 */

import { MdOutlineSearch } from "react-icons/md";
import type { Recipe } from "@/modules/recipeLibrary/contracts/recipeLibrary.response.contracts";
import { getRecipeClassNames } from "@/modules/recipeLibrary/utils/recipeClassNames";
import { LoadError } from "@/common/components/loadError";

// The recipes of the current page as selectable rows, a placeholder while they
// load, or a message when there are none. Clicking a row only selects it; the
// detail panel beside the list shows it and holds its edit, archive and delete
// actions.
//
// Each row: the name and "per m² · 6 components" on the left; the category and
// its site and building classes on the right. The classes show once the backend
// sends them (see recipeClassNames.ts).
export function RecipeList({
  recipeList,
  isLoading,
  hasError = false,
  onRetry,
  isArchivedView,
  selectedRecipeId,
  onSelectRecipe,
}: {
  recipeList: Recipe[];
  isLoading: boolean;
  // the request FAILED: say so (with a retry) instead of "No matching recipes"
  hasError?: boolean;
  onRetry?: () => void;
  isArchivedView: boolean;
  selectedRecipeId: string | null;
  onSelectRecipe: (recipeId: string) => void;
}) {
  if (isLoading) {
    return (
      <div>
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="flex animate-pulse items-center gap-3.5 border-b border-[#2a2a2a] px-5 py-3"
          >
            <div className="flex-1">
              <div className="h-3.5 w-2/3 bg-[#262626]" />
              <div className="mt-2 h-3 w-1/3 bg-[#262626]" />
            </div>
            <div className="h-8 w-28 bg-[#262626]" />
          </div>
        ))}
      </div>
    );
  }

  if (hasError) {
    return <LoadError message="Couldn't load recipes." onRetry={onRetry} />;
  }

  if (recipeList.length === 0) {
    return (
      <div className="flex h-52 flex-col items-center justify-center text-center">
        <MdOutlineSearch size={20} className="text-[#8a8678]" />
        <p className="mt-2 text-sm font-medium text-[#f2efe6]">
          {isArchivedView ? "No archived recipes" : "No matching recipes"}
        </p>
        <p className="mt-0.5 text-xs text-[#a8a496]">
          {isArchivedView
            ? "Recipes you archive appear here."
            : "Try a different search term or filter."}
        </p>
      </div>
    );
  }

  return (
    <div>
      {recipeList.map((recipe) => {
        const active = recipe.recipeId === selectedRecipeId;
        const count = recipe.recipeMaterials.length;
        const { building, site } = getRecipeClassNames(recipe);
        const classLine = [
          site.length > 0 ? `Site ${site.join(", ")}` : "",
          building.length > 0 ? `Class ${building.join(", ")}` : "",
        ]
          .filter(Boolean)
          .join(" · ");

        return (
          <button
            key={recipe.recipeId}
            type="button"
            onClick={() => onSelectRecipe(recipe.recipeId)}
            aria-pressed={active}
            className={`flex w-full cursor-pointer items-center gap-3.5 border-b border-l-2 border-b-[#2a2a2a] px-5 py-3 text-left outline-none transition-colors focus-visible:bg-[#242424] ${
              active
                ? "border-l-[#f4e0ad] bg-[#242424]"
                : "border-l-transparent hover:bg-[#242424]"
            }`}
          >
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-[#f2efe6]">
                {recipe.recipeName}
              </span>
              <span className="block truncate text-[13px] text-[#a8a496]">
                per {recipe.recipeUnit} · {count} component
                {count === 1 ? "" : "s"}
              </span>
            </span>

            <span className="min-w-[132px] max-w-[45%] shrink-0 text-right">
              <span className="block truncate text-[13px] font-medium text-[#f2efe6]">
                {recipe.categoryName}
              </span>
              {classLine ? (
                <span className="block truncate text-[13px] text-[#a8a496]">
                  {classLine}
                </span>
              ) : null}
            </span>

            <span aria-hidden="true" className="text-base text-[#f4e0ad]">
              &rsaquo;
            </span>
          </button>
        );
      })}
    </div>
  );
}
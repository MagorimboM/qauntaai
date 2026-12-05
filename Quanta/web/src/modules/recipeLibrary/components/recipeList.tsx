import { MdOutlineLayers, MdOutlineSearch } from "react-icons/md";
import type { Recipe } from "@/modules/recipeLibrary/contracts/recipeLibrary.response.contracts";
import { LoadError } from "@/common/components/loadError";
import { badgeClass } from "@/modules/recipeLibrary/components/recipeLibrary.styles";

// The recipes of the current page as selectable rows, a placeholder while they
// load, or a message when there are none. Clicking a row only selects it; the
// detail panel beside the list shows it and holds its edit, archive and delete
// actions.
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
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="animate-pulse border-b border-[#f0f0f1] px-3 py-3"
          >
            <div className="h-3.5 w-2/3 rounded bg-[#f5f5f6]" />
            <div className="mt-2 h-3 w-5/6 rounded bg-[#f5f5f6]" />
            <div className="mt-2.5 h-3 w-1/4 rounded bg-[#f5f5f6]" />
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
        <MdOutlineSearch size={20} className="text-[#a1a1aa]" />
        <p className="mt-2 text-xs font-medium text-[#27272a]">
          {isArchivedView ? "No archived recipes" : "No matching recipes"}
        </p>
        <p className="mt-0.5 text-[11px] text-[#71717a]">
          {isArchivedView
            ? "Recipes you archive appear here."
            : "Try a different search term or category."}
        </p>
      </div>
    );
  }

  return (
    <div>
      {recipeList.map((recipe) => {
        const active = recipe.recipeId === selectedRecipeId;
        const count = recipe.recipeMaterials.length;
        return (
          <button
            key={recipe.recipeId}
            type="button"
            onClick={() => onSelectRecipe(recipe.recipeId)}
            aria-pressed={active}
            className={`block w-full cursor-pointer border-b border-l-2 border-b-[#f0f0f1] px-3 py-2.5 text-left transition-colors ${
              active
                ? "border-l-[#c2410c] bg-[#fff7ed]"
                : "border-l-transparent hover:bg-[#fafafa]"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <h3
                className={`min-w-0 text-xs font-medium leading-snug ${
                  active ? "text-[#c2410c]" : "text-[#18181b]"
                }`}
              >
                {recipe.recipeName}
              </h3>
              <span className={`${badgeClass} shrink-0 bg-white`}>
                {recipe.recipeUnit}
              </span>
            </div>

            {recipe.recipeDescription ? (
              <p className="mt-1 truncate text-[11px] text-[#71717a]">
                {recipe.recipeDescription}
              </p>
            ) : null}

            <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-[#71717a]">
              <span className="truncate">{recipe.categoryName}</span>
              <span className="flex shrink-0 items-center gap-1 tabular-nums">
                <MdOutlineLayers size={13} className="text-[#a1a1aa]" />
                {count} component{count === 1 ? "" : "s"}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
/**
 * recipeCategoryList.tsx
 *
 * RecipeCategoryList: the list of categories with how many recipes each holds,
 * the current scope and a note on what is being browsed.
 */

import { MdOutlineCategory, MdOutlineLayers } from "react-icons/md";
import type { Category } from "@/modules/recipeLibrary/contracts/recipeLibrary.response.contracts";

// The "All" entry is a filter, not a real category; it keeps the id "all"
const ALL_CATEGORIES_ID = "all";

// The left column of the library: every category with how many recipes it
// holds, a note on what is being browsed, and a loading placeholder.
export function RecipeCategoryList({
  categoryList,
  selectedCategoryId,
  isArchivedView,
  buildingClassName,
  siteClassName,
  onSelectCategory,
}: {
  categoryList: Category[];
  selectedCategoryId: string;
  isArchivedView: boolean;
  // The chosen building and site class, shown as the "Current scope"
  buildingClassName: string;
  siteClassName: string;
  onSelectCategory: (categoryId: string) => void;
}) {
  const allEntry = categoryList.find(
    (category) => category.categoryId === ALL_CATEGORIES_ID,
  );
  const total =
    allEntry?.numberOfRecipes ??
    categoryList.reduce((sum, category) => sum + category.numberOfRecipes, 0);
  const selected = categoryList.find(
    (category) => category.categoryId === selectedCategoryId,
  );

  return (
    <aside className="flex min-h-0 min-w-0 flex-col border border-[#2a2a2a] bg-[#1f1f1f] overflow-hidden">
      <div className="flex h-10 shrink-0 items-center justify-between gap-2 border-b border-[#2a2a2a] px-3 text-xs font-semibold text-[#f2efe6]">
        <span>Categories</span>
        <span className="tabular-nums text-[#71717a]">{total} total</span>
      </div>

      <div className="shrink-0 border-b border-[#f0f0f1] bg-[#fafafa] px-3 py-2">
        <p className="text-[11px] text-[#a1a1aa]">Current scope</p>
        <div className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-[#27272a]">
          <span className="truncate">{buildingClassName}</span>
          <span className="text-[#d4d4d8]">•</span>
          <span className="truncate">{siteClassName}</span>
        </div>
      </div>

      <nav
        className="min-h-0 flex-1 space-y-0.5 overflow-y-auto p-1.5"
        aria-label="Recipe categories"
      >
        {categoryList.length > 0
          ? categoryList.map((category) => {
              const isActive = category.categoryId === selectedCategoryId;
              const isAll = category.categoryId === ALL_CATEGORIES_ID;
              return (
                <button
                  key={category.categoryId}
                  type="button"
                  onClick={() => onSelectCategory(category.categoryId)}
                  className={`flex h-8 w-full cursor-pointer items-center gap-2 rounded-lg px-2 text-left text-xs transition-colors ${
                    isActive
                      ? "bg-[#fff7ed] font-medium text-[#c2410c]"
                      : "text-[#27272a] hover:bg-[#f4f4f5]"
                  }`}
                >
                  <span
                    className={`shrink-0 ${
                      isActive ? "text-[#c2410c]" : "text-[#a1a1aa]"
                    }`}
                  >
                    {isAll ? (
                      <MdOutlineLayers size={15} />
                    ) : (
                      <MdOutlineCategory size={15} />
                    )}
                  </span>
                  <span className="min-w-0 flex-1 truncate">
                    {category.categoryName}
                  </span>
                  <span
                    className={`text-[11px] tabular-nums ${
                      isActive ? "text-[#c2410c]" : "text-[#a1a1aa]"
                    }`}
                  >
                    {category.numberOfRecipes}
                  </span>
                </button>
              );
            })
          : Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="h-8 w-full animate-pulse rounded-lg bg-[#f5f5f6]"
              />
            ))}
      </nav>

      <div className="shrink-0 border-t border-[#f0f0f1] px-3 py-2">
        <p className="text-[11px] leading-relaxed text-[#a1a1aa]">
          Showing{" "}
          <strong className="font-medium text-[#52525b]">
            {isArchivedView ? "archived" : "active"}
          </strong>{" "}
          recipes in{" "}
          <strong className="font-medium text-[#52525b]">
            {selected?.categoryName ?? "all categories"}
          </strong>
          .
        </p>
      </div>
    </aside>
  );
}
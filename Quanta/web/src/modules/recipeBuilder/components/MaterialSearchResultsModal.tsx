/**
 * MaterialSearchResultsModal.tsx
 *
 * MaterialSearchResultsModal: the pop-up listing the materials a search found.
 * Clicking one adds it to the recipe, the list stays open so several can be
 * added in a row, and materials already in the recipe show as "Added".
 */

import { X } from "lucide-react";
import type { MaterialSearchResult } from "@/modules/recipeBuilder/contracts/recipeBuilder.response.contracts";

// The materials the search found. Clicking one adds it to the recipe; the list
// stays open so several can be added in a row, and ones already in the recipe
// are marked "Added" so they can't be added twice.
export function MaterialSearchResultsModal({
  show,
  results,
  addedIds,
  onClose,
  onAdd,
}: {
  show: boolean;
  results: MaterialSearchResult[];
  addedIds: string[];
  onClose: () => void;
  onAdd: (material: MaterialSearchResult) => void;
}) {
  if (!show) return null;

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center bg-[#18181b]/30 p-6 backdrop-blur-sm font-['Inter',ui-sans-serif,system-ui,sans-serif] text-xs tracking-[-0.01em]">
      <div className="flex max-h-[70vh] w-full max-w-md flex-col overflow-hidden rounded-xl border border-[#e4e4e7] bg-white text-[#18181b] shadow-[0_24px_60px_rgba(24,24,27,0.18)]">
        <div className="flex h-10 shrink-0 items-center justify-between border-b border-[#d4d4d8] bg-[#f5f5f6] px-3">
          <h2 className="text-[11px] font-medium text-[#52525b]">
            Search results
            <span className="ml-1.5 font-normal tabular-nums text-[#71717a]">
              {results.length}
            </span>
          </h2>
          <button
            onClick={onClose}
            aria-label="Close search results"
            className="grid size-6 cursor-pointer place-items-center rounded-lg text-[#71717a] transition-colors hover:bg-[#e4e4e7] hover:text-[#18181b]"
          >
            <X size={14} />
          </button>
        </div>

        <div className="flex min-h-0 flex-col overflow-y-auto p-1.5">
          {results.length > 0 ? (
            results.map((material) => {
              const added = addedIds.includes(material.id);
              return (
                <button
                  key={material.id}
                  onClick={() => onAdd(material)}
                  disabled={added}
                  title="add-material"
                  className="flex h-8 shrink-0 cursor-pointer items-center justify-between rounded-lg px-2.5 text-left transition-colors hover:bg-[#fff7ed] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent"
                >
                  <span className="truncate text-xs font-medium">
                    {material.name}
                  </span>
                  <span
                    className={`shrink-0 pl-3 text-[11px] ${
                      added ? "font-medium text-[#c2410c]" : "text-[#71717a]"
                    }`}
                  >
                    {added ? "Added" : material.unit}
                  </span>
                </button>
              );
            })
          ) : (
            <p className="py-8 text-center text-[11px] text-[#71717a]">
              No materials found.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
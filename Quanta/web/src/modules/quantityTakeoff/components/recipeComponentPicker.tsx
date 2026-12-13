/**
 * recipeComponentPicker.tsx
 *
 * RecipeComponentPicker: the search-and-add part of the "Create recipe" form.
 * It switches between materials, labour and overheads, searches the catalogue,
 * adds an item to the recipe, and offers "Create new ..." when one is missing.
 */

import { MdAdd, MdOutlineSearch } from "react-icons/md";
import type {
  CatalogueItem,
  ComponentSection,
} from "@/modules/quantityTakeoff/contracts/quantityTakeOff.response";
import {
  COMPONENT_SECTIONS,
  SECTION_KIND,
  SECTION_LABEL,
} from "@/modules/quantityTakeoff/components/recipeComponents";

// Search the catalogue and add materials, labour or overheads to the recipe.
//
// The "Create new ..." row is pinned under the results and is always there,
// with or without matches, so a missing item can be created without hunting
// for a button. When nothing matches, the same action is offered again, filled
// in from what was typed.
export function RecipeComponentPicker({
  section,
  query,
  items,
  addedIds,
  addedCounts,
  onSectionChange,
  onQueryChange,
  onAdd,
  onCreate,
}: {
  section: ComponentSection;
  query: string;
  // Every catalogue item of this section; filtered here by the query
  items: CatalogueItem[];
  addedIds: string[];
  addedCounts: Record<ComponentSection, number>;
  onSectionChange: (section: ComponentSection) => void;
  onQueryChange: (query: string) => void;
  onAdd: (itemId: string) => void;
  // `name` is what was typed, so the create form can start with it
  onCreate: (name: string) => void;
}) {
  const term = query.trim().toLowerCase();
  const results = items.filter(
    (item) => !term || item.name.toLowerCase().includes(term),
  );
  const word = SECTION_KIND[section];
  const typed = query.trim();

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex gap-1.5">
        {COMPONENT_SECTIONS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => onSectionChange(key)}
            className={`h-8 cursor-pointer rounded-full border px-3 text-xs font-medium transition-colors ${
              section === key
                ? "border-[#FF6B35] bg-[#FF6B35] text-white"
                : "border-[#F0EDE8] bg-white text-[#78716C] hover:border-[#FFD9C9] hover:bg-[#FFF4EE]"
            }`}
          >
            {SECTION_LABEL[key]}{" "}
            <span className="ml-1 text-[11px] opacity-75">
              {addedCounts[key]}
            </span>
          </button>
        ))}
      </div>

      <div className="flex h-9 items-center gap-2 rounded-lg border border-[#F0EDE8] bg-[#FAFAF9] px-2.5 focus-within:border-[#FF6B35] focus-within:bg-white focus-within:ring-[3px] focus-within:ring-[#FFF4EE]">
        <MdOutlineSearch size={18} className="text-[#78716C]" />
        <input
          type="text"
          aria-label="Search the catalogue"
          placeholder={`Search ${SECTION_LABEL[section].toLowerCase()}…`}
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          className="min-w-0 flex-1 bg-transparent text-sm text-[#1C1917] outline-none placeholder:text-[#78716C]"
        />
      </div>

      <div className="flex h-47.5 shrink-0 flex-col overflow-hidden rounded-lg border border-[#F0EDE8] bg-white">
        <div className="min-h-0 flex-1 overflow-y-auto">
          {results.length > 0 ? (
            results.map((item) => {
              const isAdded = addedIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  className="flex items-center gap-2.5 border-b border-[#F0EDE8] px-3 py-1.75"
                >
                  <span className="flex-1 text-sm text-[#1C1917]">
                    {item.name}
                  </span>
                  <span className="text-xs text-[#78716C]">
                    {item.unit}
                  </span>
                  <button
                    type="button"
                    disabled={isAdded}
                    onClick={() => onAdd(item.id)}
                    className={`h-7 rounded-lg border px-3 text-xs font-medium transition-colors ${
                      isAdded
                        ? "border-[#F0EDE8] bg-[#FAFAF9] text-[#78716C]"
                        : "cursor-pointer border-[#FF6B35] bg-white text-[#FF6B35] hover:bg-[#FFF4EE]"
                    }`}
                  >
                    {isAdded ? "Added" : "Add"}
                  </button>
                </div>
              );
            })
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2.5 p-4 text-center">
              <p className="text-sm leading-relaxed text-[#78716C]">
                {typed
                  ? `No ${SECTION_LABEL[section].toLowerCase()} match “${typed}”.`
                  : `There are no ${SECTION_LABEL[section].toLowerCase()} in your catalogue yet.`}
              </p>
              <button
                type="button"
                onClick={() => onCreate(typed)}
                className="h-8.5 cursor-pointer rounded-lg bg-[#FF6B35] px-3.5 text-sm font-medium text-white transition-colors hover:bg-[#E85A26]"
              >
                {typed ? `Create “${typed}” as a new ${word}` : `Create new ${word}`}
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => onCreate(typed)}
          className="flex h-9.5 shrink-0 cursor-pointer items-center gap-2 border-t border-[#F0EDE8] bg-[#FAFAF9] px-3 text-left text-sm font-medium text-[#FF6B35] transition-colors hover:bg-[#FFF4EE]"
        >
          <MdAdd size={16} />
          Create new {word}
        </button>
      </div>
    </div>
  );
}
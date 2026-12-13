/**
 * recipeComponentPicker.tsx
 *
 * RecipeComponentPicker: the section tabs (materials, labour, overheads), the
 * search box and the results list used to add catalogue items to the recipe being
 * created.
 */

import { MdAdd, MdOutlineSearch } from "react-icons/md";
import {
  COMPONENT_SECTIONS,
  SECTION_KIND,
  SECTION_LABEL,
} from "@/modules/recipeLibrary/utils/recipeComponents";
import type {
  ComponentSection,
  RecipeCatalogueItem,
} from "@/modules/recipeLibrary/contracts/recipeLibrary.response.contracts";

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
  items: RecipeCatalogueItem[];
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
      {/* Section tabs: the active one gets the gold underline */}
      <div className="flex gap-1 border-b border-[#2a2a2a]" role="tablist">
        {COMPONENT_SECTIONS.map((key) => {
          const active = section === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSectionChange(key)}
              className={`-mb-px h-8 cursor-pointer border-b-2 px-3 text-xs font-medium transition-colors ${
                active
                  ? "border-[#f4e0ad] text-[#f4e0ad]"
                  : "border-transparent text-[#a8a496] hover:text-[#f2efe6]"
              }`}
            >
              {SECTION_LABEL[key]}
              <span
                className={`ml-1.5 text-[11px] tabular-nums ${
                  active ? "text-[#f4e0ad]/70" : "text-[#8a8678]"
                }`}
              >
                {addedCounts[key]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex h-8 items-center gap-2 rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-2.5 focus-within:border-[#f4e0ad] focus-within:ring-2 focus-within:ring-[#f4e0ad]/20">
        <MdOutlineSearch size={15} className="text-[#8a8678]" />
        <input
          type="text"
          aria-label="Search the catalogue"
          placeholder={`Search ${SECTION_LABEL[section].toLowerCase()}…`}
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          className="min-w-0 flex-1 bg-transparent text-xs text-[#f2efe6] outline-none placeholder:text-[#8a8678]"
        />
      </div>

      <div className="flex h-[190px] shrink-0 flex-col overflow-hidden border border-[#2a2a2a] bg-[#1f1f1f]">
        <div className="min-h-0 flex-1 overflow-y-auto">
          {results.length > 0 ? (
            results.map((item) => {
              const isAdded = addedIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  className="flex h-8 items-center gap-2.5 border-b border-[#2a2a2a] px-3 hover:bg-[#242424]"
                >
                  <span className="min-w-0 flex-1 truncate text-xs text-[#f2efe6]">
                    {item.name}
                  </span>
                  <span className="text-[11px] text-[#a8a496]">{item.unit}</span>
                  <button
                    type="button"
                    disabled={isAdded}
                    onClick={() => onAdd(item.id)}
                    className={`h-6 w-14 rounded-[2px] border text-[11px] font-medium transition-colors ${
                      isAdded
                        ? "border-transparent text-[#8a8678]"
                        : "cursor-pointer border-[#f4e0ad] text-[#f4e0ad] hover:bg-[#262626]"
                    }`}
                  >
                    {isAdded ? "Added" : "Add"}
                  </button>
                </div>
              );
            })
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2.5 p-4 text-center">
              <p className="text-xs leading-relaxed text-[#a8a496]">
                {typed
                  ? `No ${SECTION_LABEL[section].toLowerCase()} match “${typed}”.`
                  : `There are no ${SECTION_LABEL[section].toLowerCase()} in your catalogue yet.`}
              </p>
              <button
                type="button"
                onClick={() => onCreate(typed)}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[2px] font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 bg-[#f4e0ad] font-semibold text-[#1f1f1f] hover:bg-[#fff1cc] focus-visible:ring-[#f4e0ad]/40 h-8 px-3 text-xs"
              >
                {typed ? `Create “${typed}” as a new ${word}` : `Create new ${word}`}
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => onCreate(typed)}
          className="flex h-8 shrink-0 cursor-pointer items-center gap-1.5 border-t border-[#2a2a2a] bg-[#151515] px-3 text-left text-xs font-medium text-[#f4e0ad] transition-colors hover:bg-[#262626]"
        >
          <MdAdd size={14} />
          Create new {word}
        </button>
      </div>
    </div>
  );
}
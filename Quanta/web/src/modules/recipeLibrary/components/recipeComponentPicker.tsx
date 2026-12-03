import { MdAdd, MdOutlineSearch } from "react-icons/md";
import type { CatalogueItem } from "@/modules/recipeLibrary/contracts/createRecipe.types";
import {
  COMPONENT_SECTIONS,
  SECTION_KIND,
  SECTION_LABEL,
  type ComponentSection,
} from "@/modules/recipeLibrary/contracts/recipeComponents";
import { primaryButton } from "@/modules/recipeLibrary/components/recipeLibrary.styles";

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
      {/* Section tabs: the active one gets the orange underline */}
      <div className="flex gap-1 border-b border-[#e4e4e7]" role="tablist">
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
                  ? "border-[#c2410c] text-[#c2410c]"
                  : "border-transparent text-[#52525b] hover:text-[#18181b]"
              }`}
            >
              {SECTION_LABEL[key]}
              <span
                className={`ml-1.5 text-[11px] tabular-nums ${
                  active ? "text-[#c2410c]/70" : "text-[#a1a1aa]"
                }`}
              >
                {addedCounts[key]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex h-8 items-center gap-2 rounded-lg border border-[#d4d4d8] bg-white px-2.5 focus-within:border-[#c2410c] focus-within:ring-2 focus-within:ring-[#c2410c]/10">
        <MdOutlineSearch size={15} className="text-[#a1a1aa]" />
        <input
          type="text"
          aria-label="Search the catalogue"
          placeholder={`Search ${SECTION_LABEL[section].toLowerCase()}…`}
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          className="min-w-0 flex-1 bg-transparent text-xs text-[#27272a] outline-none placeholder:text-[#a1a1aa]"
        />
      </div>

      <div className="flex h-[190px] shrink-0 flex-col overflow-hidden rounded-lg border border-[#d4d4d8] bg-white">
        <div className="min-h-0 flex-1 overflow-y-auto">
          {results.length > 0 ? (
            results.map((item) => {
              const isAdded = addedIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  className="flex h-8 items-center gap-2.5 border-b border-[#f0f0f1] px-3 hover:bg-[#fafafa]"
                >
                  <span className="min-w-0 flex-1 truncate text-xs text-[#27272a]">
                    {item.name}
                  </span>
                  <span className="text-[11px] text-[#71717a]">{item.unit}</span>
                  <button
                    type="button"
                    disabled={isAdded}
                    onClick={() => onAdd(item.id)}
                    className={`h-6 w-14 rounded-md border text-[11px] font-medium transition-colors ${
                      isAdded
                        ? "border-transparent text-[#a1a1aa]"
                        : "cursor-pointer border-[#fed7aa] bg-[#fff7ed] text-[#c2410c] hover:bg-[#ffedd5]"
                    }`}
                  >
                    {isAdded ? "Added" : "Add"}
                  </button>
                </div>
              );
            })
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2.5 p-4 text-center">
              <p className="text-xs leading-relaxed text-[#71717a]">
                {typed
                  ? `No ${SECTION_LABEL[section].toLowerCase()} match “${typed}”.`
                  : `There are no ${SECTION_LABEL[section].toLowerCase()} in your catalogue yet.`}
              </p>
              <button
                type="button"
                onClick={() => onCreate(typed)}
                className={primaryButton}
              >
                {typed ? `Create “${typed}” as a new ${word}` : `Create new ${word}`}
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => onCreate(typed)}
          className="flex h-8 shrink-0 cursor-pointer items-center gap-1.5 border-t border-[#e4e4e7] bg-[#fafafa] px-3 text-left text-xs font-medium text-[#c2410c] transition-colors hover:bg-[#fff7ed]"
        >
          <MdAdd size={14} />
          Create new {word}
        </button>
      </div>
    </div>
  );
}
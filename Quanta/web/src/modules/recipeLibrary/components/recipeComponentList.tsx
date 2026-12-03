import { MdClose } from "react-icons/md";
import {
  COMPONENT_SECTIONS,
  SECTION_LABEL,
  type ComponentSection,
} from "@/modules/recipeLibrary/contracts/recipeComponents";

export type RecipeComponentRow = {
  section: ComponentSection;
  itemId: string;
  name: string;
  unit: string;
  quantity: string;
};

// What the recipe is made of so far, grouped by section, with the quantity
// 1 unit of the recipe needs. The unit shown is the item's own unit.
export function RecipeComponentList({
  rows,
  recipeUnit,
  onQuantityChange,
  onRemove,
}: {
  rows: RecipeComponentRow[];
  recipeUnit: string;
  onQuantityChange: (
    section: ComponentSection,
    itemId: string,
    quantity: string,
  ) => void;
  onRemove: (section: ComponentSection, itemId: string) => void;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-1.5">
      <div className="flex items-baseline justify-between">
        <span className="text-[11px] font-medium text-[#52525b]">
          In this recipe
        </span>
        <span className="text-[11px] text-[#71717a]">
          Quantity per 1 {recipeUnit || "unit"}
        </span>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto rounded-lg border border-[#d4d4d8] bg-white">
        {rows.length === 0 ? (
          <p className="flex h-full min-h-24 items-center justify-center p-4 text-center text-xs text-[#71717a]">
            Nothing added yet. Search above and press Add.
          </p>
        ) : (
          COMPONENT_SECTIONS.map((section) => {
            const sectionRows = rows.filter((row) => row.section === section);
            if (sectionRows.length === 0) return null;
            return (
              <div key={section}>
                <div className="flex h-[30px] items-center justify-between border-b border-[#e4e4e7] bg-[#f5f5f6] px-3 text-[11px] font-medium text-[#52525b]">
                  <span>{SECTION_LABEL[section]}</span>
                  <span className="font-normal tabular-nums text-[#71717a]">
                    {sectionRows.length}
                  </span>
                </div>
                {sectionRows.map((row) => (
                  <div
                    key={row.itemId}
                    className="group flex h-9 items-center gap-2 border-b border-[#f0f0f1] px-3 hover:bg-[#fafafa]"
                  >
                    <span className="min-w-0 flex-1 truncate text-xs text-[#27272a]">
                      {row.name}
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      aria-label={`Quantity of ${row.name}`}
                      value={row.quantity}
                      onChange={(e) =>
                        onQuantityChange(section, row.itemId, e.target.value)
                      }
                      className="h-7 w-20 rounded-lg border border-[#d4d4d8] bg-white px-2 text-right text-xs tabular-nums text-[#27272a] outline-none focus:border-[#c2410c] focus:ring-2 focus:ring-[#c2410c]/10"
                    />
                    <span className="w-10 text-[11px] text-[#71717a]">
                      {row.unit}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemove(section, row.itemId)}
                      aria-label={`Remove ${row.name}`}
                      className="flex size-6 cursor-pointer items-center justify-center rounded-md text-[#a1a1aa] opacity-0 transition hover:bg-[#fef2f2] hover:text-[#b91c1c] focus-visible:opacity-100 group-hover:opacity-100"
                    >
                      <MdClose size={13} />
                    </button>
                  </div>
                ))}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
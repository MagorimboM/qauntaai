/**
 * recipeComponentList.tsx
 *
 * RecipeComponentList: what the recipe being created is made of so far,
 * grouped into materials, labour and overheads, with the quantity 1 unit of the
 * recipe needs and a remove button for each.
 */

import { MdClose } from "react-icons/md";
import {
  COMPONENT_SECTIONS,
  SECTION_LABEL,
} from "@/modules/recipeLibrary/utils/recipeComponents";
import type {
  ComponentSection,
  RecipeComponentRow,
} from "@/modules/recipeLibrary/contracts/recipeLibrary.response.contracts";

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
        <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#a8a496]">
          In this recipe
        </span>
        <span className="text-[11px] text-[#a8a496]">
          Quantity per 1 {recipeUnit || "unit"}
        </span>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto border border-[#2a2a2a] bg-[#1f1f1f]">
        {rows.length === 0 ? (
          <p className="flex h-full min-h-24 items-center justify-center p-4 text-center text-xs text-[#a8a496]">
            Nothing added yet. Search above and press Add.
          </p>
        ) : (
          COMPONENT_SECTIONS.map((section) => {
            const sectionRows = rows.filter((row) => row.section === section);
            if (sectionRows.length === 0) return null;
            return (
              <div key={section}>
                <div className="flex h-[30px] items-center justify-between border-b border-[#2a2a2a] bg-[#151515] px-3 text-[11px] font-medium uppercase tracking-[0.08em] text-[#a8a496]">
                  <span>{SECTION_LABEL[section]}</span>
                  <span className="font-normal tabular-nums">
                    {sectionRows.length}
                  </span>
                </div>
                {sectionRows.map((row) => (
                  <div
                    key={row.itemId}
                    className="group flex h-9 items-center gap-2 border-b border-[#2a2a2a] px-3 hover:bg-[#242424]"
                  >
                    <span className="min-w-0 flex-1 truncate text-xs text-[#f2efe6]">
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
                      className="h-7 w-20 rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-2 text-right text-xs tabular-nums text-[#f2efe6] outline-none [color-scheme:dark] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/20"
                    />
                    <span className="w-10 text-[11px] text-[#a8a496]">
                      {row.unit}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemove(section, row.itemId)}
                      aria-label={`Remove ${row.name}`}
                      className="flex size-6 cursor-pointer items-center justify-center rounded-[2px] text-[#8a8678] opacity-0 transition hover:bg-[#ff8a7a]/10 hover:text-[#ff8a7a] focus-visible:opacity-100 group-hover:opacity-100"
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
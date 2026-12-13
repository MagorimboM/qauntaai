/**
 * buildingClassSelector.tsx
 *
 * BuildingClassSelector: one tile per building class, to choose which class the
 * recipe library is showing.
 */

import { MdCheck } from "react-icons/md";
import { BUILDING_CLASSES } from "@/modules/recipeLibrary/utils/recipeClassification";
import type { BuildingClassItem } from "@/modules/recipeLibrary/contracts/recipeLibrary.response.contracts";

// The tile icon. The backend has no icons, so the glyph comes from the local
// list by matching name (ignoring case); a class with no match shows its
// first letter.
function glyphFor(name: string) {
  const match = BUILDING_CLASSES.find(
    (item) => item.name.trim().toLowerCase() === name.trim().toLowerCase(),
  );
  return match?.glyph ?? name.trim().charAt(0).toUpperCase();
}

// Step 1: one tile per building class, from the backend. The chosen one gets
// the orange tint and border with a tick. It is a plain row: the page puts it
// inside the "Scope" panel.
//
// `counts` maps a building class id to how many live recipes it has. Leave it
// out and the tiles show just the name.
export function BuildingClassSelector({
  options,
  selectedId,
  counts,
  onSelect,
}: {
  options: BuildingClassItem[];
  selectedId: string;
  counts?: Partial<Record<string, number>>;
  onSelect: (buildingClassId: string) => void;
}) {
  if (options.length === 0) return null;

  return (
    <div
      className="flex items-center gap-3 px-3 py-2.5"
      role="group"
      aria-label="Building class"
    >
      <span className="w-20 shrink-0 text-[11px] font-medium text-[#52525b]">
        Building class
      </span>

      <div className="grid min-w-0 flex-1 grid-cols-2 gap-2 md:grid-cols-4">
        {options.map((item) => {
          const active = item.buildingClassId === selectedId;
          const count = counts?.[item.buildingClassId];
          return (
            <button
              key={item.buildingClassId}
              type="button"
              onClick={() => onSelect(item.buildingClassId)}
              aria-pressed={active}
              title={item.buildingClassDescription || undefined}
              className={`flex h-10 cursor-pointer items-center gap-2.5 rounded-lg border px-2.5 text-left transition-colors ${
                active
                  ? "border-[#c2410c] bg-[#fff7ed]"
                  : "border-[#d4d4d8] bg-white hover:bg-[#f4f4f5]"
              }`}
            >
              <span
                className={`flex size-6 shrink-0 items-center justify-center rounded-md text-[13px] font-semibold ${
                  active
                    ? "bg-white text-[#c2410c]"
                    : "bg-[#f5f5f6] text-[#71717a]"
                }`}
              >
                {glyphFor(item.buildingClassName)}
              </span>
              <span className="min-w-0 flex-1">
                <span
                  className={`block truncate text-xs font-medium ${
                    active ? "text-[#c2410c]" : "text-[#27272a]"
                  }`}
                >
                  {item.buildingClassName}
                </span>
                {count !== undefined ? (
                  <span className="block text-[11px] tabular-nums text-[#71717a]">
                    {count} recipe{count === 1 ? "" : "s"}
                  </span>
                ) : null}
              </span>
              {active ? (
                <MdCheck size={14} className="shrink-0 text-[#c2410c]" />
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
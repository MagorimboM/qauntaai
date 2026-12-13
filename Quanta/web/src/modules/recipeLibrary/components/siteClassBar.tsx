/**
 * siteClassBar.tsx
 *
 * SiteClassBar: the strip of site (soil) class pills, with "All sites" first,
 * to choose which class the recipe library is showing.
 */

import type { SiteClassItem } from "@/modules/recipeLibrary/contracts/recipeLibrary.response.contracts";

// AS 2870 order, least reactive to most, then problem sites. Classes with other
// names go after these, alphabetically.
const SITE_CLASS_ORDER = ["a", "s", "m", "h1", "h2", "e", "p"];

// "Class H1" and "H1" both sort as "h1"
function orderOf(name: string): number {
  const code = name.trim().toLowerCase().replace(/^class\s+/, "");
  const index = SITE_CLASS_ORDER.indexOf(code);
  return index === -1 ? SITE_CLASS_ORDER.length : index;
}

// Step 2: the strip of site / soil classes, from the backend. "All sites"
// comes first. The chosen pill takes the orange tint; the others show their
// soil type in grey after the name. A plain row: the page puts it inside the
// "Scope" panel.
export function SiteClassBar({
  options,
  allId,
  selectedId,
  onSelect,
}: {
  options: SiteClassItem[];
  // the id the backend reads as "every site class"
  allId: string;
  selectedId: string;
  onSelect: (siteClassId: string) => void;
}) {
  const pills = [
    { id: allId, name: "All sites", detail: "" },
    ...[...options]
      .sort(
        (a, b) =>
          orderOf(a.siteClassName) - orderOf(b.siteClassName) ||
          a.siteClassName.localeCompare(b.siteClassName),
      )
      .map((item) => ({
        id: item.siteClassId,
        name: item.siteClassName,
        detail: item.siteClassDescription,
      })),
  ];

  return (
    <div
      className="flex items-center gap-3 px-3 py-2.5"
      role="group"
      aria-label="Site class"
    >
      <span className="w-20 shrink-0 text-[11px] font-medium text-[#52525b]">
        Site class
      </span>
      <div className="flex min-w-0 flex-1 flex-wrap gap-1.5">
        {pills.map((item) => {
          const active = item.id === selectedId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              aria-pressed={active}
              title={item.detail || undefined}
              className={`h-7 cursor-pointer rounded-lg border px-2.5 text-xs font-medium transition-colors ${
                active
                  ? "border-[#c2410c] bg-[#fff7ed] text-[#c2410c]"
                  : "border-[#d4d4d8] bg-white text-[#27272a] hover:bg-[#f4f4f5]"
              }`}
            >
              {item.name}
              {item.detail ? (
                <span className={active ? "text-[#c2410c]/70" : "text-[#a1a1aa]"}>
                  {" "}
                  · {item.detail}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
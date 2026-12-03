import { useState } from "react";
import { Plus } from "lucide-react";
import { NewSiteClassForm } from "@/modules/recipeBuilder/components/newSiteClassForm";
import {
  chipClass,
  chipTrayClass,
  labelClass,
} from "@/modules/recipeBuilder/components/recipeBuilder.styles";
import type {
  BuildingClassOption,
  SiteClassOption,
} from "@/modules/recipeBuilder/contracts/recipeBuilder.response.contracts";

// Adds the id if it is missing, removes it if it is there
function toggle(ids: string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((each) => each !== id) : [...ids, id];
}

/**
 * The building classes and site classes a new recipe suits. Several of each
 * can be chosen: click a chip to choose it, click again to clear it.
 *
 * At least one building class is needed. The library is always narrowed to a
 * building class, so a recipe with none would never show there. Site classes
 * are optional: with none, the recipe only shows under "All sites".
 *
 * The builder loads the options and keeps the chosen ids. "Add site class"
 * opens a small form, and the new class is passed up through
 * `onSiteClassCreated` so the builder can add it to its list and choose it.
 */
export function RecipeClassPicker({
  companyId,
  buildingClasses,
  siteClasses,
  buildingClassIds,
  siteClassIds,
  onChangeBuildingClassIds,
  onChangeSiteClassIds,
  onSiteClassCreated,
}: {
  companyId: string;
  buildingClasses: BuildingClassOption[];
  siteClasses: SiteClassOption[];
  buildingClassIds: string[];
  siteClassIds: string[];
  onChangeBuildingClassIds: (ids: string[]) => void;
  onChangeSiteClassIds: (ids: string[]) => void;
  onSiteClassCreated: (siteClass: SiteClassOption) => void;
}) {
  const [showNewSiteClass, setShowNewSiteClass] = useState(false);

  function handleSiteClassCreated(created: SiteClassOption) {
    onSiteClassCreated(created);
    setShowNewSiteClass(false);
  }

  return (
    <div className="space-y-3.5">
      {/* Building classes: at least one */}
      <div>
        <p className={labelClass}>
          Building classes<span className="ml-0.5 text-[#b91c1c]">*</span>
        </p>
        <div title="building-class-options" className={chipTrayClass}>
          {buildingClasses.length > 0 ? (
            buildingClasses.map((item) => (
              <button
                key={item.id}
                type="button"
                title={item.description || undefined}
                aria-pressed={buildingClassIds.includes(item.id)}
                onClick={() =>
                  onChangeBuildingClassIds(toggle(buildingClassIds, item.id))
                }
                className={chipClass(buildingClassIds.includes(item.id))}
              >
                {item.name}
              </button>
            ))
          ) : (
            <span className="text-[11px] text-[#71717a]">
              No building classes available.
            </span>
          )}
        </div>
      </div>

      {/* Site classes: optional, and new ones can be added */}
      <div>
        <p className={labelClass}>Site classes</p>
        <div title="site-class-options" className={chipTrayClass}>
          {siteClasses.map((item) => {
            const active = siteClassIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                title={item.description || undefined}
                aria-pressed={active}
                onClick={() => onChangeSiteClassIds(toggle(siteClassIds, item.id))}
                className={chipClass(active)}
              >
                {item.name}
                {item.description ? (
                  <span
                    className={
                      active ? "font-normal text-[#c2410c]/70" : "text-[#71717a]"
                    }
                  >
                    {" "}
                    · {item.description}
                  </span>
                ) : null}
              </button>
            );
          })}

          {!showNewSiteClass ? (
            <button
              type="button"
              title="add-site-class"
              onClick={() => setShowNewSiteClass(true)}
              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border border-dashed border-[#d4d4d8] px-2.5 text-xs text-[#52525b] transition-colors hover:border-[#c2410c] hover:text-[#c2410c]"
            >
              <Plus size={12} /> Add site class
            </button>
          ) : null}
        </div>

        {showNewSiteClass ? (
          <div className="mt-2.5">
            <NewSiteClassForm
              companyId={companyId}
              onCreated={handleSiteClassCreated}
              onCancel={() => setShowNewSiteClass(false)}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
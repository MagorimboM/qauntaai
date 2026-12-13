/**
 * recipeBuilderFormPage.tsx
 *
 * RecipeBuilderFormPage: the pop-up form for building a recipe. The user
 * names it, picks its recipe type and the unit its quantities are per,
 * chooses the building and site classes it suits, optionally tags a site
 * condition, then searches the company's materials and sets each one's
 * quantity before saving.
 */

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import {
  getRecipeCategories,
  getSiteConditions,
  getBuildingClasses,
  getSiteClasses,
  searchMaterials,
  createNewRecipe,
} from "@/modules/recipeBuilder/api/api";
import type {
  BuildingClassOption,
  Category,
  MaterialSearchResult,
  RecipeForm,
  SelectedIngredient,
  SiteClassOption,
  SiteCondition,
} from "@/modules/recipeBuilder/contracts/recipeBuilder.response.contracts";
import { MaterialSearchResultsModal } from "@/modules/recipeBuilder/components/MaterialSearchResultsModal";
import { RecipeClassPicker } from "@/modules/recipeBuilder/components/recipeSitePicker";
import { RecipeSuccessModal } from "@/modules/recipeBuilder/components/RecipeSuccessModal";
import { LoadingModal } from "@/common/components/loadingModal";
import { getActiveScope } from "@/common/storage/activeScope";
import { apiErrorMessage } from "@/common/utils/apiErrorMessage";

// TODO :: [feature] A recipe is also labour (hours) and overheads (equipment hire).
// The builder only adds materials today, so recipes made here have no labour or
// overhead lines, and takeoff totals for them show materials only.
// TODO :: [backend] The route needs a company, so recipes can't be created from a
// personal workspace yet, although recipes are meant to belong to the person.

const SEARCH_DELAY_MS = 400;

/**
 * Builds a recipe: a named list of what goes into ONE unit of work, for
 * example "110mm Brick Wall, per m²: 60 bricks, 0.02 m³ mortar".
 *
 * The user names it, picks a recipe type (its category) and what the
 * quantities are per, chooses the building classes (at least one) and site
 * classes it suits, optionally tags the ground condition it is for, then
 * searches the company's materials and sets each one's quantity. In a takeoff,
 * one measurement multiplies every line of the recipe.
 *
 * The recipe is saved for the active company. `onCreated` lets the page that
 * opened this refresh its list once the recipe exists.
 */
export function RecipeBuilderFormPage({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated?: () => void;
}) {
  const { companyId } = getActiveScope();

  const [form, setForm] = useState<RecipeForm>({
    name: "",
    description: "",
    unit: "",
    categoryId: "",
  });
  const [categories, setCategories] = useState<Category[]>([]);
  const [siteConditions, setSiteConditions] = useState<SiteCondition[]>([]);
  const [siteConditionId, setSiteConditionId] = useState<string>("");

  // Where the recipe applies: the building classes and site classes it suits
  const [buildingClasses, setBuildingClasses] = useState<BuildingClassOption[]>(
    [],
  );
  const [siteClasses, setSiteClasses] = useState<SiteClassOption[]>([]);
  const [buildingClassIds, setBuildingClassIds] = useState<string[]>([]);
  const [siteClassIds, setSiteClassIds] = useState<string[]>([]);

  const [searchTerm, setSearchTerm] = useState<string>("");
  // narrows the material search to one category (empty = all categories)
  const [searchCategoryId, setSearchCategoryId] = useState<string>("");
  const [searchResults, setSearchResults] = useState<MaterialSearchResult[]>([]);
  const [showSearchResults, setShowSearchResults] = useState<boolean>(false);
  const [ingredients, setIngredients] = useState<SelectedIngredient[]>([]);

  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [showSuccess, setShowSuccess] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // The choices the form offers
  useEffect(() => {
    if (!companyId) return;
    const activeCompanyId = companyId;

    async function loadOptions() {
      try {
        const [
          loadedCategories,
          loadedSiteConditions,
          loadedBuildingClasses,
          loadedSiteClasses,
        ] = await Promise.all([
          getRecipeCategories({ companyId: activeCompanyId }),
          getSiteConditions({ companyId: activeCompanyId }),
          getBuildingClasses({ companyId: activeCompanyId }),
          getSiteClasses({ companyId: activeCompanyId }),
        ]);
        setCategories(loadedCategories);
        setSiteConditions(loadedSiteConditions);
        setBuildingClasses(loadedBuildingClasses);
        setSiteClasses(loadedSiteClasses);
      } catch {
        // apiClient already reports the failure; the choices stay empty
      }
    }

    loadOptions();
  }, [companyId]);

  // Searches the company's materials shortly after the user stops typing or
  // picks a category, and shows what was found. `cancelled` drops the answer to
  // an older search if a newer one has started, so results never show out of order.
  // The site condition is read when a search runs; changing it alone doesn't
  // start one, so it never pops the results open by itself.
  useEffect(() => {
    if (!companyId) return;
    if (!searchTerm.trim() && !searchCategoryId) return;
    const activeCompanyId = companyId;
    let cancelled = false;

    const timeout = setTimeout(async () => {
      try {
        const results = await searchMaterials({
          companyId: activeCompanyId,
          term: searchTerm.trim() || undefined,
          categoryId: searchCategoryId || undefined,
          siteConditionId: siteConditionId || undefined,
        });
        if (cancelled) return;
        setSearchResults(results);
        setShowSearchResults(true);
      } catch {
        // apiClient already reports the failure
      }
    }, SEARCH_DELAY_MS);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [companyId, searchTerm, searchCategoryId]);

  function updateField(field: keyof RecipeForm, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function addIngredient(material: MaterialSearchResult) {
    if (ingredients.some((item) => item.materialId === material.id)) return;

    setIngredients((prev) => [
      ...prev,
      {
        materialId: material.id,
        name: material.name,
        unit: material.unit,
        quantity: "",
      },
    ]);
  }

  function updateIngredientQuantity(materialId: string, quantity: string) {
    setIngredients((prev) =>
      prev.map((item) =>
        item.materialId === materialId ? { ...item, quantity } : item,
      ),
    );
  }

  function removeIngredient(materialId: string) {
    setIngredients((prev) =>
      prev.filter((item) => item.materialId !== materialId),
    );
  }

  // A site class was added from the picker: list it and choose it
  function handleSiteClassCreated(created: SiteClassOption) {
    setSiteClasses((prev) => [...prev, created]);
    setSiteClassIds((prev) => [...prev, created.id]);
  }

  // Returns what is missing, or null when the recipe is ready to save
  function validate(): string | null {
    if (!form.name.trim()) return "Give the recipe a name.";
    if (!form.categoryId) return "Choose a recipe type.";
    if (!form.unit.trim()) return "Say what the quantities are per, for example m².";
    if (buildingClassIds.length === 0) {
      return "Choose at least one building class the recipe suits.";
    }
    if (ingredients.length === 0) return "Add at least one ingredient.";
    if (ingredients.some((item) => !(Number(item.quantity) > 0))) {
      return "Every ingredient needs a quantity above zero.";
    }
    return null;
  }

  async function handleSubmit() {
    if (!companyId) return;

    const problem = validate();
    if (problem) {
      setErrorMessage(problem);
      return;
    }

    setErrorMessage(null);
    setIsSaving(true);

    try {
      await createNewRecipe({
        companyId,
        categoryId: form.categoryId,
        siteConditionId: siteConditionId || null,
        name: form.name.trim(),
        description: form.description.trim(),
        unit: form.unit.trim(),
        ingredients: ingredients.map((item) => ({
          materialId: item.materialId,
          quantity: Number(item.quantity),
        })),
        buildingClassIds,
        siteClassIds,
      });
      setShowSuccess(true);
    } catch (error) {
      setErrorMessage(
        apiErrorMessage(error, "Couldn't create the recipe. Please try again."),
      );
    } finally {
      setIsSaving(false);
    }
  }

  // Recipes belong to a company, so without one there is nothing to build into
  if (!companyId) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#18181b]/30 p-6 backdrop-blur-sm font-['Inter',ui-sans-serif,system-ui,sans-serif] text-xs tracking-[-0.01em]">
        <div
          className="flex flex-col items-center gap-4 rounded-xl border border-[#e4e4e7] bg-white p-6 text-[#18181b] shadow-[0_24px_60px_rgba(24,24,27,0.18)]"
        >
          <p className="text-xs text-[#71717a]">
            Select a company workspace to create a recipe.
          </p>
          <button onClick={onClose} className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-[#d4d4d8] bg-white px-3 text-xs font-medium text-[#27272a] transition-colors hover:bg-[#f4f4f5] disabled:cursor-not-allowed disabled:opacity-50">
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#18181b]/30 p-6 backdrop-blur-sm font-['Inter',ui-sans-serif,system-ui,sans-serif] text-xs tracking-[-0.01em]">
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[#e4e4e7] bg-white text-[#18181b] shadow-[0_24px_60px_rgba(24,24,27,0.18)]"
      >
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-[#e4e4e7] px-5">
          <h1 className="text-sm font-semibold tracking-[-0.01em]">
            Create recipe
          </h1>
          <button
            onClick={onClose}
            aria-label="Close"
            className="grid size-7 cursor-pointer place-items-center rounded-lg text-[#71717a] transition-colors hover:bg-[#f4f4f5] hover:text-[#18181b]"
          >
            <X size={16} />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto bg-[#f5f5f6] p-4 [scrollbar-color:#d4d4d8_transparent] [scrollbar-width:thin]">
          {/* Recipe details */}
          <section className="rounded-xl border border-[#d4d4d8] bg-white">
            <h2 className="flex h-8 items-center rounded-t-xl border-b border-[#d4d4d8] bg-[#f5f5f6] px-3 text-[11px] font-medium text-[#52525b]">
              Recipe details
            </h2>
            <div className="space-y-3.5 p-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label htmlFor="recipe-name" className="mb-1 block text-[11px] font-medium text-[#52525b]">
                  Recipe name<span className="ml-0.5 text-[#b91c1c]">*</span>
                </label>
                <input
                  id="recipe-name"
                  title="recipe-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  placeholder="e.g. 110mm Brick Wall"
                  className="h-8 w-full rounded-lg border border-[#d4d4d8] bg-white px-2.5 text-xs text-[#18181b] outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-[#a1a1aa] hover:border-[#a1a1aa] focus:border-[#c2410c] focus:ring-2 focus:ring-[#c2410c]/10"
                />
              </div>

              <div className="col-span-2">
                <label htmlFor="recipe-types" className="mb-1 block text-[11px] font-medium text-[#52525b]">
                  Recipe type<span className="ml-0.5 text-[#b91c1c]">*</span>
                </label>
                <select
                  id="recipe-types"
                  title="recipe-types"
                  value={form.categoryId}
                  onChange={(e) => updateField("categoryId", e.target.value)}
                  className="h-8 w-full rounded-lg border border-[#d4d4d8] bg-white px-2.5 text-xs text-[#18181b] outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-[#a1a1aa] hover:border-[#a1a1aa] focus:border-[#c2410c] focus:ring-2 focus:ring-[#c2410c]/10"
                >
                  <option value="">Select a type</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-span-2">
                <label htmlFor="recipe-description" className="mb-1 block text-[11px] font-medium text-[#52525b]">
                  Description
                </label>
                <input
                  id="recipe-description"
                  title="recipe-description"
                  type="text"
                  value={form.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  placeholder="What this recipe covers…"
                  className="h-8 w-full rounded-lg border border-[#d4d4d8] bg-white px-2.5 text-xs text-[#18181b] outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-[#a1a1aa] hover:border-[#a1a1aa] focus:border-[#c2410c] focus:ring-2 focus:ring-[#c2410c]/10"
                />
              </div>
            </div>

            {/* Every ingredient quantity below is "per 1 of this unit" */}
            <div>
              <label htmlFor="recipe-unit-measure" className="mb-1 block text-[11px] font-medium text-[#52525b]">
                Quantities are per
                <span className="ml-0.5 text-[#b91c1c]">*</span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="recipe-unit-measure"
                  title="recipe-unit-measure"
                  type="text"
                  value={form.unit}
                  onChange={(e) => updateField("unit", e.target.value)}
                  placeholder="m²"
                  className="h-8 w-full rounded-lg border border-[#d4d4d8] bg-white px-2.5 text-xs text-[#18181b] outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-[#a1a1aa] hover:border-[#a1a1aa] focus:border-[#c2410c] focus:ring-2 focus:ring-[#c2410c]/10 w-24 text-center"
                />
                <span className="text-[11px] text-[#71717a]">of output</span>
              </div>
            </div>
          </div>
          </section>

          {/* Where it applies: building classes and site classes */}
          <section className="rounded-xl border border-[#d4d4d8] bg-white">
            <h2 className="flex h-8 items-center rounded-t-xl border-b border-[#d4d4d8] bg-[#f5f5f6] px-3 text-[11px] font-medium text-[#52525b]">
              Where it applies
            </h2>
            <div className="space-y-3.5 p-3.5">
            <p className="text-[11px] leading-[16px] text-[#71717a]">
              Choose every type of building this recipe is used on, and the soil
              classes it suits. Leave site classes empty if it suits any site.
              In the library, the recipe only shows under the classes chosen
              here.
            </p>

            <RecipeClassPicker
              companyId={companyId}
              buildingClasses={buildingClasses}
              siteClasses={siteClasses}
              buildingClassIds={buildingClassIds}
              siteClassIds={siteClassIds}
              onChangeBuildingClassIds={setBuildingClassIds}
              onChangeSiteClassIds={setSiteClassIds}
              onSiteClassCreated={handleSiteClassCreated}
            />
          </div>
          </section>

          {/* Site conditions */}
          <section className="rounded-xl border border-[#d4d4d8] bg-white">
            <h2 className="flex h-8 items-center rounded-t-xl border-b border-[#d4d4d8] bg-[#f5f5f6] px-3 text-[11px] font-medium text-[#52525b]">
              Site conditions
            </h2>
            <div className="space-y-3.5 p-3.5">
            <p className="text-[11px] leading-[16px] text-[#71717a]">
              Tag which ground this recipe is built for. Leave it untagged for a
              general recipe. With a condition chosen, materials made for that
              ground can be added as well as general ones.
            </p>

            <div title="site-conditions-options" className="flex flex-wrap gap-1.5 rounded-lg border border-dashed border-[#d4d4d8] bg-[#fafafa] p-2.5">
              {siteConditions.length > 0 ? (
                siteConditions.map((condition) => (
                  <button
                    key={condition.id}
                    type="button"
                    aria-pressed={siteConditionId === condition.id}
                    onClick={() =>
                      setSiteConditionId((prev) =>
                        prev === condition.id ? "" : condition.id,
                      )
                    }
                    className={
                      siteConditionId === condition.id
                        ? "h-7 cursor-pointer rounded-lg border border-[#c2410c] bg-[#fff7ed] px-2.5 text-xs font-medium text-[#c2410c] transition-colors"
                        : "h-7 cursor-pointer rounded-lg border border-[#d4d4d8] bg-white px-2.5 text-xs text-[#27272a] transition-colors hover:bg-[#f4f4f5]"
                    }
                  >
                    {condition.name}
                  </button>
                ))
              ) : (
                <span className="text-[11px] text-[#71717a]">
                  No site conditions available.
                </span>
              )}
            </div>
          </div>
          </section>

          {/* Ingredients */}
          <div title="add-materials">
            <section className="rounded-xl border border-[#d4d4d8] bg-white">
            <h2 className="flex h-8 items-center rounded-t-xl border-b border-[#d4d4d8] bg-[#f5f5f6] px-3 text-[11px] font-medium text-[#52525b]">
              Ingredients
            </h2>
            <div className="space-y-3.5 p-3.5">
              {/* Narrow the search to one category; click again to clear */}
              <div title="material-category" className="flex flex-wrap gap-1.5">
                {categories.map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    aria-pressed={searchCategoryId === category.id}
                    onClick={() =>
                      setSearchCategoryId((prev) =>
                        prev === category.id ? "" : category.id,
                      )
                    }
                    className={
                      searchCategoryId === category.id
                        ? "h-7 cursor-pointer rounded-lg border border-[#c2410c] bg-[#fff7ed] px-2.5 text-xs font-medium text-[#c2410c] transition-colors"
                        : "h-7 cursor-pointer rounded-lg border border-[#d4d4d8] bg-white px-2.5 text-xs text-[#27272a] transition-colors hover:bg-[#f4f4f5]"
                    }
                  >
                    {category.name}
                  </button>
                ))}
              </div>

              <input
                title="search-material"
                aria-label="Search materials"
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search materials by name…"
                className="h-8 w-full rounded-lg border border-[#d4d4d8] bg-white px-2.5 text-xs text-[#18181b] outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-[#a1a1aa] hover:border-[#a1a1aa] focus:border-[#c2410c] focus:ring-2 focus:ring-[#c2410c]/10"
              />

              <div
                title="show-material-output"
                className="flex flex-col gap-1.5 rounded-lg border border-dashed border-[#d4d4d8] bg-[#fafafa] p-2.5"
              >
                {ingredients.length > 0 ? (
                  ingredients.map((item) => (
                    <div
                      key={item.materialId}
                      className="flex items-center justify-between gap-3 rounded-lg border border-[#e4e4e7] bg-white px-2.5 py-1.5"
                    >
                      <span className="truncate text-xs font-medium text-[#18181b]">
                        {item.name}
                      </span>
                      <div className="flex shrink-0 items-center gap-2">
                        <input
                          title="material-quantity"
                          aria-label={`Quantity of ${item.name}`}
                          type="number"
                          min="0"
                          step="any"
                          placeholder="0"
                          value={item.quantity}
                          onChange={(e) =>
                            updateIngredientQuantity(
                              item.materialId,
                              e.target.value,
                            )
                          }
                          className="h-7 w-20 rounded-lg border border-[#d4d4d8] bg-white px-2 text-right text-xs tabular-nums text-[#18181b] outline-none transition-[border-color,box-shadow] focus:border-[#c2410c] focus:ring-2 focus:ring-[#c2410c]/10"
                        />
                        <span className="w-10 text-[11px] text-[#71717a]">
                          {item.unit}
                        </span>
                        <button
                          onClick={() => removeIngredient(item.materialId)}
                          aria-label={`Remove ${item.name}`}
                          className="grid size-6 cursor-pointer place-items-center rounded-lg text-[#71717a] transition-colors hover:bg-[#fef2f2] hover:text-[#b91c1c]"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="py-2 text-center text-[11px] text-[#71717a]">
                    Search for a material above and click it to add it here.
                  </p>
                )}
              </div>
            </div>
          </section>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#e4e4e7] bg-white px-5 py-3">
          <p
            className="min-w-0 truncate text-[11px] text-[#b91c1c]"
            role={errorMessage ? "alert" : undefined}
          >
            {errorMessage}
          </p>
          <div className="flex shrink-0 gap-2">
            <button onClick={onClose} className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-[#d4d4d8] bg-white px-3 text-xs font-medium text-[#27272a] transition-colors hover:bg-[#f4f4f5] disabled:cursor-not-allowed disabled:opacity-50">
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSaving}
              className="inline-flex h-8 cursor-pointer items-center rounded-lg bg-[#c2410c] px-3 text-xs font-medium text-white transition-colors hover:bg-[#9a3412] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]/30 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Add new recipe
            </button>
          </div>
        </div>
      </div>

      <MaterialSearchResultsModal
        show={showSearchResults}
        results={searchResults}
        addedIds={ingredients.map((item) => item.materialId)}
        onClose={() => setShowSearchResults(false)}
        onAdd={addIngredient}
      />

      <LoadingModal show={isSaving} message="Creating your recipe..." />

      <RecipeSuccessModal
        show={showSuccess}
        onClose={() => {
          setShowSuccess(false);
          onCreated?.();
          onClose();
        }}
      />
    </div>
  );
}
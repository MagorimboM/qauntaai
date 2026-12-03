import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { MdAdd, MdClose } from "react-icons/md";
import type {
  CatalogueCategory,
  CatalogueItem,
  CatalogueKind,
  CreateRecipeApi,
  RecipeCatalogue,
  RecipeClassOption,
} from "@/modules/recipeLibrary/contracts/createRecipe.types";
import {
  COMPONENT_SECTIONS,
  SECTION_KIND,
  SECTION_LABEL,
  type AddedComponents,
  type ComponentSection,
  type CreateKind,
} from "@/modules/recipeLibrary/contracts/recipeComponents";
import { RecipeComponentPicker } from "@/modules/recipeLibrary/components/recipeComponentPicker";
import {
  RecipeComponentList,
  type RecipeComponentRow,
} from "@/modules/recipeLibrary/components/recipeComponentList";
import { CreateCatalogueItemDialog } from "@/modules/recipeLibrary/components/createCatalogueItem.modal";
import { RecipeClassFields } from "@/modules/recipeLibrary/components/recipeClassFields";
import {
  fontClass,
  iconButton,
  inputClass,
  labelClass,
  primaryButton,
  secondaryButton,
  textareaClass,
} from "@/modules/recipeLibrary/components/recipeLibrary.styles";
import { LoadingModal } from "@/common/components/loadingModal";
import { apiErrorMessage } from "@/common/utils/apiErrorMessage";

// A white panel with a grey title strip, one per group of fields
function Section({
  title,
  className = "",
  children,
}: {
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={`flex min-w-0 flex-col rounded-xl border border-[#d4d4d8] bg-white ${className}`}
    >
      <div className="flex h-8 shrink-0 items-center rounded-t-xl border-b border-[#d4d4d8] bg-[#f5f5f6] px-3 text-[11px] font-medium text-[#52525b]">
        {title}
      </div>
      {children}
    </section>
  );
}

type RecipeFormState = {
  name: string;
  categoryId: string;
  unit: string;
  description: string;
};

// What the "create" dialog is open for. null while it is closed.
type CreateDialogState = { kind: CreateKind; name: string } | null;

// Which catalogue section a newly created item belongs to
const SECTION_OF_KIND: Record<CatalogueKind, ComponentSection> = {
  material: "materials",
  labour: "labour",
  overhead: "overheads",
};

/**
 * Builds a new recipe (shared by the takeoff's Add line item and the recipe
 * library, which each pass their own `api`): describe it, then search the catalogue and add the
 * materials, labour and overheads that 1 unit of the work needs. Anything
 * missing from the catalogue is created from the small second form without
 * leaving this one.
 *
 * `onCreated` receives the saved recipe exactly as the screen's own `api` returns
 * it, so the screen can show it straight away.
 *
 * When the `api` can load classes, the form also asks where the recipe applies:
 * at least one building class, and any site classes. `initialBuildingClassIds`
 * and `initialSiteClassIds` start those choices (the library passes the classes
 * it is showing). Any that are no longer offered are dropped.
 */
export function CreateRecipeModal<TCreated>({
  api,
  onCreated,
  onClose,
  initialBuildingClassIds = [],
  initialSiteClassIds = [],
}: {
  api: CreateRecipeApi<TCreated>;
  onCreated: (recipe: TCreated) => void;
  onClose: () => void;
  initialBuildingClassIds?: string[];
  initialSiteClassIds?: string[];
}) {
  // The "Where it applies" section only shows when the screen supplies classes
  const offersClasses = api.loadClasses !== undefined;
  const [catalogue, setCatalogue] = useState<RecipeCatalogue>({
    categories: [],
    materials: [],
    labour: [],
    overheads: [],
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [form, setForm] = useState<RecipeFormState>({
    name: "",
    categoryId: "",
    unit: "",
    description: "",
  });
  const [added, setAdded] = useState<AddedComponents>({
    materials: [],
    labour: [],
    overheads: [],
  });

  const [buildingClasses, setBuildingClasses] = useState<RecipeClassOption[]>([]);
  const [siteClasses, setSiteClasses] = useState<RecipeClassOption[]>([]);
  const [buildingClassIds, setBuildingClassIds] = useState<string[]>([]);
  const [siteClassIds, setSiteClassIds] = useState<string[]>([]);
  const [isLoadingClasses, setIsLoadingClasses] = useState<boolean>(offersClasses);

  const [section, setSection] = useState<ComponentSection>("materials");
  const [query, setQuery] = useState<string>("");
  const [createDialog, setCreateDialog] = useState<CreateDialogState>(null);

  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    async function loadCatalogue() {
      try {
        setCatalogue(await api.loadCatalogue());
      } catch {
        // apiClient already reports the failure; the lists stay empty
      } finally {
        setIsLoading(false);
      }
    }

    loadCatalogue();
  }, [api]);

  // The classes, with the screen's starting choices kept only if still offered.
  // The starting ids are read once, when the form opens.
  useEffect(() => {
    if (!api.loadClasses) return;
    const loadClasses = api.loadClasses;
    let cancelled = false;

    async function load() {
      try {
        const classes = await loadClasses();
        if (cancelled) return;
        setBuildingClasses(classes.buildingClasses);
        setSiteClasses(classes.siteClasses);
        const buildingIds = new Set(classes.buildingClasses.map((c) => c.id));
        const siteIds = new Set(classes.siteClasses.map((c) => c.id));
        setBuildingClassIds(initialBuildingClassIds.filter((id) => buildingIds.has(id)));
        setSiteClassIds(initialSiteClassIds.filter((id) => siteIds.has(id)));
      } catch {
        // apiClient already reports the failure; the class lists stay empty
      } finally {
        if (!cancelled) setIsLoadingClasses(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api]);

  // A building class added from the form: list it and choose it
  function buildingClassCreated(created: RecipeClassOption) {
    setBuildingClasses((prev) => [...prev, created]);
    setBuildingClassIds((prev) => [...prev, created.id]);
  }

  // A site class added from the form: list it and choose it
  function siteClassCreated(created: RecipeClassOption) {
    setSiteClasses((prev) => [...prev, created]);
    setSiteClassIds((prev) => [...prev, created.id]);
  }

  function updateField<K extends keyof RecipeFormState>(
    field: K,
    value: RecipeFormState[K],
  ) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function changeSection(next: ComponentSection) {
    setSection(next);
    setQuery("");
  }

  function addComponent(itemId: string) {
    setAdded((prev) => ({
      ...prev,
      [section]: [...prev[section], { itemId, quantity: "1" }],
    }));
  }

  function removeComponent(target: ComponentSection, itemId: string) {
    setAdded((prev) => ({
      ...prev,
      [target]: prev[target].filter((component) => component.itemId !== itemId),
    }));
  }

  function changeQuantity(
    target: ComponentSection,
    itemId: string,
    quantity: string,
  ) {
    setAdded((prev) => ({
      ...prev,
      [target]: prev[target].map((component) =>
        component.itemId === itemId ? { ...component, quantity } : component,
      ),
    }));
  }

  // A catalogue item has to be filed under a category, and it takes the
  // recipe's. So the category must be chosen before anything can be created
  // (a new category itself is always allowed).
  function openCreateItem(name: string) {
    if (form.categoryId === "") {
      setErrorMessage("Choose a category first. New items are filed under it.");
      return;
    }
    setErrorMessage(null);
    setCreateDialog({ kind: SECTION_KIND[section], name });
  }

  function openCreateCategory() {
    setErrorMessage(null);
    setCreateDialog({ kind: "category", name: "" });
  }

  // A just-created item goes into the catalogue and straight into the recipe
  function itemCreated(kind: CatalogueKind, item: CatalogueItem) {
    const target = SECTION_OF_KIND[kind];
    setCatalogue((prev) => ({ ...prev, [target]: [...prev[target], item] }));
    setAdded((prev) => ({
      ...prev,
      [target]: [...prev[target], { itemId: item.id, quantity: "1" }],
    }));
    setSection(target);
    setQuery("");
  }

  // A just-created category is chosen for the recipe straight away
  function categoryCreated(category: CatalogueCategory) {
    setCatalogue((prev) => ({
      ...prev,
      categories: [...prev.categories, category].sort((a, b) =>
        a.name.localeCompare(b.name),
      ),
    }));
    updateField("categoryId", category.id);
  }

  const rows: RecipeComponentRow[] = COMPONENT_SECTIONS.flatMap((key) =>
    added[key].flatMap((component) => {
      const item = catalogue[key].find((i) => i.id === component.itemId);
      return item
        ? [
            {
              section: key,
              itemId: item.id,
              name: item.name,
              unit: item.unit,
              quantity: component.quantity,
            },
          ]
        : [];
    }),
  );

  const addedCounts: Record<ComponentSection, number> = {
    materials: added.materials.length,
    labour: added.labour.length,
    overheads: added.overheads.length,
  };

  // Every quantity must be a number above zero (the backend checks again)
  const quantitiesValid = COMPONENT_SECTIONS.every((key) =>
    added[key].every((component) => {
      const quantity = parseFloat(component.quantity);
      return !Number.isNaN(quantity) && quantity > 0;
    }),
  );
  // With classes on offer, the recipe needs at least one building class, or it
  // would never show in the library (which is always narrowed to one)
  const classesValid = !offersClasses || buildingClassIds.length > 0;
  const canSave =
    form.name.trim() !== "" &&
    form.categoryId !== "" &&
    form.unit.trim() !== "" &&
    classesValid &&
    rows.length > 0 &&
    quantitiesValid &&
    !isSaving;

  async function saveRecipe() {
    if (!canSave) return;

    function toRequest(key: ComponentSection) {
      return added[key].map((component) => ({
        itemId: component.itemId,
        quantity: parseFloat(component.quantity),
      }));
    }

    setErrorMessage(null);
    setIsSaving(true);
    try {
      const created = await api.createRecipe({
        name: form.name.trim(),
        categoryId: form.categoryId,
        unit: form.unit.trim(),
        description: form.description.trim() === "" ? null : form.description.trim(),
        materials: toRequest("materials"),
        labour: toRequest("labour"),
        overheads: toRequest("overheads"),
        buildingClassIds: offersClasses ? buildingClassIds : [],
        siteClassIds: offersClasses ? siteClassIds : [],
      });
      onCreated(created);
      onClose();
    } catch (error) {
      setErrorMessage(
        apiErrorMessage(error, "Couldn't save the recipe. Please try again."),
      );
    } finally {
      setIsSaving(false);
    }
  }

  const categoryName =
    catalogue.categories.find((c) => c.id === form.categoryId)?.name ?? "";

  return (
    <>
      <div
        className={`${fontClass} fixed inset-0 z-55 flex items-center justify-center bg-[#18181b]/30 p-2 backdrop-blur-sm`}
        onClick={isSaving ? undefined : onClose}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="flex h-[92vh] max-h-full w-[98vw] max-w-full flex-col overflow-hidden rounded-xl border border-[#d4d4d8] bg-white text-[#27272a] shadow-[0_24px_60px_rgba(24,24,27,0.18)]"
        >
          <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-[#e4e4e7] px-4">
            <div className="flex min-w-0 items-baseline gap-3">
              <h1 className="text-sm font-semibold text-[#18181b]">
                Create recipe
              </h1>
              <p className="truncate text-[11px] text-[#71717a]">
                Describe what 1 unit of this work needs. Quantities are per 1 unit.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className={iconButton}
            >
              <MdClose size={16} />
            </button>
          </div>

          <div className="flex min-h-0 flex-1 gap-3.5 bg-[#f5f5f6] p-3.5">
            {/* Left: the recipe's own details, and where it applies */}
            <div className="flex w-[400px] shrink-0 flex-col gap-3.5 overflow-y-auto">
              <Section title="Recipe details">
                <div className="flex flex-col gap-3 p-3">
                  <div className="flex flex-col gap-1">
                    <label htmlFor="recipe-name" className={labelClass}>
                      Name<span className="ml-0.5 text-[#b91c1c]">*</span>
                    </label>
                    <input
                      id="recipe-name"
                      type="text"
                      placeholder="e.g. 110mm Brick Wall"
                      value={form.name}
                      onChange={(e) => updateField("name", e.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="recipe-category" className={labelClass}>
                      Category<span className="ml-0.5 text-[#b91c1c]">*</span>
                    </label>
                    <select
                      id="recipe-category"
                      value={form.categoryId}
                      onChange={(e) => updateField("categoryId", e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select a category</option>
                      {catalogue.categories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={openCreateCategory}
                      className="flex cursor-pointer items-center gap-1 self-start py-0.5 text-[11px] font-medium text-[#c2410c] hover:text-[#9a3412] hover:underline"
                    >
                      <MdAdd size={12} />
                      Create new category
                    </button>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="recipe-unit" className={labelClass}>
                      Per (unit)<span className="ml-0.5 text-[#b91c1c]">*</span>
                    </label>
                    <input
                      id="recipe-unit"
                      type="text"
                      placeholder="e.g. m²"
                      value={form.unit}
                      onChange={(e) => updateField("unit", e.target.value)}
                      className={`${inputClass} w-32`}
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="recipe-description" className={labelClass}>
                      Description
                    </label>
                    <textarea
                      id="recipe-description"
                      placeholder="What this recipe covers and what it leaves out"
                      value={form.description}
                      onChange={(e) => updateField("description", e.target.value)}
                      className={`${textareaClass} h-20`}
                    />
                  </div>
                </div>
              </Section>

              {offersClasses ? (
                <Section title="Where it applies">
                  <div className="p-3">
                    <RecipeClassFields
                      buildingClasses={buildingClasses}
                      siteClasses={siteClasses}
                      buildingClassIds={buildingClassIds}
                      siteClassIds={siteClassIds}
                      isLoading={isLoadingClasses}
                      onChangeBuildingClassIds={setBuildingClassIds}
                      onChangeSiteClassIds={setSiteClassIds}
                      onCreateBuildingClass={api.createBuildingClass}
                      onBuildingClassCreated={buildingClassCreated}
                      onCreateSiteClass={api.createSiteClass}
                      onSiteClassCreated={siteClassCreated}
                    />
                  </div>
                </Section>
              ) : null}
            </div>

            {/* Right: pick components from the catalogue, then set quantities */}
            <Section title="Components" className="min-h-0 flex-1">
              <div className="flex min-h-0 flex-1 flex-col gap-3 p-3">
                <RecipeComponentPicker
                  section={section}
                  query={query}
                  items={catalogue[section]}
                  addedIds={added[section].map((component) => component.itemId)}
                  addedCounts={addedCounts}
                  onSectionChange={changeSection}
                  onQueryChange={setQuery}
                  onAdd={addComponent}
                  onCreate={openCreateItem}
                />

                <RecipeComponentList
                  rows={rows}
                  recipeUnit={form.unit.trim()}
                  onQuantityChange={changeQuantity}
                  onRemove={removeComponent}
                />
              </div>
            </Section>
          </div>

          <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-t border-[#e4e4e7] px-4">
            <p
              className={`min-w-0 truncate text-xs ${
                errorMessage ? "text-[#b91c1c]" : "text-[#71717a]"
              }`}
            >
              {errorMessage ??
                (isLoading
                  ? "Loading your catalogue…"
                  : !classesValid && !isLoadingClasses
                    ? "Choose at least one building class."
                    : COMPONENT_SECTIONS.map(
                      (key) => `${addedCounts[key]} ${SECTION_LABEL[key].toLowerCase()}`,
                    ).join(" · "))}
            </p>
            <div className="flex shrink-0 gap-2">
              <button type="button" onClick={onClose} className={secondaryButton}>
                Cancel
              </button>
              <button
                type="button"
                onClick={saveRecipe}
                disabled={!canSave}
                className={primaryButton}
              >
                Save recipe
              </button>
            </div>
          </div>
        </div>

        <LoadingModal show={isSaving} message="Saving recipe" />
      </div>

      {/* A sibling of the overlay above, not a child: a click inside it must not
          bubble up and close the recipe form behind it */}
      {createDialog ? (
        <CreateCatalogueItemDialog
          api={api}
          kind={createDialog.kind}
          initialName={createDialog.name}
          categoryId={form.categoryId}
          categoryName={categoryName}
          onCreatedItem={itemCreated}
          onCreatedCategory={categoryCreated}
          onClose={() => setCreateDialog(null)}
        />
      ) : null}
    </>
  );
}
import { useState } from "react";
import { MdClose } from "react-icons/md";
import type {
  CatalogueCategory,
  CatalogueItem,
  CatalogueKind,
  CreateRecipeApi,
} from "@/modules/recipeLibrary/contracts/createRecipe.types";
import type { CreateKind } from "@/modules/recipeLibrary/contracts/recipeComponents";
import {
  fontClass,
  helpText,
  iconButton,
  inputClass,
  labelClass,
  primaryButton,
  secondaryButton,
} from "@/modules/recipeLibrary/components/recipeLibrary.styles";
import { LoadingModal } from "@/common/components/loadingModal";
import { apiErrorMessage } from "@/common/utils/apiErrorMessage";

// The units offered for each kind of item. Materials are counted in many ways;
// labour and overheads are counted in time.
const UNITS: Record<CatalogueKind, string[]> = {
  material: ["Nr", "m", "m²", "m³", "kg", "t", "L", "bag", "sheet"],
  labour: ["hr", "day"],
  overhead: ["hr", "day", "week", "month", "item"],
};

type CreateFormState = {
  name: string;
  unit: string;
  labourType: string;
};

// The small second form: creates a material, labour, overhead or category that
// was missing from the catalogue. It saves straight away and hands the new row
// back, so the recipe can use it without reloading the catalogue.
//
// A catalogue item must belong to a category, so it is filed under the
// category already chosen on the recipe, and the form says so.
export function CreateCatalogueItemDialog({
  api,
  kind,
  initialName,
  categoryId,
  categoryName,
  onCreatedItem,
  onCreatedCategory,
  onClose,
}: {
  api: Pick<CreateRecipeApi<unknown>, "createCatalogueItem" | "createCategory">;
  kind: CreateKind;
  // What was typed in the search box, so the user doesn't type it twice
  initialName: string;
  categoryId: string;
  categoryName: string;
  onCreatedItem: (kind: CatalogueKind, item: CatalogueItem) => void;
  onCreatedCategory: (category: CatalogueCategory) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState<CreateFormState>({
    name: initialName,
    unit: "",
    labourType: "",
  });
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function updateField<K extends keyof CreateFormState>(
    field: K,
    value: CreateFormState[K],
  ) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  const isCategory = kind === "category";
  const needsLabourType = kind === "labour";
  const canSave =
    form.name.trim() !== "" &&
    (isCategory || form.unit !== "") &&
    (!needsLabourType || form.labourType.trim() !== "") &&
    !isSaving;

  async function save() {
    if (!canSave) return;

    setErrorMessage(null);
    setIsSaving(true);
    try {
      if (kind === "category") {
        const created = await api.createCategory(form.name.trim());
        onCreatedCategory(created);
      } else {
        const created = await api.createCatalogueItem({
          kind,
          name: form.name.trim(),
          unit: form.unit,
          categoryId,
          labourType: kind === "labour" ? form.labourType.trim() : null,
        });
        onCreatedItem(kind, created);
      }
      onClose();
    } catch (error) {
      setErrorMessage(
        apiErrorMessage(error, "Couldn't save that. Please try again."),
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div
      className={`${fontClass} fixed inset-0 z-60 flex items-center justify-center bg-[#18181b]/30 p-4 backdrop-blur-sm`}
      onClick={isSaving ? undefined : onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[420px] overflow-hidden rounded-xl border border-[#d4d4d8] bg-white text-[#27272a] shadow-[0_24px_60px_rgba(24,24,27,0.18)]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#e4e4e7] px-4 py-3">
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-sm font-semibold text-[#18181b]">
              Create new {kind}
            </h2>
            <p className={helpText}>
              {isCategory
                ? "Categories group your recipes, such as Walls or Roofing."
                : `It is saved to your catalogue under ${categoryName} and added to this recipe straight away.`}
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

        <div className="flex flex-col gap-3 bg-[#f5f5f6] p-3.5">
          <div className="flex flex-col gap-3 rounded-xl border border-[#d4d4d8] bg-white p-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="create-name" className={labelClass}>
                Name<span className="ml-0.5 text-[#b91c1c]">*</span>
              </label>
              <input
                id="create-name"
                type="text"
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                className={inputClass}
                autoFocus
              />
            </div>

            {isCategory ? null : (
              <div className="flex flex-col gap-1">
                <label htmlFor="create-unit" className={labelClass}>
                  Unit<span className="ml-0.5 text-[#b91c1c]">*</span>
                </label>
                <select
                  id="create-unit"
                  value={form.unit}
                  onChange={(e) => updateField("unit", e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select a unit</option>
                  {UNITS[kind].map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
                <p className={helpText}>
                  The unit this is counted in, such as bricks in Nr or hours in hr.
                </p>
              </div>
            )}

            {needsLabourType ? (
              <div className="flex flex-col gap-1">
                <label htmlFor="create-labour-type" className={labelClass}>
                  Labour type<span className="ml-0.5 text-[#b91c1c]">*</span>
                </label>
                <input
                  id="create-labour-type"
                  type="text"
                  placeholder="e.g. Trade"
                  value={form.labourType}
                  onChange={(e) => updateField("labourType", e.target.value)}
                  className={inputClass}
                />
              </div>
            ) : null}
          </div>
        </div>

        <div className="flex h-14 items-center justify-between gap-3 border-t border-[#e4e4e7] px-4">
          <p
            className={`min-w-0 truncate text-xs ${
              errorMessage ? "text-[#b91c1c]" : "text-transparent"
            }`}
          >
            {errorMessage ?? "."}
          </p>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={onClose} className={secondaryButton}>
              Cancel
            </button>
            <button
              type="button"
              onClick={save}
              disabled={!canSave}
              className={primaryButton}
            >
              {isCategory ? "Create category" : "Create and add"}
            </button>
          </div>
        </div>
      </div>

      <LoadingModal show={isSaving} message="Saving" />
    </div>
  );
}
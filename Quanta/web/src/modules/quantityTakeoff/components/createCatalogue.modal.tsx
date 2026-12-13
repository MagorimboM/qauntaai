/**
 * createCatalogueItemDialog.tsx
 *
 * CreateCatalogueItemDialog: the small second form opened from "Create
 * recipe". It creates a material, labour item, overhead or category that is
 * missing from the catalogue, saves it straight away and hands it back so the
 * recipe can use it.
 */

import { useState } from "react";
import { MdClose } from "react-icons/md";
import { createCatalogueItem, createCategory } from "@/modules/quantityTakeoff/api/api";
import type {
  CatalogueCategory,
  CatalogueItem,
  ClassRef,
  CostCenterRef,
  CreateFormState,
  CreateKind,
} from "@/modules/quantityTakeoff/contracts/quantityTakeOff.response";
import type { CatalogueKind } from "@/modules/quantityTakeoff/contracts/quantityTakeOff.request";
import { LoadingModal } from "@/common/components/loadingModal";
import { apiErrorMessage } from "@/common/utils/apiErrorMessage";

// The units offered for each kind of item. Materials are counted in many ways;
// labour and overheads are counted in time.
const UNITS: Record<CatalogueKind, string[]> = {
  material: ["Nr", "m", "m²", "m³", "kg", "t", "L", "bag", "sheet"],
  labour: ["hr", "day"],
  overhead: ["hr", "day", "week", "month", "item"],
};

// "3100.10 Masonry": the code, the sub code when there is one, and the name
function costCenterLabel(costCenter: CostCenterRef) {
  const code = costCenter.subCode
    ? `${costCenter.code}.${costCenter.subCode}`
    : costCenter.code;
  return `${code} ${costCenter.name}`;
}

// The small second form: creates a material, labour, overhead or category that
// was missing from the catalogue. It saves straight away and hands the new row
// back, so the recipe can use it without reloading the catalogue.
//
// A catalogue item must belong to a category, so it is filed under the
// category already chosen on the recipe, and the form says so. It must also
// belong to exactly one cost centre, chosen here. The site class is optional.
export function CreateCatalogueItemDialog({
  companyId,
  projectId,
  kind,
  initialName,
  categoryId,
  categoryName,
  costCenters,
  siteClasses,
  onCreatedItem,
  onCreatedCategory,
  onClose,
}: {
  companyId: string;
  projectId: string;
  kind: CreateKind;
  // What was typed in the search box, so the user doesn't type it twice
  initialName: string;
  categoryId: string;
  categoryName: string;
  // The company's cost centres and the site classes, for the two dropdowns
  costCenters: CostCenterRef[];
  siteClasses: ClassRef[];
  onCreatedItem: (kind: CatalogueKind, item: CatalogueItem) => void;
  onCreatedCategory: (category: CatalogueCategory) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState<CreateFormState>({
    name: initialName,
    unit: "",
    labourType: "",
    costCenterId: "",
    siteClassId: "",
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
    (isCategory || (form.unit !== "" && form.costCenterId !== "")) &&
    (!needsLabourType || form.labourType.trim() !== "") &&
    !isSaving;

  async function save() {
    if (!canSave) return;

    setErrorMessage(null);
    setIsSaving(true);
    try {
      if (kind === "category") {
        const created = await createCategory({
          companyId,
          projectId,
          name: form.name.trim(),
        });
        onCreatedCategory(created);
      } else {
        const created = await createCatalogueItem({
          companyId,
          projectId,
          kind,
          name: form.name.trim(),
          unit: form.unit,
          categoryId,
          costCenterId: form.costCenterId,
          // The dialog has no quantity box, so a new item starts at 0 (the
          // column's default)
          quant: 0,
          siteClassId: form.siteClassId === "" ? null : form.siteClassId,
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
      className="fixed inset-0 z-60 flex items-center justify-center bg-[#1C1917]/30 p-4 backdrop-blur-sm"
      onClick={isSaving ? undefined : onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-105 rounded-2xl border border-[#F0EDE8] bg-white text-[#1C1917] shadow-xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#F0EDE8] px-5 py-4">
          <div className="flex flex-col gap-0.5">
            <h2 className="text-[15px] font-semibold text-[#1C1917]">
              Create new {kind}
            </h2>
            <p className="text-xs leading-relaxed text-[#78716C]">
              {isCategory
                ? "Categories group your recipes, such as Walls or Roofing."
                : `It is saved to your catalogue under ${categoryName} and added to this recipe straight away.`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#F0EDE8] text-[#78716C] transition-colors hover:bg-[#FFF4EE] hover:text-[#1C1917]"
          >
            <MdClose size={14} />
          </button>
        </div>

        <div className="flex flex-col gap-3.5 px-5 py-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="create-name" className="text-xs font-medium text-[#1C1917]">
              Name<span className="ml-0.5 text-red-600">*</span>
            </label>
            <input
              id="create-name"
              type="text"
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              className="h-9 w-full rounded-lg border border-[#F0EDE8] bg-[#FAFAF9] px-2.5 text-sm text-[#1C1917] outline-none placeholder:text-[#78716C] focus:border-[#FF6B35] focus:bg-white focus:ring-[3px] focus:ring-[#FFF4EE]"
              autoFocus
            />
          </div>

          {isCategory ? null : (
            <div className="flex flex-col gap-1">
              <label htmlFor="create-unit" className="text-xs font-medium text-[#1C1917]">
                Unit<span className="ml-0.5 text-red-600">*</span>
              </label>
              <select
                id="create-unit"
                value={form.unit}
                onChange={(e) => updateField("unit", e.target.value)}
                className="h-9 w-full rounded-lg border border-[#F0EDE8] bg-[#FAFAF9] px-2.5 text-sm text-[#1C1917] outline-none placeholder:text-[#78716C] focus:border-[#FF6B35] focus:bg-white focus:ring-[3px] focus:ring-[#FFF4EE]"
              >
                <option value="">Select a unit</option>
                {UNITS[kind].map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
              <p className="text-xs leading-relaxed text-[#78716C]">
                The unit this is counted in, such as bricks in Nr or hours in hr.
              </p>
            </div>
          )}

          {isCategory ? null : (
            <div className="flex flex-col gap-1">
              <label htmlFor="create-cost-center" className="text-xs font-medium text-[#1C1917]">
                Cost centre<span className="ml-0.5 text-red-600">*</span>
              </label>
              <select
                id="create-cost-center"
                value={form.costCenterId}
                onChange={(e) => updateField("costCenterId", e.target.value)}
                className="h-9 w-full rounded-lg border border-[#F0EDE8] bg-[#FAFAF9] px-2.5 text-sm text-[#1C1917] outline-none placeholder:text-[#78716C] focus:border-[#FF6B35] focus:bg-white focus:ring-[3px] focus:ring-[#FFF4EE]"
              >
                <option value="">Select a cost centre</option>
                {costCenters.map((costCenter) => (
                  <option key={costCenter.id} value={costCenter.id}>
                    {costCenterLabel(costCenter)}
                  </option>
                ))}
              </select>
            </div>
          )}

          {isCategory ? null : (
            <div className="flex flex-col gap-1">
              <label htmlFor="create-site-class" className="text-xs font-medium text-[#1C1917]">
                Site class
              </label>
              <select
                id="create-site-class"
                value={form.siteClassId}
                onChange={(e) => updateField("siteClassId", e.target.value)}
                className="h-9 w-full rounded-lg border border-[#F0EDE8] bg-[#FAFAF9] px-2.5 text-sm text-[#1C1917] outline-none placeholder:text-[#78716C] focus:border-[#FF6B35] focus:bg-white focus:ring-[3px] focus:ring-[#FFF4EE]"
              >
                <option value="">General purpose</option>
                {siteClasses.map((siteClass) => (
                  <option key={siteClass.id} value={siteClass.id}>
                    {siteClass.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {needsLabourType ? (
            <div className="flex flex-col gap-1">
              <label htmlFor="create-labour-type" className="text-xs font-medium text-[#1C1917]">
                Labour type<span className="ml-0.5 text-red-600">*</span>
              </label>
              <input
                id="create-labour-type"
                type="text"
                placeholder="e.g. Trade"
                value={form.labourType}
                onChange={(e) => updateField("labourType", e.target.value)}
                className="h-9 w-full rounded-lg border border-[#F0EDE8] bg-[#FAFAF9] px-2.5 text-sm text-[#1C1917] outline-none placeholder:text-[#78716C] focus:border-[#FF6B35] focus:bg-white focus:ring-[3px] focus:ring-[#FFF4EE]"
              />
            </div>
          ) : null}

          {errorMessage ? (
            <p className="text-xs text-red-600">{errorMessage}</p>
          ) : null}
        </div>

        <div className="flex justify-end gap-2 border-t border-[#F0EDE8] px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="h-9 cursor-pointer rounded-lg border border-[#F0EDE8] bg-white px-4 text-sm font-medium text-[#1C1917] transition-colors hover:bg-[#FFF4EE]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={save}
            disabled={!canSave}
            className="h-9 cursor-pointer rounded-lg bg-[#FF6B35] px-4 text-sm font-medium text-white transition-colors hover:bg-[#E85A26] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isCategory ? "Create category" : "Create and add"}
          </button>
        </div>
      </div>

      <LoadingModal show={isSaving} message="Saving" />
    </div>
  );
}
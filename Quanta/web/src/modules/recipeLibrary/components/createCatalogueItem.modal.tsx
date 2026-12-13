/**
 * createCatalogueItem.modal.tsx
 *
 * CreateCatalogueItemDialog: the small second form inside Create recipe that
 * saves a missing material, labour, overhead or category to the catalogue.
 */

import { useState } from "react";
import { MdAdd, MdClose } from "react-icons/md";
import type { CatalogueKind } from "@/modules/recipeLibrary/contracts/recipeLibrary.request.contracts";
import type {
  CatalogueCategory,
  CostCenterOption,
  CreateFormState,
  CreateKind,
  CreateRecipeApi,
  RecipeCatalogueItem,
  RecipeClassOption,
} from "@/modules/recipeLibrary/contracts/recipeLibrary.response.contracts";
import { LoadingModal } from "@/common/components/loadingModal";
import { apiErrorMessage } from "@/common/utils/apiErrorMessage";

// The units offered for each kind of item. Materials are counted in many ways;
// labour and overheads are counted in time.
const UNITS: Record<CatalogueKind, string[]> = {
  material: ["Nr", "m", "m²", "m³", "kg", "t", "L", "bag", "sheet"],
  labour: ["hr", "day"],
  overhead: ["hr", "day", "week", "month", "item"],
};

// The small second form: creates a material, labour, overhead or category that
// was missing from the catalogue. It saves straight away and hands the new row
// back, so the recipe can use it without reloading the catalogue.
// Every item belongs to one cost centre (required); the site class is optional
// and blank means general purpose.
//
// A catalogue item must belong to a category, so it is filed under the
// category already chosen on the recipe, and the form says so.
export function CreateCatalogueItemDialog({
  api,
  kind,
  initialName,
  categoryId,
  categoryName,
  costCenters,
  siteClasses,
  onCreatedItem,
  onCreatedCostCenter,
  onCreatedCategory,
  onClose,
}: {
  api: Pick<
    CreateRecipeApi<unknown>,
    "createCatalogueItem" | "createCategory" | "createCostCenter"
  >;
  kind: CreateKind;
  // What was typed in the search box, so the user doesn't type it twice
  initialName: string;
  categoryId: string;
  categoryName: string;
  costCenters: CostCenterOption[];
  siteClasses: RecipeClassOption[];
  onCreatedItem: (kind: CatalogueKind, item: RecipeCatalogueItem) => void;
  onCreatedCostCenter: (costCenter: CostCenterOption) => void;
  onCreatedCategory: (category: CatalogueCategory) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState<CreateFormState>({
    name: initialName,
    unit: "",
    quant: "0",
    costCenterId: "",
    siteClassId: "",
    labourType: "",
  });
  // The small "Add cost centre" fields under the cost centre dropdown
  const [isAddingCostCenter, setIsAddingCostCenter] = useState<boolean>(false);
  const [costCenterForm, setCostCenterForm] = useState({
    code: "",
    subCode: "",
    name: "",
  });
  const [isSavingCostCenter, setIsSavingCostCenter] = useState<boolean>(false);
  const [costCenterError, setCostCenterError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function updateField<K extends keyof CreateFormState>(
    field: K,
    value: CreateFormState[K],
  ) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  const canSaveCostCenter =
    costCenterForm.code.trim() !== "" &&
    costCenterForm.name.trim() !== "" &&
    !isSavingCostCenter;

  async function saveCostCenter() {
    if (!api.createCostCenter || !canSaveCostCenter) return;

    setCostCenterError(null);
    setIsSavingCostCenter(true);
    try {
      const created = await api.createCostCenter({
        code: costCenterForm.code.trim(),
        subCode: costCenterForm.subCode.trim() || null,
        name: costCenterForm.name.trim(),
        description: null,
      });
      // list it, choose it and close the fields
      onCreatedCostCenter(created);
      updateField("costCenterId", created.id);
      setCostCenterForm({ code: "", subCode: "", name: "" });
      setIsAddingCostCenter(false);
    } catch (error) {
      setCostCenterError(
        apiErrorMessage(error, "Couldn't add the cost centre. Please try again."),
      );
    } finally {
      setIsSavingCostCenter(false);
    }
  }

  const isCategory = kind === "category";
  const needsLabourType = kind === "labour";
  // The quant is a number, zero or more
  const quantValue = Number(form.quant);
  const quantValid =
    form.quant.trim() !== "" && Number.isFinite(quantValue) && quantValue >= 0;
  const canSave =
    form.name.trim() !== "" &&
    (isCategory || form.unit !== "") &&
    (isCategory || quantValid) &&
    (isCategory || form.costCenterId !== "") &&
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
          costCenterId: form.costCenterId,
          quant: quantValue,
          siteClassId: form.siteClassId || null,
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
      className="font-['Inter',ui-sans-serif,system-ui,sans-serif] text-xs tracking-[-0.01em] fixed inset-0 z-60 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={isSaving ? undefined : onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="overflow-hidden border border-[#2a2a2a] bg-[#1f1f1f] text-[#f2efe6] w-full max-w-[420px]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#2a2a2a] px-4 py-3">
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-sm font-semibold text-[#f2efe6]">
              Create new {kind}
            </h2>
            <p className="text-[11px] leading-relaxed text-[#a8a496]">
              {isCategory
                ? "Categories group your recipes, such as Walls or Roofing."
                : `It is saved to your catalogue under ${categoryName} and added to this recipe straight away.`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[2px] text-[#a8a496] transition-colors hover:bg-[#262626] hover:text-[#f2efe6] focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 focus-visible:outline-none"
          >
            <MdClose size={16} />
          </button>
        </div>

        <div className="flex flex-col gap-3 bg-[#151515] p-3.5">
          <div className="flex flex-col gap-3 border border-[#2a2a2a] bg-[#1f1f1f] p-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="create-name" className="text-[11px] font-medium text-[#a8a496]">
                Name<span className="ml-0.5 text-[#ff8a7a]">*</span>
              </label>
              <input
                id="create-name"
                type="text"
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                className="h-8 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-2.5 text-xs text-[#f2efe6] outline-none [color-scheme:dark] placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/20"
                autoFocus
              />
            </div>

            {isCategory ? null : (
              <div className="flex flex-col gap-1">
                <label htmlFor="create-unit" className="text-[11px] font-medium text-[#a8a496]">
                  Unit<span className="ml-0.5 text-[#ff8a7a]">*</span>
                </label>
                <select
                  id="create-unit"
                  value={form.unit}
                  onChange={(e) => updateField("unit", e.target.value)}
                  className="h-8 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-2.5 text-xs text-[#f2efe6] outline-none [color-scheme:dark] placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/20"
                >
                  <option value="">Select a unit</option>
                  {UNITS[kind].map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] leading-relaxed text-[#a8a496]">
                  The unit this is counted in, such as bricks in Nr or hours in hr.
                </p>
              </div>
            )}

            {isCategory ? null : (
              <div className="flex flex-col gap-1">
                <label htmlFor="create-quant" className="text-[11px] font-medium text-[#a8a496]">
                  Quant<span className="ml-0.5 text-[#ff8a7a]">*</span>
                </label>
                <input
                  id="create-quant"
                  type="number"
                  min="0"
                  step="any"
                  value={form.quant}
                  onChange={(e) => updateField("quant", e.target.value)}
                  className="h-8 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-2.5 text-xs text-[#f2efe6] outline-none [color-scheme:dark] placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/20 tabular-nums"
                />
              </div>
            )}

            {isCategory ? null : (
              <div className="flex flex-col gap-1">
                <label htmlFor="create-cost-center" className="text-[11px] font-medium text-[#a8a496]">
                  Cost centre<span className="ml-0.5 text-[#ff8a7a]">*</span>
                </label>
                <select
                  id="create-cost-center"
                  value={form.costCenterId}
                  onChange={(e) => updateField("costCenterId", e.target.value)}
                  className="h-8 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-2.5 text-xs text-[#f2efe6] outline-none [color-scheme:dark] placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/20"
                >
                  <option value="">Select a cost centre</option>
                  {costCenters.map((costCenter) => (
                    <option key={costCenter.id} value={costCenter.id}>
                      {costCenter.code}
                      {costCenter.subCode ? `.${costCenter.subCode}` : ""}{" "}
                      {costCenter.name}
                    </option>
                  ))}
                </select>

                {api.createCostCenter && !isAddingCostCenter ? (
                  <div className="flex">
                    <button
                      type="button"
                      onClick={() => setIsAddingCostCenter(true)}
                      className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[2px] border border-dashed border-[#3a3a3a] px-2.5 text-xs font-medium text-[#f4e0ad] transition-colors hover:bg-[#262626]"
                    >
                      <MdAdd size={12} />
                      Add cost centre
                    </button>
                  </div>
                ) : null}

                {api.createCostCenter && isAddingCostCenter ? (
                  <div
                    role="group"
                    aria-label="New cost centre"
                    className="mt-1 flex flex-col gap-2 border border-[#2a2a2a] bg-[#151515] p-2.5"
                  >
                    <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#a8a496]">
                      New cost centre
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        aria-label="Cost centre code"
                        placeholder="Code, e.g. 3100"
                        value={costCenterForm.code}
                        maxLength={20}
                        onChange={(e) =>
                          setCostCenterForm((prev) => ({
                            ...prev,
                            code: e.target.value,
                          }))
                        }
                        className="h-8 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-2.5 text-xs text-[#f2efe6] outline-none [color-scheme:dark] placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/20"
                        autoFocus
                      />
                      <input
                        type="text"
                        aria-label="Cost centre sub code"
                        placeholder="Sub code (optional)"
                        value={costCenterForm.subCode}
                        maxLength={20}
                        onChange={(e) =>
                          setCostCenterForm((prev) => ({
                            ...prev,
                            subCode: e.target.value,
                          }))
                        }
                        className="h-8 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-2.5 text-xs text-[#f2efe6] outline-none [color-scheme:dark] placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/20"
                      />
                    </div>
                    <input
                      type="text"
                      aria-label="Cost centre name"
                      placeholder="Name, e.g. Masonry"
                      value={costCenterForm.name}
                      onChange={(e) =>
                        setCostCenterForm((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      className="h-8 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-2.5 text-xs text-[#f2efe6] outline-none [color-scheme:dark] placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/20"
                    />
                    {costCenterError ? (
                      <p className="text-xs text-[#ff8a7a]">{costCenterError}</p>
                    ) : null}
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setIsAddingCostCenter(false)}
                        className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[2px] font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 border border-[#2e2e2e] bg-transparent text-[#f2efe6] hover:bg-[#262626] focus-visible:ring-[#f4e0ad]/30 h-8 px-3 text-xs h-7"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={saveCostCenter}
                        disabled={!canSaveCostCenter}
                        className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[2px] font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 bg-[#f4e0ad] font-semibold text-[#1f1f1f] hover:bg-[#fff1cc] focus-visible:ring-[#f4e0ad]/40 h-8 px-3 text-xs h-7"
                      >
                        {isSavingCostCenter ? "Adding…" : "Add"}
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            )}

            {isCategory ? null : (
              <div className="flex flex-col gap-1">
                <label htmlFor="create-site-class" className="text-[11px] font-medium text-[#a8a496]">
                  Site class
                </label>
                <select
                  id="create-site-class"
                  value={form.siteClassId}
                  onChange={(e) => updateField("siteClassId", e.target.value)}
                  className="h-8 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-2.5 text-xs text-[#f2efe6] outline-none [color-scheme:dark] placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/20"
                >
                  <option value="">General purpose (any site class)</option>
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
                <label htmlFor="create-labour-type" className="text-[11px] font-medium text-[#a8a496]">
                  Labour type<span className="ml-0.5 text-[#ff8a7a]">*</span>
                </label>
                <input
                  id="create-labour-type"
                  type="text"
                  placeholder="e.g. Trade"
                  value={form.labourType}
                  onChange={(e) => updateField("labourType", e.target.value)}
                  className="h-8 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-2.5 text-xs text-[#f2efe6] outline-none [color-scheme:dark] placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/20"
                />
              </div>
            ) : null}
          </div>
        </div>

        <div className="flex h-14 items-center justify-between gap-3 border-t border-[#2a2a2a] px-4">
          <p
            className={`min-w-0 truncate text-xs ${
              errorMessage ? "text-[#ff8a7a]" : "text-transparent"
            }`}
          >
            {errorMessage ?? "."}
          </p>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={onClose} className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[2px] font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 border border-[#2e2e2e] bg-transparent text-[#f2efe6] hover:bg-[#262626] focus-visible:ring-[#f4e0ad]/30 h-8 px-3 text-xs">
              Cancel
            </button>
            <button
              type="button"
              onClick={save}
              disabled={!canSave}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[2px] font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 bg-[#f4e0ad] font-semibold text-[#1f1f1f] hover:bg-[#fff1cc] focus-visible:ring-[#f4e0ad]/40 h-8 px-3 text-xs"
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
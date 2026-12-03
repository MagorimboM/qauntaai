import { useState } from "react";
import { MdClose } from "react-icons/md";
import { FiTrash2 } from "react-icons/fi";
import { updateRecipe } from "@/modules/recipeLibrary/api/api";
import type {
  Category,
  Recipe,
} from "@/modules/recipeLibrary/contracts/recipeLibrary.response.contracts";
import {
  fontClass,
  iconButton,
  inputClass,
  labelClass,
  primaryButton,
  secondaryButton,
} from "@/modules/recipeLibrary/components/recipeLibrary.styles";
import { LoadingModal } from "@/common/components/loadingModal";
import { apiErrorMessage } from "@/common/utils/apiErrorMessage";

const ALL_CATEGORIES_ID = "all";

// An ingredient line being edited. The quantity stays text while the user types
// and becomes a number on save.
type EditableLine = {
  id: string;
  name: string;
  unit: string;
  quantity: string;
};

/**
 * Edits an existing recipe: its name, description and category, and how much of
 * each material goes into one unit of it. Lines can be removed here but not
 * added, and a material's own name and unit can't be changed: those belong to
 * the material, not the recipe. The recipe's unit (m², m³...) is fixed too,
 * because changing it would change what every quantity means.
 * TODO :: [feature] adding a material to an existing recipe needs the same
 * search picker the recipe builder has.
 *
 * Nothing changes until Save: Cancel (or the cross) throws the edits away.
 */
export function RecipeForm({
  recipe,
  companyId,
  categories,
  onSaved,
  onClose,
}: {
  recipe: Recipe;
  companyId: string;
  categories: Category[];
  onSaved: (updated: Recipe) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState<string>(recipe.recipeName);
  const [description, setDescription] = useState<string>(
    recipe.recipeDescription,
  );
  const [categoryId, setCategoryId] = useState<string>(recipe.categoryId);
  const [lines, setLines] = useState<EditableLine[]>(
    recipe.recipeMaterials.map((material) => ({
      id: material.id,
      name: material.name,
      unit: material.unit,
      quantity: String(material.quantity),
    })),
  );
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function updateQuantity(lineId: string, quantity: string) {
    setLines((prev) =>
      prev.map((line) => (line.id === lineId ? { ...line, quantity } : line)),
    );
  }

  function removeLine(lineId: string) {
    setLines((prev) => prev.filter((line) => line.id !== lineId));
  }

  // Returns what is wrong, or null when the recipe is ready to save
  function validate(): string | null {
    if (!name.trim()) return "Give the recipe a name.";
    if (!categoryId) return "Choose a category.";
    if (lines.length === 0) return "A recipe needs at least one material.";
    if (lines.some((line) => !(Number(line.quantity) > 0))) {
      return "Every material needs a quantity above zero.";
    }
    return null;
  }

  async function save() {
    const problem = validate();
    if (problem) {
      setErrorMessage(problem);
      return;
    }

    setErrorMessage(null);
    setIsSaving(true);

    try {
      const updated = await updateRecipe({
        companyId,
        recipeId: recipe.recipeId,
        name: name.trim(),
        description: description.trim(),
        categoryId,
        ingredients: lines.map((line) => ({
          id: line.id,
          quantity: Number(line.quantity),
        })),
      });
      onSaved(updated);
    } catch (error) {
      setErrorMessage(
        apiErrorMessage(error, "Couldn't save the recipe. Please try again."),
      );
    } finally {
      setIsSaving(false);
    }
  }

  // "All" is a filter in the library, not a category a recipe can belong to
  const choosableCategories = categories.filter(
    (category) => category.categoryId !== ALL_CATEGORIES_ID,
  );

  return (
    <div
      className={`${fontClass} fixed inset-0 z-50 flex items-center justify-center bg-[#18181b]/30 p-6 backdrop-blur-sm`}
    >
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-[#d4d4d8] bg-white text-[#27272a] shadow-[0_24px_60px_rgba(24,24,27,0.18)]">
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-[#e4e4e7] px-4">
          <h1 className="text-sm font-semibold text-[#18181b]">Edit recipe</h1>
          <button onClick={onClose} aria-label="Close" className={iconButton}>
            <MdClose size={16} />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-[#f5f5f6] p-3.5">
          <div className="space-y-3 rounded-xl border border-[#d4d4d8] bg-white p-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="edit-recipe-name" className={labelClass}>
                Recipe name
              </label>
              <input
                id="edit-recipe-name"
                title="recipe-name-input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="edit-recipe-category" className={labelClass}>
                Category
              </label>
              <select
                id="edit-recipe-category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className={inputClass}
              >
                {choosableCategories.map((category) => (
                  <option key={category.categoryId} value={category.categoryId}>
                    {category.categoryName}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="edit-recipe-description" className={labelClass}>
                Description
              </label>
              <input
                id="edit-recipe-description"
                title="recipe-description-input"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#d4d4d8] bg-white">
            <div className="flex h-8 items-center justify-between border-b border-[#d4d4d8] bg-[#f5f5f6] px-3 text-[11px] font-medium text-[#52525b]">
              <span>Materials</span>
              <span className="font-normal text-[#71717a]">
                Quantity per 1 {recipe.recipeUnit}
              </span>
            </div>
            <ul>
              {lines.map((line) => (
                <li
                  key={line.id}
                  className="group flex items-center gap-2 border-b border-[#f0f0f1] px-3 py-1.5 last:border-b-0"
                >
                  <span className="min-w-0 flex-1 truncate text-xs text-[#27272a]">
                    {line.name}
                  </span>
                  <input
                    title="recipe-material-quantity-input"
                    aria-label={`Quantity of ${line.name}`}
                    type="number"
                    min="0"
                    step="any"
                    value={line.quantity}
                    onChange={(e) => updateQuantity(line.id, e.target.value)}
                    className={`${inputClass} w-24 text-right tabular-nums`}
                  />
                  <span className="w-10 text-[11px] text-[#71717a]">
                    {line.unit}
                  </span>
                  <button
                    onClick={() => removeLine(line.id)}
                    aria-label={`Remove ${line.name}`}
                    className={`${iconButton} hover:bg-[#fef2f2] hover:text-[#b91c1c]`}
                  >
                    <FiTrash2 size={14} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-t border-[#e4e4e7] px-4">
          <p
            className={`min-w-0 truncate text-xs ${
              errorMessage ? "text-[#b91c1c]" : "text-[#71717a]"
            }`}
          >
            {errorMessage ?? "Nothing changes until you save."}
          </p>
          <div className="flex shrink-0 gap-2">
            <button onClick={onClose} className={secondaryButton}>
              Cancel
            </button>
            <button onClick={save} disabled={isSaving} className={primaryButton}>
              Save changes
            </button>
          </div>
        </div>
      </div>

      <LoadingModal show={isSaving} message="Saving recipe..." />
    </div>
  );
}
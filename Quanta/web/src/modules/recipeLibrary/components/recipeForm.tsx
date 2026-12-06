import { useState } from "react";
import { MdClose } from "react-icons/md";
import { updateRecipe } from "@/modules/recipeLibrary/api/api";
import type {
  Category,
  Recipe,
} from "@/modules/recipeLibrary/contracts/recipeLibrary.response.contracts";
import {
  fontClass,
  helpText,
  iconButton,
  inputClass,
  labelClass,
  modalOverlayClass,
  modalPanelClass,
  primaryButton,
  secondaryButton,
  stripClass,
  textareaClass,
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
 * search picker the recipe builder has (the design's "+ Add component").
 * TODO :: [backend] The design also edits the recipe's site and building
 * classes. updateRecipe doesn't take them yet.
 *
 * Layout (as in the design): the recipe's details on the left, its components
 * on the right.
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
    <div className={`${fontClass} ${modalOverlayClass} p-6`}>
      <div
        className={`${modalPanelClass} flex max-h-[90vh] w-full max-w-4xl flex-col`}
      >
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-[#2a2a2a] px-4">
          <div className="flex min-w-0 items-baseline gap-3">
            <h1 className="text-sm font-semibold text-[#f2efe6]">
              Edit recipe
            </h1>
            <p className="truncate text-[11px] text-[#a8a496]">
              Changes apply to your company&apos;s copy only.
            </p>
          </div>
          <button onClick={onClose} aria-label="Close" className={iconButton}>
            <MdClose size={16} />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto bg-[#151515] p-3.5 md:flex-row">
          {/* Left: the recipe's own details */}
          <section className="flex w-full shrink-0 flex-col border border-[#2a2a2a] bg-[#1f1f1f] md:w-[340px]">
            <div className={stripClass}>Recipe details</div>
            <div className="flex flex-col gap-3 p-3">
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
                    <option
                      key={category.categoryId}
                      value={category.categoryId}
                    >
                      {category.categoryName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <span className={labelClass}>Unit</span>
                <p className="text-xs font-medium text-[#f2efe6]">
                  {recipe.recipeUnit}
                </p>
                <p className={helpText}>
                  Fixed: changing it would change what every quantity means.
                </p>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="edit-recipe-description"
                  className={labelClass}
                >
                  Description
                </label>
                <textarea
                  id="edit-recipe-description"
                  title="recipe-description-input"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={`${textareaClass} h-28`}
                />
              </div>
            </div>
          </section>

          {/* Right: how much of each material goes into one unit */}
          <section className="flex min-w-0 flex-1 flex-col border border-[#2a2a2a] bg-[#1f1f1f]">
            <div className={stripClass}>
              <span>
                Materials <span className="font-normal">{lines.length}</span>
              </span>
              <span className="font-normal normal-case tracking-normal">
                Quantity per 1 {recipe.recipeUnit}
              </span>
            </div>
            <ul>
              {lines.map((line) => (
                <li
                  key={line.id}
                  className="group flex items-center gap-2 border-b border-[#2a2a2a] px-3 py-1.5 last:border-b-0"
                >
                  <span className="min-w-0 flex-1 truncate text-xs text-[#f2efe6]">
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
                  <span className="w-10 text-[11px] text-[#a8a496]">
                    {line.unit}
                  </span>
                  <button
                    onClick={() => removeLine(line.id)}
                    aria-label={`Remove ${line.name}`}
                    className={`${iconButton} hover:bg-[#ff8a7a]/10 hover:text-[#ff8a7a]`}
                  >
                    <MdClose size={14} />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-t border-[#2a2a2a] px-4">
          <p
            className={`min-w-0 truncate text-xs ${
              errorMessage ? "text-[#ff8a7a]" : "text-[#a8a496]"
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
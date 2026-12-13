/**
 * recipeClassFields.tsx
 *
 * RecipeClassFields: the "Where it applies" part of Create recipe. Chips to
 * choose the building, site and wind classes a recipe suits, with small fields to
 * add a new class.
 */

import { useEffect, useState } from "react";
import type { KeyboardEvent } from "react";
import { MdAdd, MdCheck } from "react-icons/md";
import type {
  ClassKind,
  NewRecipeClass,
  RecipeClassOption,
} from "@/modules/recipeLibrary/contracts/recipeLibrary.response.contracts";
import { apiErrorMessage } from "@/common/utils/apiErrorMessage";

// The same limit the backend checks: the name sits on a small chip
const MAX_CLASS_NAME = 40;

// Adds the id if it is missing, removes it if it is there
function toggle(ids: string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((each) => each !== id) : [...ids, id];
}

// The words that change between the three kinds of class
const KIND_TEXT: Record<
  ClassKind,
  { label: string; namePlaceholder: string; descriptionPlaceholder: string }
> = {
  building: {
    label: "building class",
    namePlaceholder: "Name, e.g. Residential",
    descriptionPlaceholder: "Short description, e.g. Houses (NCC Class 1)",
  },
  site: {
    label: "site class",
    namePlaceholder: "Name, e.g. Class M-D",
    descriptionPlaceholder: "Short description, e.g. Deep movement",
  },
  wind: {
    label: "wind class",
    namePlaceholder: "Name, e.g. N2",
    descriptionPlaceholder: "Short description, e.g. 40 m/s",
  },
};

/**
 * The two small fields for adding a building, site or wind class. They are
 * plain fields, not a <form>, so pressing Enter saves only the class and not
 * the whole recipe. Escape closes them.
 */
function NewClassFields({
  kind,
  onCreate,
  onCreated,
  onClose,
}: {
  kind: ClassKind;
  onCreate: (newClass: NewRecipeClass) => Promise<RecipeClassOption>;
  onCreated: (created: RecipeClassOption) => void;
  onClose: () => void;
}) {
  const text = KIND_TEXT[kind];
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSave = name.trim() !== "" && description.trim() !== "" && !isSaving;

  async function save() {
    if (!canSave) return;
    setIsSaving(true);
    setError(null);
    try {
      const created = await onCreate({
        name: name.trim(),
        description: description.trim(),
      });
      onCreated(created);
      onClose();
    } catch (caught) {
      setError(
        apiErrorMessage(caught, `Couldn't add the ${text.label}. Please try again.`),
      );
    } finally {
      setIsSaving(false);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      save();
    } else if (event.key === "Escape") {
      event.preventDefault();
      onClose();
    }
  }

  return (
    <div
      role="group"
      aria-label={`New ${text.label}`}
      className="mt-1 flex flex-col gap-2 border border-[#2a2a2a] bg-[#151515] p-2.5"
    >
      <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#a8a496]">
        New {text.label}
      </span>
      <input
        type="text"
        aria-label={`${text.label} name`}
        placeholder={text.namePlaceholder}
        value={name}
        maxLength={MAX_CLASS_NAME}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={handleKeyDown}
        className="h-8 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-2.5 text-xs text-[#f2efe6] outline-none [color-scheme:dark] placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/20"
        autoFocus
      />
      <input
        type="text"
        aria-label={`${text.label} description`}
        placeholder={text.descriptionPlaceholder}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        onKeyDown={handleKeyDown}
        className="h-8 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-2.5 text-xs text-[#f2efe6] outline-none [color-scheme:dark] placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/20"
      />
      {error ? <p className="text-xs text-[#ff8a7a]">{error}</p> : null}
      <div className="flex justify-end gap-1.5">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[2px] font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 border border-[#2e2e2e] bg-transparent text-[#f2efe6] hover:bg-[#262626] focus-visible:ring-[#f4e0ad]/30 h-8 px-3 text-xs h-7"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={save}
          disabled={!canSave}
          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[2px] font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 bg-[#f4e0ad] font-semibold text-[#1f1f1f] hover:bg-[#fff1cc] focus-visible:ring-[#f4e0ad]/40 h-8 px-3 text-xs h-7"
        >
          {isSaving ? "Adding…" : "Add"}
        </button>
      </div>
    </div>
  );
}

/**
 * One group of chips (building, site or wind classes) with its "Add" chip.
 * When the user has none yet, it says so and offers to add the first one.
 */
function ClassGroup({
  kind,
  title,
  required,
  options,
  selectedIds,
  onChangeSelectedIds,
  onCreate,
  onCreated,
  startAdding,
}: {
  kind: ClassKind;
  title: string;
  required: boolean;
  options: RecipeClassOption[];
  selectedIds: string[];
  onChangeSelectedIds: (ids: string[]) => void;
  onCreate?: (newClass: NewRecipeClass) => Promise<RecipeClassOption>;
  onCreated: (created: RecipeClassOption) => void;
  // open the add fields straight away (used when a required list is empty)
  startAdding: boolean;
}) {
  const text = KIND_TEXT[kind];
  const [isAdding, setIsAdding] = useState(startAdding && onCreate !== undefined);

  // The list finished loading empty: open the add fields for a required group
  useEffect(() => {
    if (startAdding && onCreate) setIsAdding(true);
  }, [startAdding, onCreate]);

  const isEmpty = options.length === 0;

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[11px] font-medium text-[#a8a496]">
        {title}
        {required ? <span className="ml-0.5 text-[#ff8a7a]">*</span> : null}
      </span>

      {isEmpty ? (
        <p className="text-[11px] leading-relaxed text-[#a8a496]">
          {onCreate
            ? `You don't have any ${text.label}es yet. Add your first one${required ? " to save this recipe" : ""}.`
            : `You don't have any ${text.label}es yet.`}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-1.5">
        {options.map((item) => {
          const active = selectedIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              title={item.description || undefined}
              onClick={() => onChangeSelectedIds(toggle(selectedIds, item.id))}
              className={`inline-flex h-7 cursor-pointer items-center gap-1 rounded-[2px] border bg-transparent px-2.5 text-xs transition-colors ${
                active
                  ? "border-[#f4e0ad] font-semibold text-[#f4e0ad]"
                  : "border-[#2e2e2e] font-medium text-[#a8a496] hover:bg-[#262626]"
              }`}
            >
              {active ? <MdCheck size={12} /> : null}
              {item.name}
            </button>
          );
        })}

        {onCreate && !isAdding ? (
          <button type="button" onClick={() => setIsAdding(true)} className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[2px] border border-dashed border-[#3a3a3a] px-2.5 text-xs font-medium text-[#f4e0ad] transition-colors hover:bg-[#262626]">
            <MdAdd size={12} />
            Add {text.label}
          </button>
        ) : null}
      </div>

      {onCreate && isAdding ? (
        <NewClassFields
          kind={kind}
          onCreate={onCreate}
          onCreated={onCreated}
          onClose={() => setIsAdding(false)}
        />
      ) : null}
    </div>
  );
}

/**
 * "Where it applies" in the Create recipe form: the building classes (at least
 * one), site classes (at least one) and wind classes (at least one) the new
 * recipe suits. Click a chip to
 * choose it, and click it again to clear it.
 *
 * Each group has an "Add" chip when the screen can create that kind of class.
 * A new class is added to the list and chosen straight away. If the user has
 * no building classes at all, the add fields open by themselves, because the
 * recipe can't be saved without one.
 */
export function RecipeClassFields({
  buildingClasses,
  siteClasses,
  windClasses,
  buildingClassIds,
  siteClassIds,
  windClassIds,
  isLoading,
  onChangeBuildingClassIds,
  onChangeSiteClassIds,
  onChangeWindClassIds,
  onCreateBuildingClass,
  onBuildingClassCreated,
  onCreateSiteClass,
  onSiteClassCreated,
  onCreateWindClass,
  onWindClassCreated,
}: {
  buildingClasses: RecipeClassOption[];
  siteClasses: RecipeClassOption[];
  windClasses: RecipeClassOption[];
  buildingClassIds: string[];
  siteClassIds: string[];
  windClassIds: string[];
  isLoading: boolean;
  onChangeBuildingClassIds: (ids: string[]) => void;
  onChangeSiteClassIds: (ids: string[]) => void;
  onChangeWindClassIds: (ids: string[]) => void;
  onCreateBuildingClass?: (newClass: NewRecipeClass) => Promise<RecipeClassOption>;
  onBuildingClassCreated: (created: RecipeClassOption) => void;
  onCreateSiteClass?: (newClass: NewRecipeClass) => Promise<RecipeClassOption>;
  onSiteClassCreated: (created: RecipeClassOption) => void;
  onCreateWindClass?: (newClass: NewRecipeClass) => Promise<RecipeClassOption>;
  onWindClassCreated: (created: RecipeClassOption) => void;
}) {
  if (isLoading) {
    return <p className="text-[11px] leading-relaxed text-[#a8a496]">Loading classes…</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      <ClassGroup
        kind="building"
        title="Building classes"
        required
        options={buildingClasses}
        selectedIds={buildingClassIds}
        onChangeSelectedIds={onChangeBuildingClassIds}
        onCreate={onCreateBuildingClass}
        onCreated={onBuildingClassCreated}
        startAdding={buildingClasses.length === 0}
      />
      <ClassGroup
        kind="site"
        title="Site classes"
        required
        options={siteClasses}
        selectedIds={siteClassIds}
        onChangeSelectedIds={onChangeSiteClassIds}
        onCreate={onCreateSiteClass}
        onCreated={onSiteClassCreated}
        startAdding={false}
      />
      <ClassGroup
        kind="wind"
        title="Wind classes"
        required
        options={windClasses}
        selectedIds={windClassIds}
        onChangeSelectedIds={onChangeWindClassIds}
        onCreate={onCreateWindClass}
        onCreated={onWindClassCreated}
        startAdding={windClasses.length === 0}
      />
    </div>
  );
}
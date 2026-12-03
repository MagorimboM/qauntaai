import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type RefObject,
} from "react";
import { MdAdd, MdClose, MdOutlineSearch } from "react-icons/md";
import {
  addLineItem,
  getRecipeOptions,
} from "@/modules/quantityTakeoff/api/api";
import type {
  GetBillOfQuantsResponse,
  RecipeOption,
} from "@/modules/quantityTakeoff/contracts/quantityTakeOff.response";
import { formatRate } from "@/modules/quantityTakeoff/components/takeOff.utils";
import { CreateRecipeModal } from "@/modules/quantityTakeoff/components/createRecipe.modal";
import {
  floatingShadow,
  gridCols,
  noSpinner,
} from "@/modules/quantityTakeoff/components/takeoff.grid.styles";
import { apiErrorMessage } from "@/common/utils/apiErrorMessage";

type Group = [categoryName: string, recipes: RecipeOption[]];

const addCell =
  "relative mx-1 my-[3px] flex min-w-0 items-center rounded-md border border-[#e4e4e7] bg-white px-1.5 text-[#a1a1aa] transition focus-within:border-[#c2410c] focus-within:ring-1 focus-within:ring-[#c2410c]";

const addInput =
  "h-full w-full min-w-0 bg-transparent tabular-nums text-[#18181b] outline-0 placeholder:text-[#a1a1aa]";

// What the highlighted recipe is made of, per 1 unit of the recipe
function RecipeContents({ recipe }: { recipe: RecipeOption | null }) {
  if (!recipe) {
    return (
      <div className="grid min-h-0 place-items-center p-3.5 text-center text-[11px] text-[#71717a]">
        Highlight a recipe to see what it contains.
      </div>
    );
  }

  const groups = [
    {
      label: "Materials",
      rows: recipe.recipeMaterials.map((m) => ({
        id: m.id,
        name: m.material.name,
        unit: m.unit,
        quantity: m.quantity,
      })),
    },
    {
      label: "Labour",
      rows: recipe.recipeLabour.map((l) => ({
        id: l.id,
        name: l.labour.name,
        unit: l.unit,
        quantity: l.quantity,
      })),
    },
    {
      label: "Overheads",
      rows: recipe.recipeOverheads.map((o) => ({
        id: o.id,
        name: o.overhead.name,
        unit: o.unit,
        quantity: o.quantity,
      })),
    },
  ].filter((group) => group.rows.length > 0);

  const cols = "grid min-h-[25px] grid-cols-[1fr_62px_37px] items-center";

  return (
    <div className="min-h-0 overflow-y-auto px-3.5 py-[13px] text-[11px]">
      <div className="mb-[11px] flex items-start justify-between gap-2 text-xs font-semibold">
        <div>{recipe.name}</div>
        <span className="text-[10px] font-normal whitespace-nowrap text-[#71717a]">
          {recipe.category.name} · per {recipe.unit}
        </span>
      </div>
      <div
        className={`${cols} border-y border-t-[#e4e4e7] border-b-[#f0f0f1] bg-[#fafafa] text-[10px] font-medium text-[#71717a] [&>span]:px-[5px] [&>span:not(:first-child)]:text-right`}
      >
        <span>Component</span>
        <span>Per {recipe.unit}</span>
        <span>Unit</span>
      </div>
      {groups.length === 0 ? (
        <div className="px-[5px] pt-2 text-[#71717a]">
          This recipe has no components yet.
        </div>
      ) : (
        groups.map((group) => (
          <div key={group.label}>
            <div className="px-[5px] pt-2 pb-[3px] text-[10px] font-semibold text-[#52525b]">
              {group.label}
            </div>
            {group.rows.map((row) => (
              <div
                key={row.id}
                className={`${cols} border-b border-[#f0f0f1] tabular-nums [&>span]:px-[5px] [&>span:not(:first-child)]:text-right [&>span:not(:first-child)]:text-[#52525b]`}
              >
                <span>{row.name}</span>
                <span>{formatRate(row.quantity)}</span>
                <span>{row.unit}</span>
              </div>
            ))}
          </div>
        ))
      )}
    </div>
  );
}

function RecipeDropdown({
  groups,
  flat,
  activeIndex,
  query,
  isLoading,
  hasRecipes,
  listRef,
  onHover,
  onSelect,
  onCreate,
}: {
  groups: Group[];
  flat: RecipeOption[];
  activeIndex: number;
  query: string;
  isLoading: boolean;
  hasRecipes: boolean;
  listRef: RefObject<HTMLDivElement | null>;
  onHover: (index: number) => void;
  onSelect: (recipe: RecipeOption) => void;
  onCreate: () => void;
}) {
  const indexOf = new Map(flat.map((recipe, index) => [recipe.id, index]));

  function emptyMessage() {
    if (isLoading) return "Loading recipes…";
    if (!hasRecipes)
      return "You have no recipes yet. Create your first one below.";
    return `No recipes match “${query.trim()}”.`;
  }

  // Opens upward because the add row is at the bottom of the screen.
  // mouseDown is stopped so the search input keeps focus while clicking.
  return (
    <div
      onMouseDown={(e) => e.preventDefault()}
      className={`absolute bottom-[34px] -left-[5px] z-50 grid h-80 w-[720px] max-w-[calc(100vw-80px)] cursor-default grid-cols-[minmax(0,1fr)_minmax(0,1fr)] grid-rows-[minmax(0,1fr)] overflow-hidden rounded-xl border border-[#e4e4e7] bg-white/90 text-[#18181b] backdrop-blur-md transition duration-200 starting:translate-y-1 starting:opacity-0 ${floatingShadow}`}
    >
      <div className="flex min-h-0 flex-col border-r border-[#e4e4e7]">
        <div className="min-h-0 flex-1 overflow-y-auto p-1.5" ref={listRef}>
          {flat.length === 0 ? (
            <div className="px-3 py-7 text-center text-[#71717a]">
              {emptyMessage()}
            </div>
          ) : (
            groups.map(([categoryName, recipes], groupIndex) => (
              <div key={categoryName}>
                <div
                  className={`h-6 px-2 pt-[7px] text-[10px] font-semibold text-[#71717a] ${
                    groupIndex > 0 ? "mt-1 border-t border-[#f0f0f1]" : ""
                  }`}
                >
                  {categoryName}
                </div>
                {recipes.map((recipe) => {
                  const index = indexOf.get(recipe.id) ?? 0;
                  const isActive = index === activeIndex;
                  return (
                    <button
                      key={recipe.id}
                      type="button"
                      data-active={isActive}
                      onMouseEnter={() => onHover(index)}
                      onClick={() => onSelect(recipe)}
                      className={`grid h-8 w-full cursor-pointer grid-cols-[1fr_36px] items-center rounded-lg px-2 text-left transition-colors ${
                        isActive ? "bg-[#fff7ed]" : ""
                      }`}
                    >
                      <span className="truncate font-medium">
                        {recipe.name}
                      </span>
                      <span className="text-right text-[#52525b]">
                        {recipe.unit}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
        <button
          type="button"
          onClick={onCreate}
          className="flex h-[34px] shrink-0 cursor-pointer items-center gap-1.5 border-t border-[#e4e4e7] bg-[#fafafa] px-3 text-left font-medium text-[#c2410c] hover:bg-[#fff7ed]"
        >
          <MdAdd size={14} />
          Create new recipe
        </button>
      </div>
      <RecipeContents recipe={flat[activeIndex] ?? null} />
    </div>
  );
}

/**
 * The last row of the takeoff grid, where lines are added.
 *
 * 1. Click or type in the Recipe cell: matching recipes open above it, grouped
 *    by category, with the highlighted recipe's materials shown beside them.
 * 2. Pick one (click, or arrows + Enter): it fills the row and focus jumps to
 *    Measurement. Location and notes are optional.
 * 3. Press Enter to add the line. If the user just moves away instead, the
 *    row saves itself, but only once it has a recipe and a measurement above
 *    zero, so half-filled rows stay as drafts.
 * 4. Esc closes the list, or clears the draft if the list is already closed.
 *
 * The recipes are loaded once and searched in the browser. `onAdded` gets the
 * saved line exactly as the takeoff lists it.
 */
export function TakeoffAddRow({
  companyId,
  projectId,
  onAdded,
}: {
  companyId: string;
  projectId: string;
  onAdded: (lineItem: GetBillOfQuantsResponse) => void;
}) {
  const [recipes, setRecipes] = useState<RecipeOption[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [query, setQuery] = useState<string>("");
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [measurement, setMeasurement] = useState<string>("");
  const [location, setLocation] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showCreateRecipe, setShowCreateRecipe] = useState<boolean>(false);

  const rowRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const measurementRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadRecipes() {
      try {
        setRecipes(await getRecipeOptions({ companyId, projectId }));
      } catch {
        // apiClient already reports the failure; the list stays empty
      } finally {
        setIsLoading(false);
      }
    }

    loadRecipes();
  }, [companyId, projectId]);

  // Matching recipes grouped by category A to Z. `flat` is the same recipes in
  // the order they appear on screen, which is what the arrow keys walk through.
  const { groups, flat } = useMemo(() => {
    const term = query.trim().toLowerCase();
    const matches = recipes.filter(
      (recipe) =>
        !term ||
        [recipe.name, recipe.description ?? "", recipe.category.name].some(
          (text) => text.toLowerCase().includes(term),
        ),
    );

    const byName = new Map<string, RecipeOption[]>();
    for (const recipe of matches) {
      const name = recipe.category.name;
      byName.set(name, [...(byName.get(name) ?? []), recipe]);
    }
    const groups: Group[] = [...byName.entries()].sort((a, b) =>
      a[0].localeCompare(b[0]),
    );
    return { groups, flat: groups.flatMap(([, items]) => items) };
  }, [recipes, query]);

  // Keep the highlighted result in view while using the arrow keys
  useEffect(() => {
    if (!isOpen) return;
    listRef.current
      ?.querySelector('[data-active="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, isOpen, flat]);

  const selected = recipes.find((recipe) => recipe.id === selectedId) ?? null;

  // null while the box is empty or not a number above zero
  const parsed = parseFloat(measurement);
  const validMeasurement = !Number.isNaN(parsed) && parsed > 0 ? parsed : null;

  function focusSoon(ref: RefObject<HTMLInputElement | null>) {
    window.setTimeout(() => ref.current?.focus(), 0);
  }

  function resetDraft() {
    setQuery("");
    setIsOpen(false);
    setActiveIndex(0);
    setSelectedId(null);
    setMeasurement("");
    setLocation("");
    setNotes("");
    setErrorMessage(null);
  }

  function selectRecipe(recipe: RecipeOption) {
    setSelectedId(recipe.id);
    setQuery("");
    setIsOpen(false);
    setErrorMessage(null);
    focusSoon(measurementRef);
  }

  function changeRecipe() {
    setSelectedId(null);
    setIsOpen(true);
    focusSoon(searchRef);
  }

  // A recipe made in the "Create recipe" form joins the list and is selected
  function recipeCreated(recipe: RecipeOption) {
    setRecipes((prev) =>
      [...prev, recipe].sort((a, b) => a.name.localeCompare(b.name)),
    );
    selectRecipe(recipe);
  }

  // `refocus` is true when the user pressed Enter, so they can type the next
  // line straight away. When the row saved because they clicked elsewhere,
  // focus must stay where they put it.
  async function commit(refocus: boolean) {
    if (!selected || validMeasurement === null || isAdding) return;

    setErrorMessage(null);
    setIsAdding(true);
    try {
      const created = await addLineItem({
        companyId,
        projectId,
        recipeId: selected.id,
        measurement: validMeasurement,
        description: location.trim(),
        notes: notes.trim() === "" ? null : notes.trim(),
      });
      onAdded(created);
      resetDraft();
      if (refocus) focusSoon(searchRef);
    } catch (error) {
      setErrorMessage(
        apiErrorMessage(error, "Couldn't add the line item. Please try again."),
      );
    } finally {
      setIsAdding(false);
    }
  }

  function handleRowBlur(e: FocusEvent<HTMLDivElement>) {
    // Focus moving between cells of this row is not leaving it
    if (rowRef.current?.contains(e.relatedTarget as Node | null)) return;

    setIsOpen(false);
    if (selected && validMeasurement !== null) commit(false);
  }

  function handleRowKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key !== "Escape") return;
    e.preventDefault();
    if (isOpen) setIsOpen(false);
    else resetDraft();
  }

  function handleSearchKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIsOpen(true);
      setActiveIndex((index) =>
        Math.min(index + 1, Math.max(flat.length - 1, 0)),
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const active = flat[activeIndex];
      if (isOpen && active) selectRecipe(active);
    }
  }

  function commitOnEnter(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key !== "Enter") return;
    e.preventDefault();
    commit(true);
  }

  return (
    <>
      <div
        ref={rowRef}
        onBlur={handleRowBlur}
        onKeyDown={handleRowKeyDown}
        className={`relative z-[8] ${gridCols} h-9 shrink-0 border-t border-l-2 border-t-[#fed7aa] border-l-[#c2410c] bg-[#fff7ed] tabular-nums`}
      >
        <div
          aria-hidden="true"
          className="flex items-center justify-center text-[17px] font-medium text-[#c2410c]"
        >
          +
        </div>

        <div className={`${addCell} gap-1.5`}>
          {selected ? (
            <button
              type="button"
              onClick={changeRecipe}
              title="Change recipe"
              className="group flex h-full w-full min-w-0 cursor-pointer items-center justify-between gap-1.5 text-left font-medium text-[#18181b]"
            >
              <span className="truncate">{selected.name}</span>
              <MdClose
                size={12}
                className="shrink-0 text-[#a1a1aa] group-hover:text-[#27272a]"
              />
            </button>
          ) : (
            <>
              <MdOutlineSearch size={14} className="shrink-0" />
              <input
                ref={searchRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                  setIsOpen(true);
                }}
                onFocus={() => setIsOpen(true)}
                onClick={() => setIsOpen(true)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search recipes…"
                aria-label="Search recipes"
                autoComplete="off"
                className={addInput}
              />
              {isOpen ? (
                <RecipeDropdown
                  groups={groups}
                  flat={flat}
                  activeIndex={activeIndex}
                  query={query}
                  isLoading={isLoading}
                  hasRecipes={recipes.length > 0}
                  listRef={listRef}
                  onHover={setActiveIndex}
                  onSelect={selectRecipe}
                  onCreate={() => {
                    setIsOpen(false);
                    setShowCreateRecipe(true);
                  }}
                />
              ) : null}
            </>
          )}
        </div>

        <div className={addCell}>
          <input
            ref={measurementRef}
            type="number"
            min="0"
            step="any"
            value={measurement}
            onChange={(e) => setMeasurement(e.target.value)}
            onKeyDown={commitOnEnter}
            placeholder="0.00"
            aria-label="Measurement"
            inputMode="decimal"
            className={`${addInput} text-right ${noSpinner}`}
          />
        </div>

        <div className={`${addCell} ${selected ? "text-[#18181b]" : ""}`}>
          {selected ? selected.unit : "Auto"}
        </div>

        <div className={addCell}>
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            onKeyDown={commitOnEnter}
            placeholder="Location"
            aria-label="Location"
            className={addInput}
          />
        </div>

        <div className={addCell}>
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            onKeyDown={commitOnEnter}
            placeholder="Notes"
            aria-label="Notes"
            className={addInput}
          />
        </div>

        <div className="flex items-center justify-end pr-2 text-[10px] whitespace-nowrap text-[#71717a]">
          {isAdding ? "Adding…" : "Enter ↵"}
        </div>
      </div>

      {errorMessage ? (
        <div className="flex h-[25px] shrink-0 items-center border-t border-[#f4f4f5] bg-white pl-[52px] text-[11px] text-[#b91c1c]">
          {errorMessage}
        </div>
      ) : null}

      {showCreateRecipe ? (
        <CreateRecipeModal
          companyId={companyId}
          projectId={projectId}
          onCreated={recipeCreated}
          onClose={() => setShowCreateRecipe(false)}
        />
      ) : null}
    </>
  );
}

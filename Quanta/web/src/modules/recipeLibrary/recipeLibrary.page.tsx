/**
 * recipeLibrary.page.tsx
 *
 * RecipeLibraryPage: the company's recipe library. Search and filter the
 * recipes, see what the selected one is made of, and create, edit, archive,
 * restore or delete recipes.
 */

import { useState, useEffect, useRef, useMemo } from "react";
import type { ReactNode } from "react";
import {
  getUserRecipeCategories,
  getRecipes,
  getRecipeClassifications,
  getRecipeCatalogue,
  createCatalogueItem,
  createCategory,
  createCostCenter,
  createRecipe,
  createBuildingClass,
  createSiteClass,
  createWindClass,
} from "@/modules/recipeLibrary/api/api";
import { SearchBar } from "@/modules/recipeLibrary/components/searchBar";
import { RecipeList } from "@/modules/recipeLibrary/components/recipeList";
import {
  EmptyRecipeDetail,
  RecipeDetailPanel,
} from "@/modules/recipeLibrary/components/recipeDetailPanel";
import type {
  BuildingClassItem,
  Category,
  CreateRecipeApi,
  Recipe,
  RecipeQuery,
  SiteClassItem,
} from "@/modules/recipeLibrary/contracts/recipeLibrary.response.contracts";
import { CreateRecipeModal } from "@/modules/recipeLibrary/components/createRecipeModal";
import { getActiveScope } from "@/common/storage/activeScope";

// TODO :: [backend] Recipes belong to a company here, so a personal workspace (no
// company) shows a message instead. Personal recipes need routes that don't
// require one.

// The "All" entry the backend puts at the top of the category list, and the id
// the backend reads as "every site class / building class"
const ALL_CATEGORIES_ID = "all";
const ALL_CLASSES_ID = "all";
const PAGE_SIZE = 10;

// The building class the library opens on, matched by name. If the user has
// none by that name, the first building class is used.
const DEFAULT_BUILDING_CLASS_NAME = "residential";

// AS 2870 order, least reactive to most, then problem sites. Site classes with
// other names go after these, alphabetically.
const SITE_CLASS_ORDER = ["a", "s", "m", "h1", "h2", "e", "p"];

// "Class H1" and "H1" both sort as "h1"
function siteClassOrder(name: string): number {
  const code = name.trim().toLowerCase().replace(/^class\s+/, "");
  const index = SITE_CLASS_ORDER.indexOf(code);
  return index === -1 ? SITE_CLASS_ORDER.length : index;
}

// Up to five page numbers around the current page: 1 2 3 4 5, or 4 5 6 7 8
function pageWindow(current: number, total: number): number[] {
  const size = 5;
  const end = Math.min(total, Math.max(1, current - 2) + size - 1);
  const start = Math.max(1, end - size + 1);
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
}

// A labelled dropdown in the list's filter bar
function FilterSelect({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <label className="flex min-w-[130px] flex-1 basis-0 flex-col gap-1">
      <span className="text-xs text-[#a8a496]">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-3 text-sm text-[#f2efe6] outline-none [color-scheme:dark] placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/20 cursor-pointer"
      >
        {children}
      </select>
    </label>
  );
}

/**
 * The company's recipe library: look a recipe up, see what it is made of, and
 * create or adjust recipes. The list on the left is narrowed by a search and
 * three dropdowns (category, site class, building class) and is paged; the
 * selected recipe is shown in full on the right with its edit, archive and
 * delete actions.
 *
 * A recipe is what goes into ONE unit of work (a 110mm brick wall, per m²).
 * From here users create new recipes, edit them, archive the ones they no
 * longer use (hidden, not lost: existing takeoffs keep working), restore
 * archived ones, and delete ones no takeoff uses.
 */
export function RecipeLibraryPage() {
  const { companyId } = getActiveScope();

  const [recipeList, setRecipeList] = useState<Recipe[]>([]);
  const [categoryList, setCategoryList] = useState<Category[]>([]);
  const [buildingClassList, setBuildingClassList] = useState<
    BuildingClassItem[]
  >([]);
  const [siteClassList, setSiteClassList] = useState<SiteClassItem[]>([]);
  const [showRecipeBuilder, setShowRecipeBuilder] = useState<boolean>(false);
  // true = showing archived recipes instead of the live ones
  const [showArchived, setShowArchived] = useState<boolean>(false);
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);

  const [buildingClassId, setBuildingClassId] =
    useState<string>(ALL_CLASSES_ID);
  const [siteClassId, setSiteClassId] = useState<string>(ALL_CLASSES_ID);
  const [selectedCategoryId, setSelectedCategoryId] =
    useState<string>(ALL_CATEGORIES_ID);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);
  // How many archived recipes the current filters would find
  const [archivedCount, setArchivedCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  // true when the last recipe request FAILED, so the list doesn't say "No matching recipes"
  const [loadError, setLoadError] = useState<boolean>(false);

  // Numbers each recipe request so a slow, older answer can't overwrite a newer
  // one (typing a search and changing a filter in quick succession)
  const latestRequest = useRef<number>(0);
  // Same idea for the category counts and the class lists, which also change
  // quickly (changing building class, switching company)
  const latestCategories = useRef<number>(0);
  const latestClassifications = useRef<number>(0);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const firstShown = totalCount === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const lastShown = Math.min(currentPage * PAGE_SIZE, totalCount);

  // The query as the page currently stands. Handlers pass only what changed.
  const currentQuery: RecipeQuery = {
    categoryId: selectedCategoryId,
    page: currentPage,
    term: searchTerm,
    archived: showArchived,
    buildingClassId,
    siteClassId,
  };

  // Until one is clicked (or if the selected one is no longer on this page),
  // the first recipe on the page is the selected one
  const selectedRecipe =
    recipeList.find((recipe) => recipe.recipeId === selectedRecipeId) ??
    recipeList[0] ??
    null;

  const hasAllCategory = categoryList.some(
    (category) => category.categoryId === ALL_CATEGORIES_ID,
  );

  const sortedSiteClasses = useMemo(
    () =>
      [...siteClassList].sort(
        (a, b) =>
          siteClassOrder(a.siteClassName) - siteClassOrder(b.siteClassName) ||
          a.siteClassName.localeCompare(b.siteClassName),
      ),
    [siteClassList],
  );

  // The calls the shared "Create recipe" form makes, bound to this company.
  // The form asks where the recipe applies, so it also gets the classes and a
  // way to add a building, site or wind class. It opens with the classes being viewed already
  // chosen (see initialBuildingClassIds below).
  // null in a personal workspace, where there is no company to build for.
  const createRecipeApi = useMemo<CreateRecipeApi<Recipe> | null>(() => {
    if (!companyId) return null;
    return {
      loadCatalogue: () => getRecipeCatalogue({ companyId }),
      createCatalogueItem: (item) => createCatalogueItem({ companyId, ...item }),
      createCategory: (name) => createCategory({ companyId, name }),
      createCostCenter: (costCenter) =>
        createCostCenter({ companyId, ...costCenter }),
      createRecipe: (recipe) => createRecipe({ companyId, ...recipe }),
      loadClasses: async () => {
        const response = await getRecipeClassifications({ companyId });
        return {
          buildingClasses: response.buildingClass.map((item) => ({
            id: item.buildingClassId,
            name: item.buildingClassName,
            description: item.buildingClassDescription,
          })),
          siteClasses: response.siteClass.map((item) => ({
            id: item.siteClassId,
            name: item.siteClassName,
            description: item.siteClassDescription,
          })),
          windClasses: response.windClass.map((item) => ({
            id: item.windClassId,
            name: item.windClassName,
            description: item.windClassDescription,
          })),
        };
      },
      createBuildingClass: async (buildingClass) => {
        const created = await createBuildingClass({ companyId, ...buildingClass });
        // so the building class dropdown shows it too
        setBuildingClassList((prev) => [...prev, created]);
        return {
          id: created.buildingClassId,
          name: created.buildingClassName,
          description: created.buildingClassDescription,
        };
      },
      createSiteClass: async (siteClass) => {
        const created = await createSiteClass({ companyId, ...siteClass });
        // so the site class dropdown shows it too
        setSiteClassList((prev) => [...prev, created]);
        return {
          id: created.siteClassId,
          name: created.siteClassName,
          description: created.siteClassDescription,
        };
      },
      createWindClass: async (windClass) => {
        const created = await createWindClass({ companyId, ...windClass });
        return {
          id: created.windClassId,
          name: created.windClassName,
          description: created.windClassDescription,
        };
      },
    };
  }, [companyId]);

  // The dropdowns' options. Returns the building class to open on.
  async function loadClassifications(): Promise<string> {
    if (!companyId) return ALL_CLASSES_ID;
    const requestId = ++latestClassifications.current;
    try {
      const response = await getRecipeClassifications({ companyId });
      // a newer request (or another company) has taken over: drop this answer
      if (requestId !== latestClassifications.current) return ALL_CLASSES_ID;
      setBuildingClassList(response.buildingClass);
      setSiteClassList(response.siteClass);

      const preferred =
        response.buildingClass.find(
          (item) =>
            item.buildingClassName.toLowerCase() === DEFAULT_BUILDING_CLASS_NAME,
        ) ?? response.buildingClass[0];
      return preferred?.buildingClassId ?? ALL_CLASSES_ID;
    } catch {
      // apiClient already reports the failure; the library opens unfiltered
      return ALL_CLASSES_ID;
    }
  }

  // Category counts follow the building class and site class being viewed
  async function loadCategories(
    classes: Pick<RecipeQuery, "buildingClassId" | "siteClassId"> = currentQuery,
  ) {
    if (!companyId) return;
    const requestId = ++latestCategories.current;
    try {
      const response = await getUserRecipeCategories({
        companyId,
        buildingClassId: classes.buildingClassId,
        siteClassId: classes.siteClassId,
      });
      if (requestId !== latestCategories.current) return;
      setCategoryList(response.categories);
    } catch {
      // apiClient already reports the failure; the category list keeps what it had
    }
  }

  async function loadRecipes(changes: Partial<RecipeQuery> = {}) {
    if (!companyId) return;
    const query = { ...currentQuery, ...changes };
    const requestId = ++latestRequest.current;
    setIsLoading(true);
    setLoadError(false);

    try {
      const response = await getRecipes({
        companyId,
        categoryId: query.categoryId,
        buildingClassId: query.buildingClassId,
        siteClassId: query.siteClassId,
        term: query.term || undefined,
        archived: query.archived,
        page: query.page,
        limit: PAGE_SIZE,
      });
      if (requestId !== latestRequest.current) return;
      setRecipeList(response.recipes);
      setTotalCount(response.totalCount);
      setArchivedCount(response.archivedCount);
    } catch {
      // apiClient also reports the failure globally
      if (requestId === latestRequest.current) setLoadError(true);
    } finally {
      if (requestId === latestRequest.current) setIsLoading(false);
    }
  }

  // Opens on the default building class, all sites, all categories
  useEffect(() => {
    let cancelled = false;

    // A different company starts from a clean slate: nothing of the previous
    // company's recipes, categories, classes or selection is kept
    setRecipeList([]);
    setCategoryList([]);
    setBuildingClassList([]);
    setSiteClassList([]);
    setSelectedRecipeId(null);
    setTotalCount(0);
    setArchivedCount(0);
    setIsLoading(true);
    setLoadError(false);

    async function openLibrary() {
      const openingClassId = await loadClassifications();
      if (cancelled) return;

      const opening = {
        categoryId: ALL_CATEGORIES_ID,
        page: 1,
        term: "",
        archived: false,
        buildingClassId: openingClassId,
        siteClassId: ALL_CLASSES_ID,
      };
      setBuildingClassId(opening.buildingClassId);
      setSiteClassId(opening.siteClassId);
      setSelectedCategoryId(opening.categoryId);
      setSearchTerm(opening.term);
      setShowArchived(opening.archived);
      setCurrentPage(opening.page);

      loadCategories(opening);
      loadRecipes(opening);
    }

    openLibrary();
    return () => {
      cancelled = true;
    };
    // Runs only when the company changes. The loaders are fresh closures on
    // that render and the request counters above drop any stale answer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companyId]);

  function handleSelectBuildingClass(id: string) {
    setBuildingClassId(id);
    setCurrentPage(1);
    loadCategories({ buildingClassId: id, siteClassId });
    loadRecipes({ buildingClassId: id, page: 1 });
  }

  function handleSelectSiteClass(id: string) {
    setSiteClassId(id);
    setCurrentPage(1);
    loadCategories({ buildingClassId, siteClassId: id });
    loadRecipes({ siteClassId: id, page: 1 });
  }

  function handleSelectCategory(categoryId: string) {
    setSelectedCategoryId(categoryId);
    setCurrentPage(1);
    loadRecipes({ categoryId, page: 1 });
  }

  function handleSearch(term: string) {
    setSearchTerm(term);
    setCurrentPage(1);
    loadRecipes({ term, page: 1 });
  }

  function goToPage(page: number) {
    if (page < 1 || page > totalPages || page === currentPage) return;
    setCurrentPage(page);
    loadRecipes({ page });
  }

  function toggleArchivedView() {
    const next = !showArchived;
    setShowArchived(next);
    setCurrentPage(1);
    loadRecipes({ archived: next, page: 1 });
  }

  // A recipe was saved from the edit form: swap it into the list
  function handleRecipeUpdated(updated: Recipe) {
    setRecipeList((prev) =>
      prev.map((recipe) =>
        recipe.recipeId === updated.recipeId ? updated : recipe,
      ),
    );
    // its category may have changed, which moves the category counts
    loadCategories();
  }

  // A recipe was archived, restored or deleted: it leaves the list being viewed.
  // Reloading the page fills the gap it leaves and corrects the archived count
  // and the class counts.
  function handleRecipeRemoved(recipeId: string) {
    setRecipeList((prev) => prev.filter((recipe) => recipe.recipeId !== recipeId));
    setTotalCount((prev) => Math.max(prev - 1, 0));
    loadCategories();
    loadClassifications();
    loadRecipes();
  }

  // A new recipe was built: start from the first page so it can be found
  function handleRecipeCreated() {
    setCurrentPage(1);
    loadCategories();
    loadClassifications();
    loadRecipes({ page: 1 });
  }

  if (!companyId) {
    return (
      <div
        className="font-['Inter',ui-sans-serif,system-ui,sans-serif] text-xs tracking-[-0.01em] flex flex-1 items-center justify-center bg-[#151515] p-4"
      >
        <p className="text-xs text-[#a8a496]">
          Select a company workspace to see its recipes.
        </p>
      </div>
    );
  }

  return (
    <div
      className="font-['Inter',ui-sans-serif,system-ui,sans-serif] text-sm tracking-[-0.01em] flex h-full min-h-0 w-full flex-col overflow-y-auto bg-[#151515] text-[#f2efe6]"
    >
      <div className="flex min-h-0 flex-1 flex-col gap-6 px-7 pb-7 pt-8">
        {/* title and the actions */}
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[26px] font-semibold leading-8 tracking-[-0.02em]">
              {showArchived ? "Archived recipes" : "Recipes"}
            </h1>
            <p className="mt-0.5 text-[#a8a496]">
              {showArchived
                ? "Recipes you archived. Restore one to use it again."
                : "Look up a recipe, see what it is made of, or build your own."}
            </p>
          </div>
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={toggleArchivedView}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[2px] font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 border border-[#2e2e2e] bg-transparent text-[#f2efe6] hover:bg-[#262626] focus-visible:ring-[#f4e0ad]/30 h-9 px-4 text-sm"
            >
              {showArchived ? "Show active" : `Show archived (${archivedCount})`}
            </button>
            <button
              type="button"
              onClick={() => setShowRecipeBuilder(true)}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[2px] font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 bg-[#f4e0ad] font-semibold text-[#1f1f1f] hover:bg-[#fff1cc] focus-visible:ring-[#f4e0ad]/40 h-9 px-4 text-sm"
            >
              + Create recipe
            </button>
          </div>
        </header>

        <div className="grid min-h-[560px] flex-1 grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4">
          {/* the list: search and dropdowns on top, rows, then the pages */}
          <section
            aria-label="Recipes"
            className="flex min-h-0 min-w-0 flex-col border border-[#2a2a2a] bg-[#1f1f1f] overflow-hidden"
          >
            <div className="flex shrink-0 flex-col gap-3 border-b border-[#2a2a2a] px-5 py-3.5">
              <SearchBar onSearch={handleSearch} />

              <div
                role="group"
                aria-label="Filter recipes"
                className="flex flex-wrap gap-2.5"
              >
                <FilterSelect
                  label="Category"
                  value={selectedCategoryId}
                  onChange={handleSelectCategory}
                >
                  {!hasAllCategory ? (
                    <option value={ALL_CATEGORIES_ID}>All categories</option>
                  ) : null}
                  {categoryList.map((category) => (
                    <option key={category.categoryId} value={category.categoryId}>
                      {category.categoryId === ALL_CATEGORIES_ID
                        ? "All categories"
                        : `${category.categoryName} (${category.numberOfRecipes})`}
                    </option>
                  ))}
                </FilterSelect>

                <FilterSelect
                  label="Site class"
                  value={siteClassId}
                  onChange={handleSelectSiteClass}
                >
                  <option value={ALL_CLASSES_ID}>Any site class</option>
                  {sortedSiteClasses.map((item) => (
                    <option
                      key={item.siteClassId}
                      value={item.siteClassId}
                      title={item.siteClassDescription || undefined}
                    >
                      {item.siteClassName}
                      {item.siteClassDescription
                        ? ` · ${item.siteClassDescription}`
                        : ""}
                    </option>
                  ))}
                </FilterSelect>

                <FilterSelect
                  label="Building class"
                  value={buildingClassId}
                  onChange={handleSelectBuildingClass}
                >
                  <option value={ALL_CLASSES_ID}>Any building class</option>
                  {buildingClassList.map((item) => (
                    <option
                      key={item.buildingClassId}
                      value={item.buildingClassId}
                      title={item.buildingClassDescription || undefined}
                    >
                      {item.buildingClassName} ({item.numberOfRecipes})
                    </option>
                  ))}
                </FilterSelect>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto">
              <RecipeList
                recipeList={recipeList}
                isLoading={isLoading}
                hasError={loadError}
                onRetry={() => loadRecipes()}
                isArchivedView={showArchived}
                selectedRecipeId={selectedRecipe?.recipeId ?? null}
                onSelectRecipe={setSelectedRecipeId}
              />
            </div>

            {totalCount > 0 ? (
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-t border-[#2a2a2a] px-5 py-2.5">
                <p className="text-[13px] tabular-nums text-[#a8a496]">
                  {firstShown} to {lastShown} of {totalCount}
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage <= 1}
                    className="h-[30px] min-w-[30px] cursor-pointer rounded-[2px] border border-[#3a3a3a] bg-transparent px-2.5 text-[13px] text-[#f2efe6] transition-colors hover:bg-[#262626] focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 focus-visible:outline-none disabled:cursor-not-allowed disabled:border-[#2a2a2a] disabled:text-[#8a8678] disabled:hover:bg-transparent"
                  >
                    Previous
                  </button>
                  {pageWindow(currentPage, totalPages).map((page) =>
                    page === currentPage ? (
                      <button
                        key={page}
                        type="button"
                        aria-current="page"
                        className="h-[30px] min-w-[30px] rounded-[2px] bg-[#f4e0ad] px-2.5 text-[13px] font-semibold text-[#1f1f1f]"
                      >
                        {page}
                      </button>
                    ) : (
                      <button
                        key={page}
                        type="button"
                        onClick={() => goToPage(page)}
                        className="h-[30px] min-w-[30px] cursor-pointer rounded-[2px] border border-[#3a3a3a] bg-transparent px-2.5 text-[13px] text-[#f2efe6] transition-colors hover:bg-[#262626] focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 focus-visible:outline-none disabled:cursor-not-allowed disabled:border-[#2a2a2a] disabled:text-[#8a8678] disabled:hover:bg-transparent"
                      >
                        {page}
                      </button>
                    ),
                  )}
                  <button
                    type="button"
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage >= totalPages}
                    className="h-[30px] min-w-[30px] cursor-pointer rounded-[2px] border border-[#3a3a3a] bg-transparent px-2.5 text-[13px] text-[#f2efe6] transition-colors hover:bg-[#262626] focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 focus-visible:outline-none disabled:cursor-not-allowed disabled:border-[#2a2a2a] disabled:text-[#8a8678] disabled:hover:bg-transparent"
                  >
                    Next
                  </button>
                </div>
              </div>
            ) : null}
          </section>

          {selectedRecipe ? (
            <RecipeDetailPanel
              key={selectedRecipe.recipeId}
              recipe={selectedRecipe}
              companyId={companyId}
              categories={categoryList}
              isArchivedView={showArchived}
              onUpdated={handleRecipeUpdated}
              onRemoved={handleRecipeRemoved}
            />
          ) : (
            <EmptyRecipeDetail />
          )}
        </div>
      </div>

      {showRecipeBuilder && createRecipeApi ? (
        <CreateRecipeModal
          api={createRecipeApi}
          onCreated={handleRecipeCreated}
          onClose={() => setShowRecipeBuilder(false)}
          initialBuildingClassIds={
            buildingClassId === ALL_CLASSES_ID ? [] : [buildingClassId]
          }
          initialSiteClassIds={siteClassId === ALL_CLASSES_ID ? [] : [siteClassId]}
        />
      ) : null}
    </div>
  );
}
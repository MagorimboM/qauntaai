import { useState, useEffect, useRef, useMemo } from "react";
import { MdOutlineArrowRightAlt, MdAdd } from "react-icons/md";
import {
  getUserRecipeCategories,
  getRecipes,
  getRecipeClassifications,
  getRecipeCatalogue,
  createCatalogueItem,
  createCategory,
  createRecipe,
  createBuildingClass,
  createSiteClass,
} from "@/modules/recipeLibrary/api/api";
import { SearchBar } from "@/modules/recipeLibrary/components/searchBar";
import { RecipeCategoryList } from "@/modules/recipeLibrary/components/recipeCategory";
import { RecipeList } from "@/modules/recipeLibrary/components/recipeList";
import {
  EmptyRecipeDetail,
  RecipeDetailPanel,
} from "@/modules/recipeLibrary/components/recipeDetailPanel";
import type {
  BuildingClassItem,
  Category,
  Recipe,
  SiteClassItem,
} from "@/modules/recipeLibrary/contracts/recipeLibrary.response.contracts";
import { CreateRecipeModal } from "@/modules/recipeLibrary/components/createRecipeModal";
import type { CreateRecipeApi } from "@/modules/recipeLibrary/contracts/createRecipe.types";
import { BuildingClassSelector } from "@/modules/recipeLibrary/components/buildingClassSelector";
import { SiteClassBar } from "@/modules/recipeLibrary/components/siteClassBar";
import {
  fontClass,
  panelClass,
  panelTitleClass,
  primaryButton,
  secondaryButton,
} from "@/modules/recipeLibrary/components/recipeLibrary.styles";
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

// Everything that decides which recipes the middle column shows
type RecipeQuery = {
  categoryId: string;
  page: number;
  term: string;
  archived: boolean;
  buildingClassId: string;
  siteClassId: string;
};

/**
 * The company's recipe library: a building class and a site class to narrow
 * by, then three columns: categories, the recipes in the chosen category
 * (searchable and paged), and the selected recipe in full with its edit,
 * archive and delete actions.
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
  // one (typing a search and clicking a category in quick succession)
  const latestRequest = useRef<number>(0);
  // Same idea for the category counts and the class lists, which also change
  // quickly (clicking through building classes, switching company)
  const latestCategories = useRef<number>(0);
  const latestClassifications = useRef<number>(0);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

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

  const selectedCategoryName =
    categoryList.find((category) => category.categoryId === selectedCategoryId)
      ?.categoryName ?? "All Categories";

  const buildingClassName =
    buildingClassList.find((item) => item.buildingClassId === buildingClassId)
      ?.buildingClassName ?? "All buildings";
  const siteClassName =
    siteClassList.find((item) => item.siteClassId === siteClassId)
      ?.siteClassName ?? "All sites";

  // Live recipes per building class, for the counts on the selector
  const buildingClassCounts = useMemo(
    () =>
      Object.fromEntries(
        buildingClassList.map((item) => [
          item.buildingClassId,
          Number(item.numberOfRecipes),
        ]),
      ),
    [buildingClassList],
  );

  // The calls the shared "Create recipe" form makes, bound to this company.
  // The form asks where the recipe applies, so it also gets the classes and a
  // way to add a site class. It opens with the classes being viewed already
  // chosen (see initialBuildingClassIds below).
  // null in a personal workspace, where there is no company to build for.
  const createRecipeApi = useMemo<CreateRecipeApi<Recipe> | null>(() => {
    if (!companyId) return null;
    return {
      loadCatalogue: () => getRecipeCatalogue({ companyId }),
      createCatalogueItem: (item) => createCatalogueItem({ companyId, ...item }),
      createCategory: (name) => createCategory({ companyId, name }),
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
        };
      },
      createBuildingClass: async (buildingClass) => {
        const created = await createBuildingClass({ companyId, ...buildingClass });
        // so the building class tiles at the top show it too
        setBuildingClassList((prev) => [...prev, created]);
        return {
          id: created.buildingClassId,
          name: created.buildingClassName,
          description: created.buildingClassDescription,
        };
      },
      createSiteClass: async (siteClass) => {
        const created = await createSiteClass({ companyId, ...siteClass });
        // so the site class strip at the top shows it too
        setSiteClassList((prev) => [...prev, created]);
        return {
          id: created.siteClassId,
          name: created.siteClassName,
          description: created.siteClassDescription,
        };
      },
    };
  }, [companyId]);

  // The selectors' options. Returns the building class to open on.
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
    if (page < 1 || page > totalPages) return;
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
        className={`${fontClass} flex flex-1 items-center justify-center bg-[#f5f5f6] p-4`}
      >
        <p className="text-xs text-[#71717a]">
          Select a company workspace to see its recipes.
        </p>
      </div>
    );
  }

  return (
    <div
      className={`${fontClass} flex h-full min-h-0 w-full flex-col overflow-y-auto bg-[#f5f5f6] text-[#27272a]`}
    >
      {/* 48px top bar: title, search, actions */}
      <header className="sticky top-0 z-20 flex h-12 shrink-0 items-center gap-3 border-b border-[#e4e4e7] bg-white/80 px-[18px] backdrop-blur-md">
        <h1 className="w-40 shrink-0 text-sm font-semibold text-[#18181b]">
          {showArchived ? "Archived recipes" : "Recipe library"}
        </h1>

        <div className="mx-auto w-full max-w-md">
          <SearchBar onSearch={handleSearch} />
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2">
          <button
            type="button"
            onClick={toggleArchivedView}
            className={secondaryButton}
          >
            {showArchived ? "Show active" : `Show archived (${archivedCount})`}
          </button>
          <button
            type="button"
            onClick={() => setShowRecipeBuilder(true)}
            className={primaryButton}
          >
            <MdAdd size={14} /> Create recipe
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-3.5 px-[18px] py-3.5">
        {/* Step 1 and 2: building class, then site class, in one panel */}
        {buildingClassList.length > 0 || siteClassList.length > 0 ? (
          <section className={`${panelClass} shrink-0`}>
            <div className={panelTitleClass}>
              <span>Scope</span>
              <span className="font-normal text-[#71717a]">
                Narrows the categories and recipes below
              </span>
            </div>
            <div className="divide-y divide-[#f0f0f1]">
              <BuildingClassSelector
                options={buildingClassList}
                counts={buildingClassCounts}
                selectedId={buildingClassId}
                onSelect={handleSelectBuildingClass}
              />
              <SiteClassBar
                options={siteClassList}
                allId={ALL_CLASSES_ID}
                selectedId={siteClassId}
                onSelect={handleSelectSiteClass}
              />
            </div>
          </section>
        ) : null}

        {/* Three columns (22% / 43% / 35%): categories, results, selected recipe.
            The page scrolls if the screen is too short for all three rows. */}
        <section className="grid min-h-[480px] flex-1 grid-cols-[minmax(0,22fr)_minmax(0,43fr)_minmax(0,35fr)] gap-3.5">
          <RecipeCategoryList
            categoryList={categoryList}
            selectedCategoryId={selectedCategoryId}
            isArchivedView={showArchived}
            buildingClassName={buildingClassName}
            siteClassName={siteClassName}
            onSelectCategory={handleSelectCategory}
          />

          <section className={`${panelClass} overflow-hidden`}>
            <div className={panelTitleClass}>
              <span className="truncate">{selectedCategoryName}</span>
              <span className="shrink-0 font-normal tabular-nums text-[#71717a]">
                {totalCount} recipe{totalCount === 1 ? "" : "s"}
              </span>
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
              <div className="flex h-10 shrink-0 items-center justify-between border-t border-[#e4e4e7] bg-[#fafafa] px-3">
                <p className="text-[11px] tabular-nums text-[#71717a]">
                  Page {currentPage} of {totalPages}
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage <= 1}
                    className={`${secondaryButton} h-7`}
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage >= totalPages}
                    className={`${secondaryButton} h-7`}
                  >
                    Next <MdOutlineArrowRightAlt size={14} />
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
        </section>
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
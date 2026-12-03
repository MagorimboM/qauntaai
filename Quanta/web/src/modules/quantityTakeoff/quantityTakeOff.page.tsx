import { useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router";
import {
  getProjectBillOfQuantities,
  updateLineItems,
  updateProjectStatus,
  deleteLineItems,
  deleteProjectBillOfQuantities,
} from "@/modules/quantityTakeoff/api/api";
import type { GetBillOfQuantsResponse } from "@/modules/quantityTakeoff/contracts/quantityTakeOff.response";
import {
  LineItem,
  type LineItemPatch,
} from "@/modules/quantityTakeoff/components/lineItem";
import { ConfirmDeletionModal } from "@/modules/quantityTakeoff/components/confirmDeletion";
import { PreviewQuantitiesModal } from "@/modules/quantityTakeoff/components/previewQuantities.modal";
import { TakeoffAddRow } from "@/modules/quantityTakeoff/components/takeoffAddRow";
import { formatQuantity } from "@/modules/quantityTakeoff/components/takeOff.utils";
import {
  dangerIconButton,
  floatingShadow,
  gridCols,
  headCell,
  iconButton,
  primaryButton,
} from "@/modules/quantityTakeoff/components/takeoff.grid.styles";
import { LoadingModal } from "@/common/components/loadingModal";
import { getActiveScope } from "@/common/storage/activeScope";
import {
  MdChevronRight,
  MdOutlinePreview,
  MdOutlineRestartAlt,
  MdOutlineSave,
  MdOutlineSearch,
  MdOutlineUploadFile,
} from "react-icons/md";
import { FiFolder } from "react-icons/fi";
import { AiAssistant } from "@/modules/aiAssistant/AiAssistant";
import { UploadModalComp } from "@/modules/projects/components/uploadModalComp";
import { FileModalComp } from "@/modules/projects/components/fileModalComp";

// TODO :: [backend] The breadcrumb shows no project name because the takeoff
// endpoint doesn't return one. Add it to the response and show it between
// "Projects" and "Quantity takeoff".
// TODO :: [backend] Zones and pricing aren't in the takeoff data yet, so the
// design's "Zone" selector and dollar totals aren't shown.
// TODO :: [backend] Recipes have no code (e.g. MAS-014) and the line items
// carry no recipe description, so those columns from the design are left out.

const NO_RECIPE_GROUP = "No recipe";

type SheetView = "category" | "all";

type AddedNotice = { id: string; name: string; detail: string };

const tabBase = "relative cursor-pointer px-0.5 text-xs";
const tabActive =
  "font-medium text-[#18181b] after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-[#c2410c] after:content-['']";

/**
 * The quantity takeoff of one project: the heart of the product.
 *
 * One spreadsheet-style grid. Lines are grouped by their recipe's category (or
 * listed flat), and the last row of the grid adds a new line: search a recipe,
 * type the measurement, press Enter (or just move away and it saves itself).
 *
 * Each line applies a recipe to ONE measurement (for example the brick wall
 * recipe to 114.2 m²). Open a row to see every material, labour and overhead
 * quantity that measurement works out to.
 *
 * Edits to existing lines live in the browser until Save, so filtering never
 * loses them. Complete takeoff saves anything unsaved, then marks the project
 * complete. New lines are saved on the server the moment they are added.
 *
 * The project's documents (view and upload) and the AI assistant also live
 * here: they act on one project, and this page is always about exactly one.
 */
export function BillOfQuantsPage() {
  const { companyId, projectId } = getActiveScope();

  // A takeoff belongs to a project; without one there is nothing to show
  if (!companyId || !projectId) {
    return <Navigate to="/projects" replace />;
  }

  return <TakeoffEditor companyId={companyId} projectId={projectId} />;
}

function TakeoffEditor({
  companyId,
  projectId,
}: {
  companyId: string;
  projectId: string;
}) {
  const navigate = useNavigate();
  const [lineItems, setLineItems] = useState<GetBillOfQuantsResponse[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);
  // ids of the line items the user is about to delete (null = no dialog open)
  const [idsToDelete, setIdsToDelete] = useState<string[] | null>(null);
  const [showStartAfresh, setShowStartAfresh] = useState<boolean>(false);
  const [showPreview, setShowPreview] = useState<boolean>(false);
  const [showUploadModal, setShowUploadModal] = useState<boolean>(false);
  const [showDocuments, setShowDocuments] = useState<boolean>(false);
  // text of the "please wait" overlay while saving or completing (null = hidden)
  const [busyMessage, setBusyMessage] = useState<string | null>(null);

  // Grid display only: nothing here is saved
  const [view, setView] = useState<SheetView>("category");
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(
    () => new Set(),
  );
  // The line that was just added: its row flashes and the toast offers Undo
  const [added, setAdded] = useState<AddedNotice | null>(null);

  useEffect(() => {
    async function loadLineItems() {
      try {
        setLineItems(await getProjectBillOfQuantities({ companyId, projectId }));
      } catch {
        // apiClient already records the failure in global error state
      } finally {
        setIsLoading(false);
      }
    }

    loadLineItems();
  }, [companyId, projectId]);

  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => setAdded(null), 4200);
    return () => window.clearTimeout(timer);
  }, [added]);

  // Filtering in the browser (not by re-fetching) means unsaved edits are
  // never wiped by it.
  const visibleItems = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return lineItems;

    return lineItems.filter((item) =>
      [
        item.description,
        item.notes ?? "",
        item.recipe?.name ?? "",
        item.recipe?.category.name ?? "",
      ].some((text) => text.toLowerCase().includes(term)),
    );
  }, [lineItems, searchTerm]);

  // The visible lines grouped by their recipe's category, A to Z
  const groups = useMemo(() => {
    const byName = new Map<string, GetBillOfQuantsResponse[]>();
    for (const item of visibleItems) {
      const name = item.recipe?.category.name ?? NO_RECIPE_GROUP;
      byName.set(name, [...(byName.get(name) ?? []), item]);
    }
    return [...byName.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [visibleItems]);

  function toggleGroup(name: string) {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  }

  function updateLineItemFields(id: string, patch: LineItemPatch) {
    setLineItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
    setHasUnsavedChanges(true);
  }

  // Returns whether the save worked, so "Complete takeoff" knows whether to go on
  async function saveBillOfQuants(): Promise<boolean> {
    setBusyMessage("Saving items");
    try {
      await updateLineItems({
        companyId,
        projectId,
        lineItems: lineItems.map(({ id, description, measurement, notes }) => ({
          id,
          description,
          measurement,
          notes,
        })),
      });
      setHasUnsavedChanges(false);
      return true;
    } catch {
      // apiClient already records the failure; edits stay on screen, unsaved
      return false;
    } finally {
      setBusyMessage(null);
    }
  }

  // Anything not yet saved would be missing from the completed record, so
  // unsaved edits are saved first. Once complete, the project shows as
  // Completed on the projects list, so the user goes back there.
  async function completeTakeOff() {
    if (hasUnsavedChanges && !(await saveBillOfQuants())) return;

    setBusyMessage("Completing takeoff");
    try {
      await updateProjectStatus({ companyId, projectId, completed: true });
      navigate("/projects");
    } catch {
      // apiClient already records the failure; the takeoff stays open
    } finally {
      setBusyMessage(null);
    }
  }

  // Run by the confirm dialog. Throwing keeps the dialog open with an error.
  async function deleteSelectedLineItems(ids: string[]) {
    const deleted = await deleteLineItems({
      companyId,
      projectId,
      lineItemIds: ids,
    });
    if (deleted.length === 0) throw new Error("No line items were deleted");

    const deletedIds = new Set(deleted.map((item) => item.id));
    setLineItems((prev) => prev.filter((item) => !deletedIds.has(item.id)));
  }

  // The add row has already saved the new line on the server, so it is shown
  // as it is and doesn't count as an unsaved change. Any filter or collapsed
  // category that would hide it is cleared so the user sees it land.
  function appendLineItem(lineItem: GetBillOfQuantsResponse) {
    const groupName = lineItem.recipe?.category.name ?? NO_RECIPE_GROUP;
    setLineItems((prev) => [...prev, lineItem]);
    setSearchTerm("");
    setCollapsedGroups((prev) => {
      if (!prev.has(groupName)) return prev;
      const next = new Set(prev);
      next.delete(groupName);
      return next;
    });
    setAdded({
      id: lineItem.id,
      name: lineItem.recipe?.name ?? "Line item",
      detail: `${formatQuantity(lineItem.measurement, lineItem.unit)} ${lineItem.unit}`,
    });
  }

  // The toast's Undo removes the line that was just added
  async function undoAdd() {
    if (!added) return;
    try {
      const deleted = await deleteLineItems({
        companyId,
        projectId,
        lineItemIds: [added.id],
      });
      const deletedIds = new Set(deleted.map((item) => item.id));
      setLineItems((prev) => prev.filter((item) => !deletedIds.has(item.id)));
      setAdded(null);
    } catch {
      // apiClient already records the failure; the line stays
    }
  }

  async function clearTakeoff() {
    const response = await deleteProjectBillOfQuantities({
      companyId,
      projectId,
    });
    if (response.deletedItems === 0) throw new Error("Nothing was deleted");

    setLineItems([]);
    setHasUnsavedChanges(false);
  }

  function renderRows() {
    const message = "px-3 py-10 text-center text-[#71717a]";
    if (isLoading) return <p className={message}>Loading line items…</p>;
    if (lineItems.length === 0) {
      return (
        <p className={message}>
          No line items yet. Search a recipe in the row below, type a
          measurement and press Enter.
        </p>
      );
    }
    if (visibleItems.length === 0) {
      return <p className={message}>No line items match “{searchTerm}”.</p>;
    }

    // Numbers run down the screen in the order the rows are shown
    let rowNumber = 0;
    const renderItem = (item: GetBillOfQuantsResponse) => {
      rowNumber += 1;
      return (
        <LineItem
          key={item.id}
          takeOffLineItem={item}
          rowNumber={rowNumber}
          isNew={added?.id === item.id}
          onUpdate={updateLineItemFields}
          onDelete={(id) => setIdsToDelete([id])}
        />
      );
    };

    if (view === "all") return visibleItems.map(renderItem);

    return groups.map(([name, items]) => {
      const isOpen = !collapsedGroups.has(name);
      return (
        <div key={name}>
          <button
            type="button"
            onClick={() => toggleGroup(name)}
            aria-expanded={isOpen}
            className="flex h-[30px] w-full cursor-pointer items-center border-b border-[#e4e4e7] bg-[#f5f5f6] px-2.5 text-left text-xs font-semibold text-[#27272a]"
          >
            <MdChevronRight
              size={14}
              className={`mr-1.5 transition-transform ${isOpen ? "rotate-90" : ""}`}
            />
            <span>{name}</span>
            <span className="ml-1 font-normal text-[#71717a]">
              · {items.length}
            </span>
          </button>
          {isOpen ? items.map(renderItem) : null}
        </div>
      );
    });
  }

  const count = lineItems.length;

  return (
    <div className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-[#f5f5f6] font-['Inter',ui-sans-serif,system-ui,sans-serif] text-xs tracking-[-0.01em] text-[#18181b]">
      {/* Top bar */}
      <header className="relative z-20 flex h-12 shrink-0 items-center justify-between border-b border-[#e4e4e7] bg-white/80 px-[18px] backdrop-blur-md">
        <div className="flex items-center gap-2 whitespace-nowrap text-[#71717a]">
          {/* place icon here bruv */}
          <span className="mr-1 size-[18px] rounded-[5px] bg-[#27272a]" />
          <button
            type="button"
            onClick={() => navigate("/projects")}
            className="cursor-pointer hover:text-[#18181b]"
          >
            Projects
          </button>
          <span className="text-[#d4d4d8]">/</span>
          <strong className="font-medium text-[#18181b]">Quantity takeoff</strong>
        </div>

        <div className="flex items-center gap-3.5">
          <span className="tabular-nums text-[#71717a]">
            {count} item{count === 1 ? "" : "s"}
            {hasUnsavedChanges ? " · Unsaved changes" : ""}
          </span>
          <div className="flex items-center gap-0.5 border-l border-[#e4e4e7] pl-2">
            <button
              type="button"
              title="View project documents"
              aria-label="View project documents"
              onClick={() => setShowDocuments(true)}
              className={iconButton}
            >
              <FiFolder size={16} />
            </button>
            <button
              type="button"
              title="Upload project files"
              aria-label="Upload project files"
              onClick={() => setShowUploadModal(true)}
              className={iconButton}
            >
              <MdOutlineUploadFile size={16} />
            </button>
            <button
              type="button"
              title="Preview quantities"
              aria-label="Preview quantities"
              disabled={count === 0}
              onClick={() => setShowPreview(true)}
              className={iconButton}
            >
              <MdOutlinePreview size={16} />
            </button>
            <button
              type="button"
              title="Save"
              aria-label="Save"
              disabled={count === 0}
              onClick={() => saveBillOfQuants()}
              className={iconButton}
            >
              <MdOutlineSave size={16} />
            </button>
            <button
              type="button"
              title="Start afresh"
              aria-label="Start afresh"
              disabled={count === 0}
              onClick={() => setShowStartAfresh(true)}
              className={dangerIconButton}
            >
              <MdOutlineRestartAlt size={16} />
            </button>
          </div>
          <button
            type="button"
            disabled={count === 0}
            onClick={() => completeTakeOff()}
            className={primaryButton}
          >
            Complete takeoff
          </button>
        </div>
      </header>

      {/* Toolbar */}
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-[#e4e4e7] bg-white px-[18px]">
        <div className="flex h-full items-center gap-[22px]">
          <div className="flex h-full items-stretch gap-[18px]">
            <button
              type="button"
              onClick={() => setView("category")}
              className={`${tabBase} ${view === "category" ? tabActive : "text-[#71717a]"}`}
            >
              By category
            </button>
            <button
              type="button"
              onClick={() => setView("all")}
              className={`${tabBase} ${view === "all" ? tabActive : "text-[#71717a]"}`}
            >
              All items
            </button>
          </div>
          <label className="flex h-7 w-[214px] items-center gap-[7px] rounded-lg border border-[#d4d4d8] bg-white px-[7px] text-[#a1a1aa] transition focus-within:border-[#c2410c] focus-within:ring-2 focus-within:ring-[#c2410c]/10">
            <MdOutlineSearch size={14} />
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              type="text"
              placeholder="Filter line items"
              aria-label="Filter line items"
              className="min-w-0 flex-1 bg-transparent text-[#18181b] outline-0 placeholder:text-[#a1a1aa]"
            />
          </label>
        </div>

        {view === "category" ? (
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setCollapsedGroups(new Set(groups.map(([n]) => n)))}
              className="cursor-pointer px-0.5 py-1 text-[#71717a] hover:text-[#18181b]"
            >
              Collapse all
            </button>
            <span className="h-3 w-px bg-[#e4e4e7]" />
            <button
              type="button"
              onClick={() => setCollapsedGroups(new Set())}
              className="cursor-pointer px-0.5 py-1 text-[#71717a] hover:text-[#18181b]"
            >
              Expand all
            </button>
          </div>
        ) : null}
      </div>

      {/* The grid */}
      <section className="relative flex min-h-0 flex-1 flex-col px-[18px] pt-3.5 pb-[18px]">
        <div className="relative flex min-h-0 flex-1 flex-col rounded-xl border border-[#d4d4d8] bg-white">
          <div
            className={`${gridCols} z-[3] h-8 shrink-0 rounded-t-xl border-b border-[#d4d4d8] bg-[#f5f5f6] text-[11px] font-medium text-[#52525b]`}
          >
            <div className={`${headCell} justify-center`}>#</div>
            <div className={headCell}>Recipe</div>
            <div className={`${headCell} justify-end`}>Measurement</div>
            <div className={headCell}>Unit</div>
            <div className={headCell}>Location</div>
            <div className={headCell}>Notes</div>
            <div />
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-color:#d4d4d8_transparent] [scrollbar-width:thin]">
            {renderRows()}
          </div>

          <TakeoffAddRow
            companyId={companyId}
            projectId={projectId}
            onAdded={appendLineItem}
          />

          <footer className="flex h-[30px] shrink-0 items-center justify-between rounded-b-xl border-t border-[#e4e4e7] bg-white px-3 text-[11px] tabular-nums text-[#71717a]">
            <span>
              {count} line item{count === 1 ? "" : "s"}
            </span>
            <span>Enter adds the line · Esc clears the row</span>
          </footer>
        </div>

        {added ? (
          <div
            role="status"
            className={`absolute bottom-2.5 left-1/2 z-20 flex h-[38px] -translate-x-1/2 items-center gap-[9px] rounded-xl border border-[#e4e4e7] bg-white/90 pr-[9px] pl-3 backdrop-blur-md transition duration-200 starting:translate-y-1 starting:opacity-0 ${floatingShadow}`}
          >
            <span className="grid size-[18px] place-items-center rounded-full border border-[#d4d4d8] text-[10px] text-[#52525b]">
              ✓
            </span>
            <span className="font-semibold">Line added</span>
            <span className="pl-[3px] text-[#71717a]">
              {added.name} · {added.detail}
            </span>
            <button
              type="button"
              onClick={() => undoAdd()}
              className="ml-1 h-[26px] cursor-pointer border-l border-[#e4e4e7] px-2 font-medium text-[#52525b] hover:text-[#18181b]"
            >
              Undo
            </button>
          </div>
        ) : null}
      </section>

      {idsToDelete ? (
        <ConfirmDeletionModal
          header="Delete line item"
          message="Are you sure you want to delete this line item? This action cannot be reversed."
          onConfirm={() => deleteSelectedLineItems(idsToDelete)}
          onClose={() => setIdsToDelete(null)}
        />
      ) : null}

      {showStartAfresh ? (
        <ConfirmDeletionModal
          header="Start project afresh"
          message="Are you sure you want to restart the project? All takeoff will be deleted and this action cannot be reversed."
          onConfirm={clearTakeoff}
          onClose={() => setShowStartAfresh(false)}
        />
      ) : null}

      {showPreview ? (
        <PreviewQuantitiesModal
          lineItems={lineItems}
          onClose={() => setShowPreview(false)}
        />
      ) : null}

      {showUploadModal ? (
        <UploadModalComp
          companyId={companyId}
          projectId={projectId}
          closeModal={() => setShowUploadModal(false)}
        />
      ) : null}

      <FileModalComp
        open={showDocuments}
        companyId={companyId}
        projectId={projectId}
        onClose={() => setShowDocuments(false)}
      />

      <AiAssistant />

      <LoadingModal
        show={busyMessage !== null}
        message={busyMessage ?? ""}
      />
    </div>
  );
}
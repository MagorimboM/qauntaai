/**
 * billOfQuants.page.tsx
 *
 * BillOfQuantsPage: the quantity takeoff page of one project. A spreadsheet-
 * style grid of line items grouped by recipe category, with a row at the
 * bottom for adding lines, an overall summary view, search, save, "Start
 * afresh", "Mark as completed", the PDF download, and the project's document
 * and AI assistant tools.
 */

import { useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router";
import {
  getProjectBillOfQuantities,
  updateLineItems,
  updateProjectStatus,
  deleteLineItems,
  deleteProjectBillOfQuantities,
  getPdfCreationBillOfQuants,
} from "@/modules/quantityTakeoff/api/api";
import type {
  AddedNotice,
  GetBillOfQuantsResponse,
  LineItemPatch,
  PageView,
  ProjectInfo,
  billOfQuantsPDFCreationResponse,
  billOfQuantsPdfItemsResponse,
  PDFProjectDetailsResponse
} from "@/modules/quantityTakeoff/contracts/quantityTakeOff.response";
import { LineItem } from "@/modules/quantityTakeoff/components/lineItem";
import { ConfirmDeletionModal } from "@/modules/quantityTakeoff/components/confirmDeletion";
import { TakeoffAddRow } from "@/modules/quantityTakeoff/components/takeoffAddRow";
import { TakeoffSummary } from "@/modules/quantityTakeoff/components/takeOffSummary";
import { formatQuantity } from "@/modules/quantityTakeoff/components/takeOff.utils";
import { BillOfQuantitiesPdf } from "@/modules/quantityTakeoff/components/billOfQuantities.pdf";
import { LoadingModal } from "@/common/components/loadingModal";
import { getActiveScope } from "@/common/storage/activeScope";
import {
  MdCheckCircleOutline,
  MdChevronRight,
  MdOutlineSave,
  MdOutlineUploadFile,
  MdOutlineVisibility,
} from "react-icons/md";
import { FiFolder } from "react-icons/fi";
import { AiAssistant } from "@/modules/aiAssistant/AiAssistant";
import { UploadModalComp } from "@/modules/projects/components/uploadModalComp";
import { FileModalComp } from "@/modules/projects/components/fileModalComp";

// TODO :: [backend] The header row (client | building class | site class | wind
// class | address) needs these fields on the takeoff response, or on a project
// endpoint the page can call. Until then they are null and the field's name
// shows dimmed in their place. When
// they arrive, fill `projectInfo` below from the response and drop NO_PROJECT_INFO.
// TODO :: [feature] "Download PDF": nothing builds the bill of quantities PDF
// yet, so the button is disabled. Wire its onClick once an export exists.
// TODO :: [feature] "Document contents": nothing reads the uploaded documents'
// text for the user yet, so the button is disabled. Wire it up once it exists.
// TODO :: [backend] Zones and pricing aren't in the takeoff data yet, so the
// design's "Zone" selector and dollar totals aren't shown.

const NO_PROJECT_INFO: ProjectInfo = {
  clientName: null,
  buildingClass: null,
  siteClass: null,
  windClass: null,
  address: null,
};

const NO_RECIPE_GROUP = "No recipe";

/**
 * The quantity takeoff of one project: the heart of the product.
 *
 * One spreadsheet-style grid. Lines are grouped by their recipe's category, and
 * the last row of the grid adds a new line: search a recipe, type the
 * measurement, press Enter (or just move away and it saves itself).
 *
 * Each line applies a recipe to ONE measurement (for example the brick wall
 * recipe to 114.2 m²). Open a row to see every material, labour and overhead
 * quantity that measurement works out to. "Overall summary" adds those
 * quantities up across the whole takeoff.
 *
 * Edits to existing lines live in the browser until Save, so filtering never
 * loses them. Mark as completed saves anything unsaved, then marks the project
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
  const [showUploadModal, setShowUploadModal] = useState<boolean>(false);
  const [showDocuments, setShowDocuments] = useState<boolean>(false);
  // text of the "please wait" overlay while saving or completing (null = hidden)
  const [busyMessage, setBusyMessage] = useState<string | null>(null);
  const [billOfQuants, setBillOfQuants] =
    useState<billOfQuantsPdfItemsResponse>([]);
  const [projectDetails, setProjectDetails] = useState<PDFProjectDetailsResponse>({
    companyAddress: "",
    clientName: "",
    companyCountry: "",
    companyState: "",
    companyPostCode: "",
    companyName: "",
    projectAddress: "",
    projectCity: "",
    projectName: "",
    projectPostCode: "",
    projectState: "",
    projectType: "",
    siteClassName: "",
    windClassName: "",
    buildingClassName: "",
  });

  // Display only: nothing here is saved
  const [view, setView] = useState<PageView>("items");
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(
    () => new Set(),
  );
  // The line that was just added: its row flashes and the toast offers Undo
  const [added, setAdded] = useState<AddedNotice | null>(null);

  const projectInfo: ProjectInfo = NO_PROJECT_INFO;
  useEffect(() => {
    async function fetchBillOfQuants() {
      if (projectId == null || companyId == null) {
        // do nothing;
        return;
      }
      const response: billOfQuantsPDFCreationResponse =
        await getPdfCreationBillOfQuants({
          projectId: projectId,
          companyId: companyId,
        });

      if (response != undefined) {
        setBillOfQuants(response.billOfQuants);
        setProjectDetails(response.projectDetails);
      }
    }

    fetchBillOfQuants();
  }, [lineItems]);

  useEffect(() => {
    async function loadLineItems() {
      try {
        await getPdfCreationBillOfQuants({ companyId, projectId });
        setLineItems(
          await getProjectBillOfQuantities({ companyId, projectId }),
        );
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

  // Returns whether the save worked, so "Mark as completed" knows whether to go on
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
    setView("items");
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
    if (isLoading)
      return (
        <p className="px-3 py-10 text-center text-[#a8a496]">
          Loading line items…
        </p>
      );
    if (lineItems.length === 0) {
      return (
        <p className="px-3 py-10 text-center text-[#a8a496]">
          No line items yet. Search a recipe in the row below, type a
          measurement and press Enter.
        </p>
      );
    }
    if (visibleItems.length === 0) {
      return (
        <p className="px-3 py-10 text-center text-[#a8a496]">
          No line items match “{searchTerm}”.
        </p>
      );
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

    return groups.map(([name, items]) => {
      const isOpen = !collapsedGroups.has(name);
      return (
        <div key={name}>
          <button
            type="button"
            onClick={() => toggleGroup(name)}
            aria-expanded={isOpen}
            className="flex h-10 w-full cursor-pointer items-center gap-2.5 border-y border-[#2a2a2a] bg-[#151515] px-5 text-left transition-colors hover:bg-[#1b1b1b]"
          >
            <MdChevronRight
              size={16}
              className={`text-[#a8a496] transition-transform ${isOpen ? "rotate-90" : ""}`}
            />
            <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#f2efe6]">
              {name}
            </span>
            <span className="text-[13px] text-[#a8a496]">
              {items.length} line item{items.length === 1 ? "" : "s"}
            </span>
          </button>
          {isOpen ? items.map(renderItem) : null}
        </div>
      );
    });
  }

  const count = lineItems.length;
  // The design's order. Where the backend sends nothing yet, the field's own
  // name stands in (dimmed) so the row keeps its shape.
  const infoValues: { value: string | null; placeholder: string }[] = [
    { value: projectInfo.clientName, placeholder: "Client name" },
    { value: projectInfo.buildingClass, placeholder: "Building class" },
    {
      value: projectInfo.siteClass
        ? `Site class ${projectInfo.siteClass}`
        : null,
      placeholder: "Site class",
    },
    {
      value: projectInfo.windClass
        ? `Wind class ${projectInfo.windClass}`
        : null,
      placeholder: "Wind class",
    },
    { value: projectInfo.address, placeholder: "Address" },
  ];

  return (
    <div className="font-['Inter',ui-sans-serif,system-ui,sans-serif] tracking-[-0.01em] flex h-full min-h-0 w-full flex-col overflow-y-auto bg-[#151515] text-sm text-[#f2efe6]">
      <div className="flex min-h-0 flex-1 flex-col gap-6 px-7 pb-7 pt-8">
        {/* Title, the project's details and the actions */}
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[26px] font-semibold leading-8 tracking-[-0.02em]">
              Quantity takeoff
            </h1>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 font-medium">
              {infoValues.map(({ value, placeholder }, index) => (
                <span key={placeholder} className="flex items-center gap-3">
                  {index > 0 ? (
                    <span aria-hidden="true" className="text-[#3a3a3a]">
                      |
                    </span>
                  ) : null}
                  <span className={value ? "" : "font-normal text-[#8a8678]"}>
                    {value ?? placeholder}
                  </span>
                </span>
              ))}
            </p>
          </div>

          <div
            role="toolbar"
            aria-label="Takeoff actions"
            className="flex flex-wrap items-center justify-end gap-2"
          >
            <button
              type="button"
              onClick={() => setShowUploadModal(true)}
              className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[2px] text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 disabled:cursor-not-allowed disabled:opacity-50 h-9 border border-[#2e2e2e] bg-transparent px-4 font-medium text-[#f2efe6] hover:bg-[#262626] disabled:hover:bg-transparent"
            >
              <MdOutlineUploadFile size={16} className="text-[#a8a496]" />
              Upload document
            </button>
            <button
              type="button"
              onClick={() => setShowDocuments(true)}
              className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[2px] text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 disabled:cursor-not-allowed disabled:opacity-50 h-9 border border-[#2e2e2e] bg-transparent px-4 font-medium text-[#f2efe6] hover:bg-[#262626] disabled:hover:bg-transparent"
            >
              <FiFolder size={16} className="text-[#a8a496]" />
              View documents
            </button>
            <button
              type="button"
              disabled
              title="Not available yet"
              className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[2px] text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 disabled:cursor-not-allowed disabled:opacity-50 h-9 border border-[#2e2e2e] bg-transparent px-4 font-medium text-[#f2efe6] hover:bg-[#262626] disabled:hover:bg-transparent"
            >
              <MdOutlineVisibility size={16} className="text-[#a8a496]" />
              Document contents
            </button>

            {/* ! TODO :: if line items.length is greater than 0 then dont disable */}
            <BillOfQuantitiesPdf
              projectDetails={projectDetails}
              billOfQuants={billOfQuants}
            />
            <span aria-hidden="true" className="mx-1 h-6 w-px bg-[#2a2a2a]" />
            <button
              type="button"
              disabled={count === 0}
              onClick={() => completeTakeOff()}
              className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[2px] text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 disabled:cursor-not-allowed disabled:opacity-50 h-9 border border-[#f4e0ad] bg-[#f4e0ad] px-4 font-semibold text-[#1f1f1f] hover:border-[#fff1cc] hover:bg-[#fff1cc] disabled:hover:border-[#f4e0ad] disabled:hover:bg-[#f4e0ad]"
            >
              <MdCheckCircleOutline size={16} />
              Mark as completed
            </button>
          </div>
        </header>

        <section
          aria-label="Bill of quantities"
          className="relative flex min-h-[560px] flex-1 flex-col overflow-hidden border border-[#2a2a2a] bg-[#1f1f1f]"
        >
          {/* Toolbar: which view, search, expand and collapse, start afresh and save */}
          <div className="flex shrink-0 flex-wrap items-center gap-3 border-b border-[#2a2a2a] px-5 py-3.5">
            <div role="group" aria-label="View" className="flex gap-1.5">
              <button
                type="button"
                aria-pressed={view === "items"}
                onClick={() => setView("items")}
                className={`h-[30px] cursor-pointer rounded-[2px] border bg-transparent px-3 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 ${view === "items" ? "border-[#f4e0ad] font-semibold text-[#f4e0ad]" : "border-[#2e2e2e] font-medium text-[#a8a496] hover:bg-[#262626]"}`}
              >
                Line items
              </button>
              <button
                type="button"
                aria-pressed={view === "summary"}
                onClick={() => setView("summary")}
                className={`h-[30px] cursor-pointer rounded-[2px] border bg-transparent px-3 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 ${view === "summary" ? "border-[#f4e0ad] font-semibold text-[#f4e0ad]" : "border-[#2e2e2e] font-medium text-[#a8a496] hover:bg-[#262626]"}`}
              >
                Overall summary
              </button>
            </div>

            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              type="search"
              placeholder={
                view === "items" ? "Search line items" : "Search components"
              }
              aria-label={
                view === "items" ? "Search line items" : "Search components"
              }
              className="h-9 min-w-[220px] max-w-[340px] flex-1 rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-3 text-sm text-[#f2efe6] outline-none [color-scheme:dark] placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/20"
            />

            <div className="ml-auto flex flex-wrap items-center gap-1.5">
              {view === "items" ? (
                <>
                  <button
                    type="button"
                    onClick={() => setCollapsedGroups(new Set())}
                    className="h-[30px] cursor-pointer rounded-[2px] border bg-transparent px-3 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 border-[#2e2e2e] font-medium text-[#a8a496] hover:bg-[#262626]"
                  >
                    Expand all
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCollapsedGroups(new Set(groups.map(([name]) => name)))
                    }
                    className="h-[30px] cursor-pointer rounded-[2px] border bg-transparent px-3 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 border-[#2e2e2e] font-medium text-[#a8a496] hover:bg-[#262626]"
                  >
                    Collapse all
                  </button>
                  <span
                    aria-hidden="true"
                    className="mx-1.5 h-5 w-px bg-[#2a2a2a]"
                  />
                </>
              ) : null}
              <button
                type="button"
                disabled={count === 0}
                onClick={() => setShowStartAfresh(true)}
                className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[2px] text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 disabled:cursor-not-allowed disabled:opacity-50 h-[34px] border border-[#ff8a7a] bg-transparent px-3.5 font-medium text-[#ff8a7a] hover:bg-[#ff8a7a]/10 disabled:hover:bg-transparent"
              >
                Start afresh
              </button>
              <button
                type="button"
                disabled={count === 0}
                onClick={() => saveBillOfQuants()}
                className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[2px] text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 disabled:cursor-not-allowed disabled:opacity-50 h-[34px] border border-[#3a3a3a] bg-transparent px-3.5 font-medium text-[#f2efe6] hover:bg-[#262626] disabled:hover:bg-transparent"
              >
                <MdOutlineSave size={16} />
                Save changes
              </button>
            </div>
          </div>

          {view === "items" ? (
            <>
              <div className="grid grid-cols-[42px_minmax(220px,1.6fr)_120px_74px_minmax(150px,1fr)_minmax(150px,1fr)_56px] z-[3] h-9 shrink-0 border-b border-[#2a2a2a] bg-[#1f1f1f] text-xs font-semibold uppercase tracking-[0.06em] text-[#a8a496]">
                <div className="flex items-center border-r border-[#2a2a2a] px-2.5 justify-center">
                  #
                </div>
                <div className="flex items-center border-r border-[#2a2a2a] px-2.5">
                  Recipe
                </div>
                <div className="flex items-center border-r border-[#2a2a2a] px-2.5 justify-end">
                  Measurement
                </div>
                <div className="flex items-center border-r border-[#2a2a2a] px-2.5">
                  Unit
                </div>
                <div className="flex items-center border-r border-[#2a2a2a] px-2.5">
                  Location
                </div>
                <div className="flex items-center border-r border-[#2a2a2a] px-2.5">
                  Notes
                </div>
                <div />
              </div>

              {/* The add row is the last row of the list: right under the last line
                  item while the list is short, and pinned to the bottom of the
                  panel once the list is longer than the panel. */}
              <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-color:#3a3a3a_transparent] [scrollbar-width:thin]">
                {renderRows()}
                <div className="sticky bottom-0 z-[8]">
                  <TakeoffAddRow
                    companyId={companyId}
                    projectId={projectId}
                    onAdded={appendLineItem}
                  />
                </div>
              </div>
            </>
          ) : (
            <TakeoffSummary lineItems={lineItems} searchTerm={searchTerm} />
          )}

          {/* Footer: what is saved */}
          <footer className="flex shrink-0 flex-wrap items-center gap-3 border-t border-[#2a2a2a] bg-[#151515] px-5 py-3">
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] tabular-nums text-[#a8a496]">
              <span>
                {count} line item{count === 1 ? "" : "s"}
              </span>
              {hasUnsavedChanges ? (
                <span className="text-[#f4e0ad]">Unsaved changes</span>
              ) : null}
              {view === "items" ? (
                <span>Enter adds the line · Esc clears the row</span>
              ) : (
                <span>
                  Each total adds the same component from every line item.
                </span>
              )}
            </p>
          </footer>

          {added ? (
            <div
              role="status"
              className="absolute bottom-16 left-1/2 z-20 flex h-10 -translate-x-1/2 items-center gap-2.5 border border-[#3a3a3a] bg-[#1f1f1f] pr-2.5 pl-3 transition duration-200 starting:translate-y-1 starting:opacity-0 shadow-[0_8px_24px_rgba(0,0,0,0.5)]"
            >
              <span className="grid size-[18px] place-items-center rounded-[2px] border border-[#f4e0ad] text-[10px] text-[#f4e0ad]">
                ✓
              </span>
              <span className="font-semibold">Line added</span>
              <span className="pl-[3px] text-[#a8a496]">
                {added.name} · {added.detail}
              </span>
              <button
                type="button"
                onClick={() => undoAdd()}
                className="ml-1 h-[26px] cursor-pointer border-l border-[#2a2a2a] px-2 font-medium text-[#f4e0ad] hover:text-[#fff1cc]"
              >
                Undo
              </button>
            </div>
          ) : null}
        </section>
      </div>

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

      <LoadingModal show={busyMessage !== null} message={busyMessage ?? ""} />
    </div>
  );
}

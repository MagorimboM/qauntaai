import { Fragment, useEffect, useState } from "react";
import { MdChevronRight, MdDeleteOutline } from "react-icons/md";
import type { GetBillOfQuantsResponse } from "@/modules/quantityTakeoff/contracts/quantityTakeOff.response";
import {
  calculateTotal,
  formatQuantity,
  formatRate,
} from "@/modules/quantityTakeoff/components/takeOff.utils";
import {
  breakdownRow,
  dataCell,
  editCell,
  gridCellInput,
  gridCols,
  noSpinner,
} from "@/modules/quantityTakeoff/components/takeoff.grid.styles";

// NOTE :: "Location" in the UI is stored in the line item's existing
// `description` column, so no migration is needed. Rename it later if the
// column name starts to confuse.

export type LineItemPatch = Partial<
  Pick<GetBillOfQuantsResponse, "description" | "measurement" | "notes">
>;

type ComponentRow = { id: string; name: string; unit: string; quantity: number };

// The recipe's materials, labour and overheads with what this line needs of
// each (the recipe's per-unit rate multiplied by the measurement).
function Breakdown({
  recipe,
  measurement,
}: {
  recipe: NonNullable<GetBillOfQuantsResponse["recipe"]>;
  measurement: number;
}) {
  const groups: { label: string; rows: ComponentRow[] }[] = [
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

  const muted = "[&>span:not(:first-child)]:text-[#52525b]";

  return (
    <div className={`${gridCols} border-b border-[#e4e4e7] bg-[#fafafa]`}>
      <div className="col-start-2 px-2.5 py-[13px] text-[11px] font-medium text-[#71717a]">
        Recipe breakdown
      </div>
      <div className="col-[3/7] mt-2 mr-2.5 mb-2.5 rounded-lg border border-[#e4e4e7] bg-white text-[11px] tabular-nums">
        <div
          className={`${breakdownRow} rounded-t-lg bg-[#fafafa] font-medium text-[#71717a]`}
        >
          <span>Component</span>
          <span>Per {recipe.unit}</span>
          <span>Total</span>
          <span>Unit</span>
        </div>
        {groups.map((group) => (
          <Fragment key={group.label}>
            <div className="grid min-h-[23px] grid-cols-1 items-center border-b border-[#f0f0f1] bg-[#fafafa] px-2 font-medium">
              {group.label}
            </div>
            {group.rows.map((row) => (
              <div key={row.id} className={`${breakdownRow} ${muted}`}>
                <span className="text-[#27272a]">{row.name}</span>
                <span>{formatRate(row.quantity)}</span>
                <span>
                  {formatQuantity(
                    calculateTotal(row.quantity, measurement),
                    row.unit,
                  )}
                </span>
                <span>{row.unit}</span>
              </div>
            ))}
          </Fragment>
        ))}
      </div>
    </div>
  );
}

// One row of the takeoff grid. Measurement, location and notes are editable in
// place (the focused cell gets the outline, like a spreadsheet); the recipe and
// unit are fixed. The chevron opens the recipe breakdown under the row.
export function LineItem({
  takeOffLineItem,
  rowNumber,
  isNew = false,
  onUpdate,
  onDelete,
}: {
  takeOffLineItem: GetBillOfQuantsResponse;
  rowNumber: number;
  // true for a moment after the line is added, so the row flashes
  isNew?: boolean;
  onUpdate: (id: string, patch: LineItemPatch) => void;
  onDelete: (id: string) => void;
}) {
  const { id, recipe, description, notes, measurement, unit } = takeOffLineItem;

  const [showComponents, setShowComponents] = useState<boolean>(false);

  // The input keeps its own text so clearing the box or typing "40." doesn't
  // fight with the numeric value held in the page's state.
  const [measurementText, setMeasurementText] = useState<string>(
    String(measurement),
  );

  // A new row starts tinted and fades to white
  const [flash, setFlash] = useState<boolean>(isNew);
  useEffect(() => {
    if (!isNew) return;
    const timer = window.setTimeout(() => setFlash(false), 50);
    return () => window.clearTimeout(timer);
  }, [isNew]);

  useEffect(() => {
    const parsed = parseFloat(measurementText);
    const shown = Number.isNaN(parsed) ? 0 : parsed;
    if (shown !== measurement) setMeasurementText(String(measurement));
  }, [measurement]);

  function handleMeasurementChange(value: string) {
    setMeasurementText(value);
    const parsed = parseFloat(value);
    onUpdate(id, {
      measurement: Number.isNaN(parsed) || parsed < 0 ? 0 : parsed,
    });
  }

  const rowTint = isNew
    ? `transition-colors duration-[3500ms] ${flash ? "bg-[#fff7ed]" : "bg-white"}`
    : "hover:bg-[#fafafa]";

  return (
    <>
      <div
        className={`group ${gridCols} h-8 border-b border-[#e4e4e7] text-[#27272a] tabular-nums ${rowTint}`}
      >
        <div className="flex items-center justify-end border-r border-[#f0f0f1] pr-2.5 text-[#a1a1aa]">
          {rowNumber}
        </div>

        <div className={`${dataCell} font-medium`}>
          {recipe ? (
            <button
              type="button"
              onClick={() => setShowComponents((prev) => !prev)}
              aria-label="Show or hide components"
              aria-expanded={showComponents}
              className="mr-1.5 grid size-[18px] shrink-0 cursor-pointer place-items-center rounded-sm text-[#a1a1aa] hover:bg-[#f4f4f5] hover:text-[#27272a]"
            >
              <MdChevronRight
                size={14}
                className={`transition-transform ${showComponents ? "rotate-90" : ""}`}
              />
            </button>
          ) : (
            <span className="mr-1.5 size-[18px] shrink-0" />
          )}
          <span className="min-w-0 truncate" title={recipe?.name}>
            {recipe?.name ?? "—"}
          </span>
        </div>

        <div className={editCell}>
          <input
            type="number"
            min="0"
            step="any"
            value={measurementText}
            onChange={(e) => handleMeasurementChange(e.target.value)}
            aria-label="Measurement"
            className={`${gridCellInput} text-right ${noSpinner}`}
          />
        </div>

        <div className={`${dataCell} text-[#52525b]`}>{unit}</div>

        <div className={editCell}>
          <input
            value={description}
            onChange={(e) => onUpdate(id, { description: e.target.value })}
            placeholder="Add location"
            aria-label="Location"
            className={gridCellInput}
          />
        </div>

        <div className={editCell}>
          <input
            value={notes ?? ""}
            onChange={(e) =>
              onUpdate(id, {
                notes: e.target.value === "" ? null : e.target.value,
              })
            }
            placeholder="Add notes"
            aria-label="Notes"
            className={gridCellInput}
          />
        </div>

        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={() => onDelete(id)}
            aria-label="Delete line item"
            title="Delete line item"
            className="grid size-7 cursor-pointer place-items-center rounded-lg text-[#71717a] opacity-0 transition hover:bg-[#fef2f2] hover:text-[#b91c1c] focus-visible:opacity-100 group-hover:opacity-100"
          >
            <MdDeleteOutline size={16} />
          </button>
        </div>
      </div>

      {recipe && showComponents ? (
        <Breakdown recipe={recipe} measurement={measurement} />
      ) : null}
    </>
  );
}
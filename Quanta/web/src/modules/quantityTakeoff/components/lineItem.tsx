/**
 * lineItem.tsx
 *
 * LineItem: one row of the takeoff grid. Measurement, location and notes are
 * edited in place; the recipe and unit are fixed. The chevron opens a
 * breakdown of every material, labour and overhead quantity the measurement
 * works out to, and the bin deletes the line.
 */

import { Fragment, useEffect, useState } from "react";
import { MdChevronRight, MdDeleteOutline } from "react-icons/md";
import type {
  ComponentRow,
  GetBillOfQuantsResponse,
  LineItemPatch,
} from "@/modules/quantityTakeoff/contracts/quantityTakeOff.response";
import {
  calculateTotal,
  formatQuantity,
  formatRate,
} from "@/modules/quantityTakeoff/components/takeOff.utils";

// NOTE :: "Location" in the UI is stored in the line item's existing
// `description` column, so no migration is needed. Rename it later if the
// column name starts to confuse.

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

  // Lines up under the recipe name: the 42px number column plus a little room

  return (
    <div className="border-b border-[#2a2a2a] bg-[#1b1b1b]">
      <div
        className="flex items-center gap-3 pl-[58px] pr-5 h-8 border-b border-[#2a2a2a] text-xs font-semibold uppercase tracking-[0.06em] text-[#a8a496]"
      >
        <span className="min-w-0 flex-1">Component</span>
        <span className="w-20">Unit</span>
        <span className="w-32 text-right">Per 1 {recipe.unit}</span>
        <span className="w-40 text-right">Total quantity</span>
      </div>
      {groups.map((group) => (
        <Fragment key={group.label}>
          <div
            className="flex items-center gap-3 pl-[58px] pr-5 h-[30px] border-b border-[#2a2a2a] bg-[#151515] text-xs font-semibold text-[#f4e0ad]"
          >
            {group.label}
            <span className="font-normal text-[#a8a496]">{group.rows.length}</span>
          </div>
          {group.rows.map((row) => (
            <div
              key={row.id}
              className="flex items-center gap-3 pl-[58px] pr-5 h-[38px] border-b border-[#2a2a2a] text-sm tabular-nums transition-colors hover:bg-[#242424]"
            >
              <span className="min-w-0 flex-1 truncate">{row.name}</span>
              <span className="w-20 text-[#a8a496]">{row.unit}</span>
              <span className="w-32 text-right text-[#a8a496]">
                {formatRate(row.quantity)}
              </span>
              <span className="w-40 text-right font-semibold">
                {formatQuantity(
                  calculateTotal(row.quantity, measurement),
                  row.unit,
                )}
              </span>
            </div>
          ))}
        </Fragment>
      ))}
      <p className="pl-[58px] pr-5 py-2.5 text-[13px] text-[#a8a496]">
        Totals are the amount per 1 {recipe.unit} times the measurement, so they
        change as you type.
      </p>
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

  return (
    <>
      <div
        className={`group grid grid-cols-[42px_minmax(220px,1.6fr)_120px_74px_minmax(150px,1fr)_minmax(150px,1fr)_56px] h-10 border-b border-[#2a2a2a] text-sm text-[#f2efe6] tabular-nums ${
          isNew
            ? `transition-colors duration-[3500ms] ${flash ? "bg-[#2e2a1c]" : "bg-[#1f1f1f]"}`
            : showComponents
              ? "bg-[#242424] shadow-[inset_2px_0_0_#f4e0ad]"
              : "hover:bg-[#242424]"
        }`}
      >
        <div className="flex items-center justify-end border-r border-[#2a2a2a] pr-2.5 text-[#8a8678]">
          {rowNumber}
        </div>

        <div className="flex min-w-0 items-center overflow-hidden whitespace-nowrap border-r border-[#2a2a2a] px-2.5 font-medium">
          {recipe ? (
            <button
              type="button"
              onClick={() => setShowComponents((prev) => !prev)}
              aria-label="Show or hide components"
              aria-expanded={showComponents}
              className="mr-1.5 grid size-[18px] shrink-0 cursor-pointer place-items-center rounded-[2px] text-[#8a8678] hover:bg-[#2a2a2a] hover:text-[#f4e0ad]"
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

        <div className="flex min-w-0 items-center border-r border-[#2a2a2a]">
          <input
            type="number"
            min="0"
            step="any"
            value={measurementText}
            onChange={(e) => handleMeasurementChange(e.target.value)}
            aria-label="Measurement"
            className="h-full w-full min-w-0 truncate bg-transparent px-2.5 tabular-nums text-[#f2efe6] outline-0 [color-scheme:dark] placeholder:text-[#6b685c] focus:bg-[#151515] focus:outline-2 focus:-outline-offset-2 focus:outline-[#f4e0ad] text-right [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
        </div>

        <div className="flex min-w-0 items-center overflow-hidden whitespace-nowrap border-r border-[#2a2a2a] px-2.5 text-[#a8a496]">{unit}</div>

        <div className="flex min-w-0 items-center border-r border-[#2a2a2a]">
          <input
            value={description}
            onChange={(e) => onUpdate(id, { description: e.target.value })}
            placeholder="Add location"
            aria-label="Location"
            className="h-full w-full min-w-0 truncate bg-transparent px-2.5 tabular-nums text-[#f2efe6] outline-0 [color-scheme:dark] placeholder:text-[#6b685c] focus:bg-[#151515] focus:outline-2 focus:-outline-offset-2 focus:outline-[#f4e0ad]"
          />
        </div>

        <div className="flex min-w-0 items-center border-r border-[#2a2a2a]">
          <input
            value={notes ?? ""}
            onChange={(e) =>
              onUpdate(id, {
                notes: e.target.value === "" ? null : e.target.value,
              })
            }
            placeholder="Add notes"
            aria-label="Notes"
            className="h-full w-full min-w-0 truncate bg-transparent px-2.5 tabular-nums text-[#f2efe6] outline-0 [color-scheme:dark] placeholder:text-[#6b685c] focus:bg-[#151515] focus:outline-2 focus:-outline-offset-2 focus:outline-[#f4e0ad]"
          />
        </div>

        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={() => onDelete(id)}
            aria-label="Delete line item"
            title="Delete line item"
            className="grid size-7 cursor-pointer place-items-center rounded-[2px] text-[#a8a496] opacity-0 transition hover:bg-[#ff8a7a1a] hover:text-[#ff8a7a] focus-visible:opacity-100 group-hover:opacity-100"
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
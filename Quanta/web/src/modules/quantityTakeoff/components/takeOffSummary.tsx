/**
 * takeOffSummary.tsx
 *
 * TakeoffSummary: the "Overall summary" view of the takeoff. Every material,
 * labour item and overhead is added up across every line item, listed under
 * its own label, and can be searched by name.
 */

import { useMemo } from "react";
import type {
  AggregatedComponent,
  GetBillOfQuantsResponse,
} from "@/modules/quantityTakeoff/contracts/quantityTakeOff.response";
import {
  aggregateQuantities,
  formatQuantity,
} from "@/modules/quantityTakeoff/components/takeOff.utils";

// The overall bill of quantities: every component added up across every line
// item, so ten walls that use the same brick show as one brick total. The
// maths is aggregateQuantities (the same one the old "Preview quantities"
// dialog used), so it needs no new data. Material, labour and overhead rows
// stay under their own labels, and the column header and labels stay in view
// while the list scrolls.
export function TakeoffSummary({
  lineItems,
  searchTerm,
}: {
  lineItems: GetBillOfQuantsResponse[];
  searchTerm: string;
}) {
  const totals = useMemo(() => aggregateQuantities(lineItems), [lineItems]);
  const itemsWithoutRecipe = lineItems.filter((item) => !item.recipe).length;

  const term = searchTerm.trim().toLowerCase();
  const groups: { label: string; rows: AggregatedComponent[] }[] = [
    { label: "Materials", rows: totals.materials },
    { label: "Labour", rows: totals.labour },
    { label: "Overheads", rows: totals.overheads },
  ]
    .map((group) => ({
      ...group,
      rows: group.rows.filter((row) => !term || row.name.toLowerCase().includes(term)),
    }))
    .filter((group) => group.rows.length > 0);

  if (groups.length === 0) {
    return (
      <p className="px-3 py-10 text-center text-[#a8a496]">
        {term
          ? `No components match “${searchTerm}”.`
          : "There are no quantities to add up yet."}
      </p>
    );
  }

  return (
    <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-color:#3a3a3a_transparent] [scrollbar-width:thin]">
      <div
        className="flex items-center gap-3 px-5 sticky top-0 z-[2] h-8 border-b border-[#2a2a2a] bg-[#1f1f1f] text-xs font-semibold uppercase tracking-[0.06em] text-[#a8a496]"
      >
        <span className="flex-1">Component</span>
        <span className="w-20">Unit</span>
        <span className="w-44 text-right">Total quantity</span>
      </div>

      {groups.map((group) => (
        <div key={group.label}>
          <div className="sticky top-8 z-[1] flex h-9 items-center gap-2.5 border-y border-[#2a2a2a] bg-[#151515] px-5">
            <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#f4e0ad]">
              {group.label}
            </h3>
            <span className="text-[13px] text-[#a8a496]">
              {group.rows.length} components
            </span>
          </div>
          {group.rows.map((row) => (
            <div
              key={row.key}
              className="flex items-center gap-3 px-5 h-10 border-b border-[#2a2a2a] transition-colors hover:bg-[#242424]"
            >
              <span className="min-w-0 flex-1 truncate">{row.name}</span>
              <span className="w-20 text-[#a8a496]">{row.unit}</span>
              <span className="w-44 text-right font-semibold tabular-nums">
                {formatQuantity(row.total, row.unit)}
              </span>
            </div>
          ))}
        </div>
      ))}

      {itemsWithoutRecipe > 0 ? (
        <p className="px-5 py-3 text-[13px] text-[#a8a496]">
          {itemsWithoutRecipe} line item{itemsWithoutRecipe === 1 ? " has" : "s have"} no
          recipe and {itemsWithoutRecipe === 1 ? "isn't" : "aren't"} included.
        </p>
      ) : null}
    </div>
  );
}
/**
 * billOfQuantities.pdf.tsx
 *
 * BillOfQuantitiesPdf: the "Download PDF" button. It loads the project's bill
 * of quantities and details, keeps the printable A4 page hidden, and on click
 * opens the browser's print dialog so the user can save it as a PDF.
 */

import { getPdfCreationBillOfQuants } from "@/modules/quantityTakeoff/api/api";
import {  MdOutlineDownload} from 'react-icons/md' 
import { useState, useEffect, useRef } from "react";
import { useReactToPrint } from "react-to-print";
import { getActiveScope } from "@/common/storage/activeScope";
import type {
  billOfQuantsPDFCreationResponse,
  billOfQuantsPdfItemsResponse,
  PDFProjectDetailsResponse,
} from "@/modules/quantityTakeoff/contracts/quantityTakeOff.response";


export function BillOfQuantitiesPdf({}) {
  // onclick, run this code, generate the pdf version and hand over to webbrowser so the user can select where to save thr document.
  const componentRef = useRef<HTMLDivElement>(null);
  const { companyId, projectId } = getActiveScope();
  const [billOfQuants, setBillOfQuants] =
    useState<billOfQuantsPdfItemsResponse>([]);
  const [projectDetails, setProjectDetails] =
    useState<PDFProjectDetailsResponse>({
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
    });

  useEffect(() => {
    // get the bill of quants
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
  }, [projectId, companyId]);

  // opens the browser print dialog, the user picks "Save as PDF"
  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: `Bill of quantities - ${projectDetails.projectName}`,
    pageStyle: "@page { size: A4; margin: 14mm 12mm 18mm; }",
  });

  const companyLocation = [
    projectDetails.companyState,
    projectDetails.companyPostCode,
    projectDetails.companyCountry,
  ]
    .filter(Boolean)
    .join(" ");

  const projectLocation = [
    projectDetails.projectCity,
    projectDetails.projectState,
    projectDetails.projectPostCode,
  ]
    .filter(Boolean)
    .join(" ");

  const pdfPage = (
    <div
      ref={componentRef}
      className="bg-white font-['Inter',ui-sans-serif,system-ui,sans-serif] text-[11px] leading-[1.45] text-[#111111]"
    >
      <header className="flex flex-col gap-5">
        <div className="flex items-center justify-between border-b border-[#111111] pb-3.5">
          <div className="flex items-center gap-2.5">
            <svg viewBox="0 0 64 64" width="26" height="26" aria-hidden="true">
              <g fill="none" stroke="#111111">
                <rect x="9" y="9" width="38" height="38" strokeWidth="5" />
                <path d="M12 18h8M12 25h6M12 32h8M12 39h6" strokeWidth="2.5" />
                <path d="M36 36l21 21" strokeWidth="6" />
              </g>
            </svg>
            <span className="text-[15px] font-semibold tracking-[-0.01em]">
              Quanta
            </span>
          </div>
          <span className="text-[13px] font-semibold">Bill of quantities</span>
        </div>

        <div>
          <h1 className="text-xl font-semibold leading-tight tracking-[-0.02em]">
            {projectDetails.companyName}
          </h1>
          <p className="mt-0.5 text-neutral-600">
            {projectDetails.companyAddress}
          </p>
          <p className="text-neutral-600">{companyLocation}</p>
        </div>
        <div className="grid grid-cols-[1.1fr_1.6fr_1fr] gap-4 border-b border-neutral-300 pb-3.5">
          <div>
            <p className="text-neutral-500">Client</p>
            <p className="font-semibold">{projectDetails.clientName}</p>
          </div>
          <div>
            <p className="text-neutral-500">Project</p>
            <p className="font-semibold">{projectDetails.projectName}</p>
            <p className="font-medium">{projectDetails.projectAddress}</p>
            <p className="font-medium">{projectLocation}</p>
          </div>
          <div>
            <p className="text-neutral-500">Project type</p>
            <p className="font-medium">{projectDetails.projectType}</p>
          </div>
        </div>
      </header>

      <main className="mt-4 pb-10">
        <table className="w-full table-fixed border-collapse">
          <thead>
            <tr className="border-y border-[#111111] text-left">
              <th className="w-[9%] px-1.5 py-1.5 font-semibold">Code</th>
              <th className="w-[16%] px-1.5 py-1.5 font-semibold">
                Cost Center
              </th>
              <th className="w-[26%] px-1.5 py-1.5 font-semibold">Name</th>
              <th className="w-[14%] px-1.5 py-1.5 font-semibold">Category</th>
              <th className="w-[12%] px-1.5 py-1.5 font-semibold">
                Site class
              </th>
              <th className="w-[7%] px-1.5 py-1.5 font-semibold">Unit</th>
              <th className="w-[16%] px-1.5 py-1.5 text-right font-semibold">
                Quantity
              </th>
            </tr>
          </thead>
          <tbody>
            {billOfQuants.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-1.5 py-6 text-center text-neutral-500"
                >
                  No items in this bill of quantities.
                </td>
              </tr>
            ) : (
              billOfQuants.map((line, index) => {
                // Cost center is written once, on the first line of its group
                const startsGroup =
                  index === 0 ||
                  billOfQuants[index - 1].costCenterCode !==
                    line.costCenterCode;

                return (
                  <tr
                    key={index}
                    className={`break-inside-avoid border-b border-neutral-200 align-top ${
                      startsGroup && index !== 0
                        ? "border-t border-t-[#111111]"
                        : ""
                    }`}
                  >
                    <td className="px-1.5 py-1.5 font-semibold">
                      {startsGroup ? line.costCenterCode : ""}
                    </td>
                    <td className="px-1.5 py-1.5 font-semibold">
                      {startsGroup ? line.costCenterName : ""}
                    </td>
                    <td className="px-1.5 py-1.5">{line.name}</td>
                    <td className="px-1.5 py-1.5 text-neutral-600">
                      {line.categoryName}
                    </td>
                    <td className="px-1.5 py-1.5 text-neutral-600">
                      {line.siteClassName ?? "-"}
                    </td>
                    <td className="px-1.5 py-1.5">{line.unit}</td>
                    <td className="px-1.5 py-1.5 text-right tabular-nums">
                      {Number(line.materialQuants).toLocaleString(undefined, {
                        maximumFractionDigits: 2,
                      })}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </main>

      <footer className="border-t border-neutral-300 bg-white pt-2.5 text-neutral-500 print:fixed print:inset-x-0 print:bottom-0">
        {projectDetails.projectName} · Bill of quantities · Generated by Quanta
      </footer>
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
       <button
              type="button"
              title={
                billOfQuants.length === 0
                  ? "Nothing to download yet"
                  : "Download as PDF"
              }
              onClick={() => handlePrint()}
              disabled={billOfQuants.length === 0}
              className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[2px] text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 disabled:cursor-not-allowed disabled:opacity-50 h-9 border border-[#2e2e2e] bg-transparent px-4 font-medium text-[#f2efe6] hover:bg-[#262626] disabled:hover:bg-transparent"
            >
              <MdOutlineDownload size={16} className="text-[#a8a496]" />
              Download PDF
            </button>
      </div>
      {/* kept in the DOM so it can be printed, but never shown on screen */}
      <div className="hidden">{pdfPage}</div>
    </div>
  );
}
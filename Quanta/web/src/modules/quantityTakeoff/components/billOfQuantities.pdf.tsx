
import type { GetBillOfQuantsResponse } from "@/modules/quantityTakeoff/contracts/quantityTakeOff.response";


export function BillOfQuantitiesPdf({
  metaData,
  billOfQuants,
}: {
  metaData: any;
  billOfQuants: any[];
}) {
  return (
    <div className="bg-white font-['Inter',ui-sans-serif,system-ui,sans-serif] text-[11px] leading-[1.45] text-[#111111]">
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
            {metaData.companyName}
          </h1>
          <p className="mt-0.5 text-neutral-600">{metaData.companyAddress}</p>
        </div>

        <div className="grid grid-cols-4 divide-x divide-neutral-200 border-y border-neutral-300">
          <div className="py-2 pr-3">
            <p className="text-neutral-500">Job number</p>
            <p className="font-semibold">{metaData.jobNumber}</p>
          </div>
          <div className="px-3 py-2">
            <p className="text-neutral-500">Site class</p>
            <p className="font-semibold">{metaData.siteClass}</p>
          </div>
          <div className="px-3 py-2">
            <p className="text-neutral-500">Wind class</p>
            <p className="font-semibold">{metaData.windClass}</p>
          </div>
          <div className="px-3 py-2">
            <p className="text-neutral-500">Building class</p>
            <p className="font-semibold">{metaData.buildingClass}</p>
          </div>
        </div>

        <div className="grid grid-cols-[1.1fr_1.6fr_1fr] gap-4 border-b border-neutral-300 pb-3.5">
          <div>
            <p className="text-neutral-500">Client</p>
            <p className="font-semibold">{metaData.clientName}</p>
          </div>
          <div>
            <p className="text-neutral-500">Client address</p>
            <p className="font-medium">{metaData.clientAddress}</p>
          </div>
          <div>
            <p className="text-neutral-500">Contact</p>
            <p className="font-medium">{metaData.clientContact}</p>
          </div>
        </div>
      </header>

      <main className="mt-4 pb-10">
        <table className="w-full table-fixed border-collapse">
          <thead>
            <tr className="border-y border-[#111111] text-left">
              <th className="w-[11%] px-1.5 py-1.5 font-semibold">Cost Center</th>
              <th className="w-[16%] px-1.5 py-1.5 font-semibold">
                Cost Center Name
              </th>
              <th className="w-[27%] px-1.5 py-1.5 font-semibold">Name</th>
              <th className="w-[8%] px-1.5 py-1.5 font-semibold">Unit</th>
              <th className="w-[12%] px-1.5 py-1.5 text-right font-semibold">
                Quantity
              </th>
              <th className="w-[26%] px-1.5 py-1.5 font-semibold">Notes</th>
            </tr>
          </thead>
          <tbody>
            {billOfQuants.map((line, index) => {
              // Cost center is written once, on the first line of its group
              const startsGroup =
                index === 0 ||
                billOfQuants[index - 1].costCenter !== line.costCenter;

              return (
                <tr
                  key={index}
                  className="break-inside-avoid border-b border-neutral-200 align-top"
                >
                  <td className="px-1.5 py-1.5 font-semibold">
                    {startsGroup ? line.costCenter : ""}
                  </td>
                  <td className="px-1.5 py-1.5 font-semibold">
                    {startsGroup ? line.costCenterName : ""}
                  </td>
                  <td className="px-1.5 py-1.5">{line.name}</td>
                  <td className="px-1.5 py-1.5">{line.unitMeasure}</td>
                  <td className="px-1.5 py-1.5 text-right tabular-nums">
                    {line.quantity}
                  </td>
                  <td className="px-1.5 py-1.5 text-neutral-600">
                    {line.notes}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot></tfoot>
        </table>
      </main>

      <footer className="fixed inset-x-0 bottom-0 border-t border-neutral-300 bg-white pt-2.5 text-neutral-500">
        {metaData.jobNumber} · Bill of quantities · Generated by Quanta
      </footer>
    </div>
  );
}
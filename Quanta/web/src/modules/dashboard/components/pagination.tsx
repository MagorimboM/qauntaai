/**
 * pagination.tsx
 *
 * Pagination: a client-side paging control that shows "1 to 10 of 24" with
 * Previous, up to five page numbers and Next buttons. The page that uses it
 * decides what to show for each page.
 */

// Put this at @/common/components/pagination
// Client-side paging control: "1 to 10 of 24", Previous, up to five page
// numbers, Next. The page decides what to show for each page.

// At most five page numbers, kept around the current page
function pageWindow(current: number, total: number): number[] {
  const size = Math.min(5, total);
  let start = Math.max(1, current - 2);
  start = Math.min(start, total - size + 1);
  return Array.from({ length: size }, (_, i) => start + i);
}

export function Pagination({
  page,
  pageSize,
  total,
  onChange,
}: {
  page: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[#2a2a2a] px-5 py-2.5">
      <span className="text-[13px] tabular-nums text-[#a8a496]">
        {from} to {to} of {total}
      </span>

      {totalPages > 1 ? (
        <nav aria-label="Pagination" className="flex items-center gap-1.5">
          <button
            onClick={() => onChange(page - 1)}
            disabled={page <= 1}
            className="h-[30px] min-w-[30px] cursor-pointer rounded-[2px] border px-2 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/40 border-[#2a2a2a] text-[#f2efe6] hover:bg-[#262626] disabled:cursor-not-allowed disabled:text-[#8a8678] disabled:hover:bg-transparent"
          >
            Previous
          </button>
          {pageWindow(page, totalPages).map((n) => (
            <button
              key={n}
              onClick={() => onChange(n)}
              aria-current={n === page ? "page" : undefined}
              className={`h-[30px] min-w-[30px] cursor-pointer rounded-[2px] border px-2 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/40 tabular-nums ${
                n === page
                  ? "border-transparent bg-[#f4e0ad] font-semibold text-[#1f1f1f]"
                  : "border-[#3a3a3a] text-[#f2efe6] hover:bg-[#262626]"
              }`}
            >
              {n}
            </button>
          ))}
          <button
            onClick={() => onChange(page + 1)}
            disabled={page >= totalPages}
            className="h-[30px] min-w-[30px] cursor-pointer rounded-[2px] border px-2 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/40 border-[#2a2a2a] text-[#f2efe6] hover:bg-[#262626] disabled:cursor-not-allowed disabled:text-[#8a8678] disabled:hover:bg-transparent"
          >
            Next
          </button>
        </nav>
      ) : null}
    </div>
  );
}
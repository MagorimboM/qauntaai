/**
 * workspaceSwitcherSkeleton.tsx
 *
 * The grey loading placeholders for a company row and a project row.
 */

function Skel({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-[2px] bg-[#2a2a2a] ${className}`} />;
}

export function SkeletonCompanyCard() {
  return (
    <div className="flex items-center gap-3 px-5 py-3">
      <Skel className="size-8 shrink-0 rounded-[2px]" />
      <div className="flex-1 space-y-2">
        <Skel className="h-3 w-2/5" />
        <Skel className="h-2.5 w-3/4" />
      </div>
    </div>
  );
}

export function SkeletonProjectRow() {
  return (
    <div className="flex min-h-14 items-center gap-3 px-5 py-3">
      <div className="flex-1 space-y-2">
        <Skel className="h-3 w-3/5" />
        <Skel className="h-2.5 w-2/5" />
      </div>
      <Skel className="h-2.5 w-12 shrink-0" />
    </div>
  );
}
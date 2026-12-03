function Skel({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-[#f0f0f1] ${className}`} />;
}

export function SkeletonCompanyCard() {
  return (
    <div className="flex items-center gap-2.5 border-b border-[#f0f0f1] px-3 py-2.5">
      <Skel className="size-8 shrink-0 rounded-lg" />
      <div className="flex-1 space-y-2">
        <Skel className="h-2.5 w-2/5" />
        <Skel className="h-2 w-3/4" />
      </div>
    </div>
  );
}

export function SkeletonPersonalCard() {
  return (
    <div className="space-y-4 p-4">
      <Skel className="size-8 rounded-lg" />
      <div className="space-y-2">
        <Skel className="h-3 w-2/5" />
        <Skel className="h-2.5 w-1/3" />
      </div>
      <div className="grid grid-cols-2 gap-4 pt-2">
        <Skel className="h-9" />
        <Skel className="h-9" />
      </div>
    </div>
  );
}

export function SkeletonProjectRow() {
  return (
    <div className="flex min-h-12 items-center gap-3 border-b border-[#f0f0f1] px-3 py-2">
      <div className="flex-1 space-y-2">
        <Skel className="h-2.5 w-3/5" />
        <Skel className="h-2 w-2/5" />
      </div>
      <Skel className="h-2 w-10 shrink-0" />
    </div>
  );
}
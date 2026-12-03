import { PlusIcon } from "@/modules/workspaceSwitcher/components/workspaceSwitcherIcons";

export function WorkspaceEmptyState({
  userName,
  onCreateWorkspace,
}: {
  userName: string;
  onCreateWorkspace: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 pb-16">
      <div className="w-full max-w-sm text-center">
        <div className="relative mx-auto mb-6 size-14">
          <div className="absolute inset-0 rounded-xl border border-[#d4d4d8] bg-white" />
          <div className="absolute inset-[7px] rounded-lg border border-[#e4e4e7] bg-[#fafafa]" />
          <div className="absolute inset-[14px] rounded-md bg-[#fff7ed]" />
        </div>
        <h2 className="mb-2 text-base font-semibold tracking-[-0.02em] text-[#18181b]">
          Welcome, {userName}.
        </h2>
        <p className="mb-5 text-xs leading-[18px] text-[#71717a]">
          Your account is set up. Create your first workspace to begin.
        </p>
        <button
          onClick={onCreateWorkspace}
          className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#c2410c] px-4 text-xs font-medium text-white transition-colors hover:bg-[#9a3412] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]/30"
        >
          <PlusIcon />
          Create your first workspace
        </button>
        <p className="mt-3 text-[11px] text-[#a1a1aa]">
          Personal and company workspaces are both supported.
        </p>
      </div>
    </div>
  );
}
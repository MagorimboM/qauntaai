/**
 * workspaceEmptyState.tsx
 *
 * WorkspaceEmptyState: the welcome screen for a person with no workspaces yet,
 * with a button to create the first one.
 */

import { PlusIcon } from "@/modules/workspaceSwitcher/components/workspaceSwitcherIcons";

export function WorkspaceEmptyState({
  userName,
  onCreateWorkspace,
}: {
  userName: string;
  onCreateWorkspace: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-16">
      <div className="w-full max-w-sm text-center">
        <div className="relative mx-auto mb-6 size-14">
          <div className="absolute inset-0 rounded-none border border-[#3a3a3a] bg-[#1f1f1f]" />
          <div className="absolute inset-[7px] rounded-[2px] border border-[#2a2a2a] bg-[#262626]" />
          <div className="absolute inset-[14px] rounded-[2px] bg-[#f4e0ad]/25" />
        </div>
        <h2 className="mb-2 text-lg font-semibold tracking-[-0.02em] text-[#f2efe6]">
          Welcome, {userName}.
        </h2>
        <p className="mb-5 text-sm leading-5 text-[#a8a496]">
          Your account is set up. Create your first workspace to begin.
        </p>
        <button
          onClick={onCreateWorkspace}
          className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[2px] bg-[#f4e0ad] px-4 text-sm font-semibold text-[#1f1f1f] transition-colors hover:bg-[#fff1cc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/40 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <PlusIcon />
          Create your first workspace
        </button>
        <p className="mt-3 text-[13px] text-[#8a8678]">
          Personal and company workspaces are both supported.
        </p>
      </div>
    </div>
  );
}
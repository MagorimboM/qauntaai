/**
 * creatingWorkspace.modal.tsx
 *
 * CreatingWorkspaceModal: the "Creating your workspace" overlay shown while the
 * new workspace is being saved.
 */

import {
  AlertDialog,
  AlertDialogContent,
} from "@/components/ui/alert-dialog";

export function CreatingWorkspaceModal({ show }: { show: boolean }) {
  return (
    <AlertDialog open={show}>
      <AlertDialogContent className="flex flex-col items-center gap-3 rounded-none border border-[#2a2a2a] bg-[#1f1f1f] text-center text-[#f2efe6] sm:max-w-xs">
        <div className="flex items-center gap-1.5">
          <span className="size-2 animate-bounce rounded-[2px] bg-[#f4e0ad] [animation-delay:-0.3s]" />
          <span className="size-2 animate-bounce rounded-[2px] bg-[#f4e0ad] [animation-delay:-0.15s]" />
          <span className="size-2 animate-bounce rounded-[2px] bg-[#f4e0ad]" />
        </div>
        <p className="text-sm text-[#a8a496]">Creating your workspace</p>
      </AlertDialogContent>
    </AlertDialog>
  );
}
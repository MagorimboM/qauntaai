import {
  AlertDialog,
  AlertDialogContent,
} from "@/components/ui/alert-dialog";

export function CreatingWorkspaceModal({ show }: { show: boolean }) {
  return (
    <AlertDialog open={show}>
      <AlertDialogContent className="flex flex-col items-center gap-3 rounded-xl border border-[#e4e4e7] bg-white text-center sm:max-w-xs">
        <div className="flex items-center gap-1.5">
          <span className="size-2 animate-bounce rounded-full bg-[#27272a] [animation-delay:-0.3s]" />
          <span className="size-2 animate-bounce rounded-full bg-[#27272a] [animation-delay:-0.15s]" />
          <span className="size-2 animate-bounce rounded-full bg-[#27272a]" />
        </div>
        <p className="text-xs text-[#71717a]">Creating your workspace</p>
      </AlertDialogContent>
    </AlertDialog>
  );
}
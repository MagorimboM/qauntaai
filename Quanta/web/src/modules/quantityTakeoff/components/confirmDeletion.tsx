/**
 * confirmDeletion.tsx
 *
 * ConfirmDeletionModal: the "Are you sure?" dialog shown before anything is
 * deleted. It runs the action the screen gives it, shows a "working" overlay
 * meanwhile, stays open with the error message if the action fails, and closes
 * itself when it succeeds.
 */

import { useState } from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { LoadingModal } from "@/common/components/loadingModal";

/**
 * "Are you sure?" before anything is deleted. It only asks and reports: what
 * actually happens on Confirm is `onConfirm`, supplied by the screen that
 * opened it. While that runs, a "working" overlay shows. If `onConfirm` throws,
 * the dialog stays open and shows the error's message (so the reason, such as
 * "this recipe is used by a takeoff", reaches the person); if it finishes, the
 * dialog closes itself.
 */
export function ConfirmDeletionModal({
  header,
  message,
  workingMessage = "Deleting items",
  onConfirm,
  onClose,
}: {
  header: string;
  message: string;
  workingMessage?: string;
  onConfirm: () => Promise<void>;
  onClose: () => void;
}) {
  const [isWorking, setIsWorking] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function confirm() {
    setErrorMessage(null);
    setIsWorking(true);

    try {
      await onConfirm();
      onClose();
    } catch (error) {
      setErrorMessage(
        error instanceof Error && error.message
          ? error.message
          : "That didn't work. Please try again.",
      );
    } finally {
      setIsWorking(false);
    }
  }

  return (
    <>
      <AlertDialog
        open={!isWorking}
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
      >
        {/* The dialog renders in a portal outside the page, so it carries the
            font itself */}
        <AlertDialogContent
          className="font-['Inter',ui-sans-serif,system-ui,sans-serif] tracking-[-0.01em] gap-4 rounded-none border border-[#2a2a2a] bg-[#1f1f1f] p-5 text-[#f2efe6] ring-0 sm:max-w-sm"
        >
          <AlertDialogHeader className="gap-1.5 text-left">
            <AlertDialogTitle className="text-sm font-semibold text-[#f2efe6]">
              {header}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs leading-relaxed text-[#a8a496]">
              {message}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {errorMessage ? (
            <p className="rounded-[2px] border border-[#ff8a7a]/40 bg-[#ff8a7a]/10 px-2.5 py-2 text-xs text-[#ff8a7a]">
              {errorMessage}
            </p>
          ) : null}
          <AlertDialogFooter>
            <AlertDialogCancel
              className="h-8 cursor-pointer rounded-[2px] border border-[#2e2e2e] bg-transparent px-3 text-xs font-medium text-[#f2efe6] transition-colors hover:bg-[#262626] hover:text-[#f2efe6]"
              onClick={onClose}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                // keep the dialog open until onConfirm has finished
                e.preventDefault();
                confirm();
              }}
              className="h-8 cursor-pointer rounded-[2px] border border-[#ff8a7a] bg-transparent px-3 text-xs font-semibold text-[#ff8a7a] transition-colors hover:bg-[#ff8a7a]/10 hover:text-[#ff8a7a]"
            >
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <LoadingModal show={isWorking} message={workingMessage} />
    </>
  );
}
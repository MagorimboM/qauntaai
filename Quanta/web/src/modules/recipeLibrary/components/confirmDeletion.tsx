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
import { fontClass } from "@/modules/recipeLibrary/components/recipeLibrary.styles";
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
            font itself. z-[10001] keeps it above every other modal. */}
        <AlertDialogContent
          className={`${fontClass} z-[10001] gap-5 rounded-none border border-[#2a2a2a] bg-[#1f1f1f] p-7 text-[#f2efe6] ring-0 sm:max-w-md`}
        >
          <AlertDialogHeader className="gap-1.5 text-left">
            <AlertDialogTitle className="text-base font-semibold text-[#f2efe6]">
              {header}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm leading-relaxed text-[#a8a496]">
              {message}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {errorMessage ? (
            <p className="rounded-none border border-[#ff8a7a]/40 bg-[#ff8a7a]/10 px-3 py-2.5 text-sm text-[#ff8a7a]">
              {errorMessage}
            </p>
          ) : null}
          <AlertDialogFooter>
            <AlertDialogCancel
              className="h-10 cursor-pointer rounded-none border border-[#2e2e2e] bg-transparent px-5 text-sm font-medium text-[#f2efe6] transition-colors hover:bg-[#262626] hover:text-[#f2efe6]"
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
              className="h-10 cursor-pointer rounded-none border border-[#e5322d] bg-[#e5322d] px-5 text-sm font-semibold text-white transition-all hover:bg-[#ff3b36] hover:text-white hover:shadow-[0_0_18px_4px_rgba(255,59,54,0.55)]"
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
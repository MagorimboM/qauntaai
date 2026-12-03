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
        <AlertDialogContent className="gap-4 rounded-xl border border-[#e4e4e7] bg-white p-5 font-['Inter',ui-sans-serif,system-ui,sans-serif] tracking-[-0.01em] text-[#18181b] shadow-[0_24px_60px_rgba(24,24,27,0.18)] sm:max-w-sm">
          <AlertDialogHeader className="gap-1.5">
            <AlertDialogTitle className="text-sm font-semibold tracking-[-0.01em] text-[#18181b]">
              {header}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs leading-[18px] text-[#71717a]">
              {message}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {errorMessage ? (
            <p className="text-[11px] text-[#b91c1c]" role="alert">
              {errorMessage}
            </p>
          ) : null}
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel
              className="h-8 cursor-pointer rounded-lg border border-[#d4d4d8] bg-white px-3 text-xs font-medium text-[#27272a] transition-colors hover:bg-[#f4f4f5]"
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
              className="h-8 cursor-pointer rounded-lg bg-[#b91c1c] px-3 text-xs font-medium text-white transition-colors hover:bg-[#991b1b]"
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
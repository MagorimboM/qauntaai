import { useState } from "react";
import { AiOutlineFile } from "react-icons/ai";
import { Eye, TrashIcon, X } from "lucide-react";
import { deleteFile } from "@/modules/projects/api/api";
import type { StoredDocument } from "@/modules/projects/contracts/projects.response.contracts";
import { iconButton } from "@/modules/projects/components/projects.styles";
// Cross-module import for now: move confirmDeletion.tsx to @/common/components
import { ConfirmDeletionModal } from "@/modules/recipeLibrary/components/confirmDeletion";
import { apiErrorMessage } from "@/common/utils/apiErrorMessage";

/**
 * One document row: its name, an eye to open it in a full-screen viewer, and a
 * bin to delete it. After the backend deletes it, `onDeleted` tells the list to
 * drop the row, so a deleted file disappears straight away.
 *
 * The viewer shows the file as a PDF, so only PDFs display correctly.
 * TODO :: [backend] Deleting needs a project in the URL, so company and
 * personal documents (which have none) can't be addressed properly.
 */
export function ViewFileModalComp({
  file,
  bytes,
  companyId,
  projectId,
  onDeleted,
}: {
  file: StoredDocument;
  bytes: string | null;
  companyId: string;
  projectId: string;
  onDeleted: (documentId: string) => void;
}) {
  const [showFile, setShowFile] = useState<boolean>(false);
  // The bin only opens the "are you sure?" dialog; nothing is deleted until
  // the user confirms it
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);

  // Files arrive base64-encoded, so the viewer reads them as a data URL
  const pdfSrc = showFile && bytes ? `data:application/pdf;base64,${bytes}` : null;

  // Run by the confirm dialog. Throwing keeps the dialog open and shows the
  // reason; when it finishes the row is dropped and the dialog closes itself.
  async function deleteThisFile() {
    let response;
    try {
      response = await deleteFile({
        companyId,
        projectId,
        documentId: file.id,
      });
    } catch (error) {
      throw new Error(
        apiErrorMessage(error, "Couldn't delete the document. Please try again."),
      );
    }
    if (!response.success) {
      throw new Error(
        response.message || "Couldn't delete the document. Please try again.",
      );
    }
    onDeleted(file.id);
  }

  return (
    <>
      {showFile ? (
        <div className="fixed inset-3 z-100 flex flex-col overflow-hidden rounded-xl border border-[#d4d4d8] bg-white font-['Inter',ui-sans-serif,system-ui,sans-serif] shadow-[0_24px_60px_rgba(24,24,27,0.18)]">
          <div className="flex h-12 shrink-0 items-center justify-between border-b border-[#e4e4e7] px-4">
            <h1
              title="view-doc-modal-header"
              className="truncate text-sm font-semibold text-[#18181b]"
            >
              {file.name}
            </h1>
            <button
              type="button"
              onClick={() => setShowFile(false)}
              aria-label="Close viewer"
              className={iconButton}
            >
              <X size={16} />
            </button>
          </div>

          <div className="flex-1 overflow-hidden bg-[#f5f5f6]">
            {pdfSrc ? (
              <iframe
                src={pdfSrc}
                title={file.name}
                className="h-full w-full"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-[#71717a]">
                This document can't be displayed.
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex h-9 items-center justify-between gap-3 rounded-lg border border-[#e4e4e7] bg-white pl-2.5 pr-1 transition-colors hover:bg-[#fafafa]">
          <div className="flex min-w-0 items-center gap-2 text-xs text-[#27272a]">
            <AiOutlineFile className="shrink-0 text-[#a1a1aa]" size={14} />
            <span className="truncate">{file.name}</span>
          </div>
          <div className="flex shrink-0 items-center">
            <button
              type="button"
              aria-label={`Open ${file.name}`}
              className={`${iconButton} size-7`}
              onClick={() => setShowFile(true)}
            >
              <Eye size={14} />
            </button>
            <button
              type="button"
              aria-label={`Delete ${file.name}`}
              className={`${iconButton} size-7 hover:bg-[#fef2f2] hover:text-[#b91c1c]`}
              onClick={() => setShowDeleteConfirm(true)}
            >
              <TrashIcon size={14} />
            </button>
          </div>
        </div>
      )}

      {showDeleteConfirm ? (
        <ConfirmDeletionModal
          header="Delete document"
          message={`Delete "${file.name}" for good? The AI assistant will also lose what it knew from it. This cannot be undone.`}
          workingMessage={`Deleting file: ${file.name}`}
          onConfirm={deleteThisFile}
          onClose={() => setShowDeleteConfirm(false)}
        />
      ) : null}
    </>
  );
}
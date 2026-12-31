/**
 * viewFileModalComp.tsx
 *
 * ViewFileModalComp: one document row in the project's document list. An eye
 * opens the file in a full-screen PDF viewer over a blurred, dimmed backdrop that covers the whole screen; a
 * bin asks for confirmation and then deletes it.
 */

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AiOutlineFile } from "react-icons/ai";
import { Eye, TrashIcon, X } from "lucide-react";
import { deleteFile, getFileContent } from "@/modules/projects/api/api";
import type { StoredDocument } from "@/modules/projects/contracts/projects.response.contracts";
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
  companyId,
  projectId,
  onDeleted,
}: {
  file: StoredDocument;
  companyId: string;
  projectId: string;
  onDeleted: (documentId: string) => void;
}) {
  const [showFile, setShowFile] = useState<boolean>(false);
  // The bin only opens the "are you sure?" dialog; nothing is deleted until
  // the user confirms it
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);

  // The file is fetched the first time it is opened. null means it failed.
  const [bytes, setBytes] = useState<string | null>();
  useEffect(() => {
    if (!showFile || bytes) return;
    getFileContent({ companyId, projectId, documentId: file.id }).then(
      (response) => setBytes(response.bytes),
      () => setBytes(null),
    );
  }, [showFile, bytes, companyId, projectId, file.id]);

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
        // Portaled to <body> so no parent (overflow, transform, z-index) can trap it:
        // it always sits above every other div and covers the whole screen
        createPortal(
        <>
        {/* Blurred, dimmed backdrop: the page behind softens so the viewer stays the main thing */}
        <div aria-hidden="true" className="fixed inset-0 z-[9998] h-screen w-screen bg-[#151515]/60 backdrop-blur-md" />
        <div className="fixed inset-3 z-[9999] flex flex-col overflow-hidden border border-[#2a2a2a] bg-[#1f1f1f] shadow-[0_20px_70px_rgba(0,0,0,.5)] font-['Inter',ui-sans-serif,system-ui,sans-serif]">
          <div className="flex h-12 shrink-0 items-center justify-between border-b border-[#2a2a2a] px-4">
            <h1
              title="view-doc-modal-header"
              className="truncate text-sm font-semibold text-[#f2efe6]"
            >
              {file.name}
            </h1>
            <button
              type="button"
              onClick={() => setShowFile(false)}
              aria-label="Close viewer"
              className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[2px] text-[#a8a496] transition-colors hover:bg-[#262626] hover:text-[#f2efe6] focus-visible:ring-2 focus-visible:ring-[#f2efe6]/30 focus-visible:outline-none"
            >
              <X size={16} />
            </button>
          </div>

          <div className="flex-1 overflow-hidden bg-[#151515]">
            {pdfSrc ? (
              <iframe
                src={pdfSrc}
                title={file.name}
                className="h-full w-full"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-[#a8a496]">
                {bytes === undefined
                  ? "Loading document…"
                  : "This document can't be displayed."}
              </div>
            )}
          </div>
        </div>
        </>,
        document.body,
        )
      ) : (
        <div className="flex h-9 items-center justify-between gap-3 border border-[#2a2a2a] bg-[#1f1f1f] pl-2.5 pr-1 transition-colors hover:bg-[#242424]">
          <div className="flex min-w-0 items-center gap-2 text-xs text-[#f2efe6]">
            <AiOutlineFile className="shrink-0 text-[#8a8678]" size={14} />
            <span className="truncate">{file.name}</span>
          </div>
          <div className="flex shrink-0 items-center">
            <button
              type="button"
              aria-label={`Open ${file.name}`}
              className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[2px] text-[#a8a496] transition-colors hover:bg-[#262626] hover:text-[#f2efe6] focus-visible:ring-2 focus-visible:ring-[#f2efe6]/30 focus-visible:outline-none size-7"
              onClick={() => setShowFile(true)}
            >
              <Eye size={14} />
            </button>
            <button
              type="button"
              aria-label={`Delete ${file.name}`}
              className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[2px] text-[#a8a496] transition-colors hover:bg-[#262626] hover:text-[#f2efe6] focus-visible:ring-2 focus-visible:ring-[#f2efe6]/30 focus-visible:outline-none size-7 hover:bg-[#ff8a7a]/10 hover:text-[#ff8a7a]"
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
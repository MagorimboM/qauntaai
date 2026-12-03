import { useState } from "react";
import { AiOutlineFile } from "react-icons/ai";
import { Eye, TrashIcon, X } from "lucide-react";
import { deleteFile } from "@/modules/projects/api/api";
import type { StoredDocument } from "@/modules/projects/contracts/projects.response.contracts";
import { iconButton } from "@/modules/projects/components/projects.styles";
import { DeletingComp } from "@/common/components/delete";

/**
 * One document row: its name, an eye to open it in a full-screen viewer, and a
 * bin to delete it. After the backend deletes it, `onDeleted` tells the list to
 * drop the row, so a deleted file disappears straight away.
 *
 * The viewer shows the file as a PDF, so only PDFs display correctly.
 * TODO :: [backend] Deleting needs a project in the URL, so company and
 * personal documents (which have none) can't be addressed properly.
 * TODO :: [design] Deleting happens on click with no "are you sure?". A
 * deleted spec is gone, along with what the assistant knew from it.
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
  // Set while a delete is in progress; the text shown in the "Deleting" overlay
  const [deletingMessage, setDeletingMessage] = useState<string | null>(null);

  // Files arrive base64-encoded, so the viewer reads them as a data URL
  const pdfSrc = showFile && bytes ? `data:application/pdf;base64,${bytes}` : null;

  async function deleteThisFile() {
    setDeletingMessage(`Deleting file: ${file.name}`);
    try {
      const response = await deleteFile({
        companyId,
        projectId,
        documentId: file.id,
      });
      if (response.success) onDeleted(file.id);
    } catch {
      // apiClient already reports the failure; the row stays in the list
    } finally {
      setDeletingMessage(null);
    }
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
              onClick={deleteThisFile}
            >
              <TrashIcon size={14} />
            </button>
          </div>
        </div>
      )}

      {deletingMessage ? <DeletingComp message={deletingMessage} /> : null}
    </>
  );
}
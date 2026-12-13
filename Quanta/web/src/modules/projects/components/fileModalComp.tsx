/**
 * fileModalComp.tsx
 *
 * FileModalComp: a pop-up that lists the active project's uploaded document
 * (the building spec). Each document can be opened in a viewer or deleted. The
 * list is loaded when the pop-up opens.
 */

import { useEffect, useState } from "react";
import { AiOutlineFile } from "react-icons/ai";
import { X } from "lucide-react";
import { getFiles } from "@/modules/projects/api/api";
import { ViewFileModalComp } from "@/modules/projects/components/viewFileModalComp";
import type { GetFilesResponse } from "@/modules/projects/contracts/projects.response.contracts";

/**
 * Shows the project's uploaded document (the building spec). A project has one,
 * so there are no shelves: just the document, which can be opened or deleted.
 * Company and personal documents still exist and the AI assistant still reads
 * them, but they are not listed here.
 *
 * TODO :: [backend] The list carries every file's full bytes in one response.
 * It should send a link per document and load the file only when it is opened.
 */
export function FileModalComp({
  open,
  companyId,
  projectId,
  onClose,
}: {
  open: boolean;
  companyId: string;
  projectId: string;
  onClose: () => void;
}) {
  const [files, setFiles] = useState<GetFilesResponse>([]);

  // Load when opened, not when the page loads: the list is then fresh after an
  // upload or delete, and nothing is downloaded until someone asks to see it.
  useEffect(() => {
    if (!open) return;

    // `cancelled` stops a slow answer from landing after the modal was closed
    // or the project changed
    let cancelled = false;

    async function fetchDocuments() {
      try {
        const result = await getFiles({ companyId, projectId });
        if (!cancelled) setFiles(result);
      } catch {
        // apiClient already reports the failure; the list keeps what it had
      }
    }

    fetchDocuments();
    return () => {
      cancelled = true;
    };
  }, [open, companyId, projectId]);

  // Stop the page behind from scrolling while the modal is open
  useEffect(() => {
    if (!open) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [open]);

  // Called by a row after the backend has deleted its file
  function removeFromList(documentId: string) {
    setFiles((prev) => prev.filter((item) => item.document.id !== documentId));
  }

  // Only this project's own document is shown
  const projectFiles = files.filter(
    (item) => item.document.documentType === "projectDocument",
  );

  if (!open) return null;

  return (
    <div className="font-['Inter',ui-sans-serif,system-ui,sans-serif] text-xs tracking-[-0.01em] fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full overflow-hidden border border-[#2a2a2a] bg-[#1f1f1f] text-[#f2efe6] flex max-h-[80vh] max-w-md flex-col">
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-[#2a2a2a] px-4">
          <h2 className="text-sm font-semibold text-[#f2efe6]">
            Project document
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[2px] text-[#a8a496] transition-colors hover:bg-[#262626] hover:text-[#f2efe6] focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 focus-visible:outline-none"
          >
            <X size={16} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto bg-[#151515] p-3.5">
          {projectFiles.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-center text-[#a8a496]">
              <AiOutlineFile size={28} className="text-[#8a8678]" />
              <p className="text-xs">No document uploaded yet</p>
              <p className="text-[11px] text-[#8a8678]">
                Use Upload document to add the building spec.
              </p>
            </div>
          ) : (
            <div title="docs-container" className="flex flex-col gap-1.5">
              {projectFiles.map(({ document: file, bytes }) => (
                <ViewFileModalComp
                  key={file.id}
                  file={file}
                  bytes={bytes}
                  companyId={companyId}
                  projectId={projectId}
                  onDeleted={removeFromList}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
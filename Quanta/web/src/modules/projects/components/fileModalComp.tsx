import { useEffect, useState } from "react";
import { AiOutlineFile } from "react-icons/ai";
import { X } from "lucide-react";
import { getFiles } from "@/modules/projects/api/api";
import { ViewFileModalComp } from "@/modules/projects/components/viewFileModalComp";
import {
  fontClass,
  iconButton,
} from "@/modules/projects/components/projects.styles";
import type {
  DocumentType,
  GetFilesResponse,
} from "@/modules/projects/contracts/projects.response.contracts";

// The three shelves of documents, in the order they are shown
const DOCUMENT_GROUPS: { type: DocumentType; title: string }[] = [
  { type: "companyDocument", title: "Company documents" },
  { type: "projectDocument", title: "Project documents" },
  { type: "userDocument", title: "Personal documents" },
];

/**
 * Lists every document the user can use for a project, grouped by shelf:
 * company documents, this project's documents, and personal documents. These
 * are the same documents the AI assistant reads. Each can be opened or deleted.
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

  if (!open) return null;

  return (
    <div
      className={`${fontClass} fixed inset-0 z-50 flex items-center justify-center bg-[#18181b]/30 p-4 backdrop-blur-sm`}
    >
      <div className="flex max-h-[80vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[#d4d4d8] bg-white text-[#27272a] shadow-[0_24px_60px_rgba(24,24,27,0.18)]">
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-[#e4e4e7] px-4">
          <h2 className="text-sm font-semibold text-[#18181b]">
            Project documents
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={iconButton}
          >
            <X size={16} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto bg-[#f5f5f6] p-3.5">
          {files.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-[#71717a]">
              <AiOutlineFile size={28} className="text-[#a1a1aa]" />
              <p className="text-xs">No documents found</p>
            </div>
          ) : (
            <div title="docs-container" className="flex flex-col gap-3.5">
              {DOCUMENT_GROUPS.map((group) => {
                const groupFiles = files.filter(
                  (item) => item.document.documentType === group.type,
                );

                return (
                  <section
                    key={group.type}
                    className="rounded-xl border border-[#d4d4d8] bg-white"
                  >
                    <div className="flex h-8 items-center justify-between rounded-t-xl border-b border-[#d4d4d8] bg-[#f5f5f6] px-3 text-[11px] font-medium text-[#52525b]">
                      <span>{group.title}</span>
                      <span className="font-normal tabular-nums text-[#71717a]">
                        {groupFiles.length}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1.5 p-2">
                      {groupFiles.length > 0 ? (
                        groupFiles.map(({ document: file, bytes }) => (
                          <ViewFileModalComp
                            key={file.id}
                            file={file}
                            bytes={bytes}
                            companyId={companyId}
                            projectId={projectId}
                            onDeleted={removeFromList}
                          />
                        ))
                      ) : (
                        <p className="px-1 py-1 text-[11px] text-[#a1a1aa]">
                          None
                        </p>
                      )}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
import { useEffect, useState } from "react";
import { AiOutlineFile } from "react-icons/ai";
import { X } from "lucide-react";
import { getFiles } from "@/modules/projects/api/api";
import { ViewFileModalComp } from "@/modules/projects/components/viewFileModalComp";
import {
  fontClass,
  iconButton,
  modalOverlayClass,
  modalPanelClass,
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
    <div className={`${fontClass} ${modalOverlayClass}`}>
      <div className={`${modalPanelClass} flex max-h-[80vh] max-w-2xl flex-col`}>
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-[#2a2a2a] px-4">
          <h2 className="text-sm font-semibold text-[#f2efe6]">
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

        <div className="min-h-0 flex-1 overflow-y-auto bg-[#151515] p-3.5">
          {files.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-[#a8a496]">
              <AiOutlineFile size={28} className="text-[#8a8678]" />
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
                    className="border border-[#2a2a2a] bg-[#1f1f1f]"
                  >
                    <div className="flex h-8 items-center justify-between border-b border-[#2a2a2a] px-3 text-[11px] font-medium uppercase tracking-[0.08em] text-[#a8a496]">
                      <span>{group.title}</span>
                      <span className="font-normal tabular-nums text-[#8a8678]">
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
                        <p className="px-1 py-1 text-[11px] text-[#8a8678]">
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
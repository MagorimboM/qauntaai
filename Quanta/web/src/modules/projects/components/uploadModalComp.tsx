import { useState } from "react";
import { uploadFiles } from "@/modules/projects/api/api";
import {
  fontClass,
  modalOverlayClass,
  modalPanelClass,
  primaryButton,
  secondaryButton,
} from "@/modules/projects/components/projects.styles";

/**
 * Pick one or more files and upload them to the active project. They are saved
 * as project documents: they belong to this project, and the AI assistant uses
 * them when answering questions inside it.
 */

// TODO :: then concept now is to upload project document spec...
// TODO :: Atn the begining to upload company policy
export function UploadModalComp({
  companyId,
  projectId,
  closeModal,
}: {
  companyId: string;
  projectId: string;
  closeModal: () => void;
}) {
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target.files) return;
    setFiles(Array.from(e.target.files));
  }

  async function uploadSelectedFiles() {
    //! TODO :: Reload the file upon success uploading confirmation;
    //  - Upon success from loading a file fetch the newley uploaded file from the backend: then file information includes the id.

    if (files.length === 0 || isUploading) return;
    setError(null);
    setIsUploading(true);

    try {
      const response = await uploadFiles({
        companyId,
        projectId,
        documentType: "projectDocument",
        files,
      });

      if (response.success) {
        closeModal();
        return;
      }
      setError(response.message || "Upload failed. Please try again.");
    } catch {
      setError("Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div
      className={`${fontClass} ${modalOverlayClass}`}
      // Don't let a stray click close the modal mid-upload
      onClick={isUploading ? undefined : closeModal}
    >
      <div
        className={`${modalPanelClass} max-w-xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex h-12 items-center border-b border-[#2a2a2a] px-4">
          <h2 className="text-sm font-semibold text-[#f2efe6]">
            Upload project files
          </h2>
        </div>

        <div className="space-y-3 bg-[#151515] p-3.5">
          <input
            title="project-file-upload"
            type="file"
            multiple
            onChange={handleFileChange}
            className="w-full rounded-[2px] border border-dashed border-[#2e2e2e] bg-[#1f1f1f] p-3 text-xs text-[#a8a496] file:mr-3 file:h-7 file:cursor-pointer file:rounded-[2px] file:border-0 file:bg-[#f4e0ad] file:px-3 file:text-xs file:font-semibold file:text-[#1f1f1f] hover:file:bg-[#fff1cc]"
          />

          {files.length > 0 ? (
            <div className="overflow-hidden border border-[#2a2a2a] bg-[#1f1f1f]">
              <div className="flex h-8 items-center border-b border-[#2a2a2a] px-3 text-[11px] font-medium uppercase tracking-[0.08em] text-[#a8a496]">
                Selected files ({files.length})
              </div>
              <div className="max-h-48 overflow-y-auto">
                {files.map((file) => (
                  <div
                    key={`${file.name}-${file.size}`}
                    className="flex h-8 items-center border-b border-[#2a2a2a] px-3 text-xs text-[#f2efe6] last:border-b-0"
                  >
                    <span className="truncate">{file.name}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div className="flex h-14 items-center justify-between gap-3 border-t border-[#2a2a2a] px-4">
          <p className="min-w-0 truncate text-xs text-[#ff8a7a]">{error}</p>
          <div className="flex shrink-0 gap-2">
            <button
              onClick={closeModal}
              disabled={isUploading}
              className={secondaryButton}
            >
              Cancel
            </button>
            <button
              onClick={uploadSelectedFiles}
              disabled={files.length === 0 || isUploading}
              className={primaryButton}
            >
              {isUploading
                ? "Uploading..."
                : `Upload${files.length > 0 ? ` (${files.length})` : ""}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
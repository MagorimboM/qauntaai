import { useState } from "react";
import { uploadFiles } from "@/modules/projects/api/api";
import {
  fontClass,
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
      className={`${fontClass} fixed inset-0 z-50 flex items-center justify-center bg-[#18181b]/30 p-4 backdrop-blur-sm`}
      // Don't let a stray click close the modal mid-upload
      onClick={isUploading ? undefined : closeModal}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-xl border border-[#d4d4d8] bg-white text-[#27272a] shadow-[0_24px_60px_rgba(24,24,27,0.18)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex h-12 items-center border-b border-[#e4e4e7] px-4">
          <h2 className="text-sm font-semibold text-[#18181b]">
            Upload project files
          </h2>
        </div>

        <div className="space-y-3 bg-[#f5f5f6] p-3.5">
          <input
            title="project-file-upload"
            type="file"
            multiple
            onChange={handleFileChange}
            className="w-full rounded-xl border border-dashed border-[#d4d4d8] bg-white p-3 text-xs text-[#52525b] file:mr-3 file:h-7 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#c2410c] file:px-3 file:text-xs file:font-medium file:text-white hover:file:bg-[#9a3412]"
          />

          {files.length > 0 ? (
            <div className="overflow-hidden rounded-xl border border-[#d4d4d8] bg-white">
              <div className="flex h-8 items-center border-b border-[#d4d4d8] bg-[#f5f5f6] px-3 text-[11px] font-medium text-[#52525b]">
                Selected files ({files.length})
              </div>
              <div className="max-h-48 overflow-y-auto">
                {files.map((file) => (
                  <div
                    key={`${file.name}-${file.size}`}
                    className="flex h-8 items-center border-b border-[#f0f0f1] px-3 text-xs text-[#27272a] last:border-b-0"
                  >
                    <span className="truncate">{file.name}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div className="flex h-14 items-center justify-between gap-3 border-t border-[#e4e4e7] px-4">
          <p className="min-w-0 truncate text-xs text-[#b91c1c]">{error}</p>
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
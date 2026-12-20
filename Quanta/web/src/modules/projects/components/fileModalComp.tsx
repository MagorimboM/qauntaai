/**
 * fileModalComp.tsx
 *
 * FileModalComp: a pop-up that lists the active project's uploaded document
 * (the building spec). Each document can be opened in a viewer or deleted. The
 * list is loaded each time the pop-up opens.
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
  const [projectFiles, setProjectFiles] = useState<GetFilesResponse>();

  // Load the list every time the pop-up opens (not just once), so a file that
  // was uploaded or deleted since is reflected without refreshing the browser
  useEffect(() => {
    if (!open) return;
    async function getCurrentProjectFiles() {
      const response = await getFiles({
        companyId: companyId,
        projectId: projectId,
      });
      // store project details
      setProjectFiles(response);
      console.log("here are the files", response[0].document);
    }
    getCurrentProjectFiles();
  }, [open, companyId, projectId]);

  if (open == true) {
    if (projectFiles != undefined && projectFiles.length == 0) {
      return (
        <div className="fixed inset-0 z-100 flex h-full w-full items-center justify-center bg-[#151515]/60 p-3 backdrop-blur-md font-['Inter',ui-sans-serif,system-ui,sans-serif]">
          <div className="flex w-full max-w-[460px] flex-col border border-[#2a2a2a] bg-[#1f1f1f] shadow-[0_20px_70px_rgba(0,0,0,.5)]">
            <div className="flex h-12 shrink-0 items-center justify-end border-b border-[#2a2a2a] px-4">
              <button
                type="button"
                aria-label="Close"
                className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[2px] text-[#a8a496] transition-colors hover:bg-[#262626] hover:text-[#f2efe6] focus-visible:ring-2 focus-visible:ring-[#f2efe6]/30 focus-visible:outline-none"
                onClick={() => onClose()}
              >
                <X size={16} />
              </button>
            </div>
            <div className="flex flex-col items-center gap-3 px-8 py-10 text-center">
              <span className="flex size-12 items-center justify-center border border-[#3a3935] bg-[#242424] text-[#8a8678]">
                <AiOutlineFile size={22} />
              </span>
              <h1 className="text-base font-semibold text-[#f2efe6]">
                It appears you have not loaded up your project spec
              </h1>
              <p className="max-w-[340px] text-xs leading-[1.7] text-[#a8a496]">
                Upload 1 project spec to view its contents and for ai to answer
                the questions based off it.
              </p>
            </div>
          </div>
        </div>
      );
    } else {
      return (
        <>
          <div className="fixed inset-0 z-100 flex h-full w-full items-center justify-center bg-[#151515]/60 p-3 backdrop-blur-md font-['Inter',ui-sans-serif,system-ui,sans-serif]">
            <div className="flex max-h-full w-full max-w-[560px] flex-col border border-[#2a2a2a] bg-[#1f1f1f] shadow-[0_20px_70px_rgba(0,0,0,.5)]">
              <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#2a2a2a] px-5 py-4">
                <div className="flex flex-col">
                  <h1 className="text-lg font-semibold tracking-[-.02em] text-[#f2efe6]">
                    Uploaded Project Documents
                  </h1>
                </div>
                <button
                  type="button"
                  aria-label="Close"
                  className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[2px] text-[#a8a496] transition-colors hover:bg-[#262626] hover:text-[#f2efe6] focus-visible:ring-2 focus-visible:ring-[#f2efe6]/30 focus-visible:outline-none"
                  onClick={() => onClose()}
                >
                  <X size={16} />
                </button>
              </div>

              <div className="overflow-y-auto p-5">
                {projectFiles === undefined ? (
                  <p className="text-xs text-[#a8a496]">Loading documents…</p>
                ) : null}
                <ul className="flex flex-col gap-2">
                  {projectFiles?.map((file, key) => (
                    <li key={key}>
                      <ViewFileModalComp
                        file={file.document}
                        bytes={file.bytes}
                        companyId={companyId}
                        projectId={projectId}
                        onDeleted={(documentId) =>
                          setProjectFiles((files) =>
                            files?.filter((f) => f.document.id !== documentId),
                          )
                        }
                      />
                    </li>
                  ))}
                </ul>
              </div>

              <p className="shrink-0 border-t border-[#2a2a2a] px-5 py-3 text-[11px] leading-[1.6] text-[#8a8678]">
                The AI assistant reads this document to answer your questions.
              </p>
            </div>
          </div>
        </>
      );
    }
  }

  return null;
}
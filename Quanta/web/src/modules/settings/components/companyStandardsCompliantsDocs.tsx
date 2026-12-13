/**
 * companyStandardsCompliantsDocs.tsx
 *
 * CompanyStandardsComplianceDocs: the list of the company's standards and
 * compliance documents. Read-only for now.
 */

import { useEffect, useState } from "react";
import { MdOutlineShield, MdOutlineDescription } from "react-icons/md";
import { getStandardsDocuments } from "@/modules/settings/api/api";
import type { StandardDocument } from "@/modules/settings/contracts/settings.response.contracts";
import { LoadError } from "@/common/components/loadError";
import {
  PanelCenter,
  SettingsPanel,
} from "@/modules/settings/components/settingsPanel";

// TODO :: [feature] Nothing in the app uploads company-level documents yet (the
// projects page only uploads project documents), so this list stays empty until
// an upload exists. Once it does, add here: upload, open a document in a viewer,
// and delete. Deleting needs a backend route that doesn't require a project.

/**
 * The company's standards and compliance documents (company policies,
 * standards, certifications). The AI assistant reads them when answering
 * questions, in every project of the company. Read-only for now.
 */
export function CompanyStandardsComplianceDocs({
  companyId,
}: {
  companyId: string;
}) {
  const [documents, setDocuments] = useState<StandardDocument[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hasError, setHasError] = useState<boolean>(false);
  const [attempt, setAttempt] = useState<number>(0);

  useEffect(() => {
    // `cancelled` stops a slow answer for the previous company from landing late
    let cancelled = false;
    setDocuments([]);
    setIsLoading(true);
    setHasError(false);

    async function loadDocuments() {
      try {
        const result = await getStandardsDocuments({ companyId });
        if (!cancelled) setDocuments(result);
      } catch {
        // apiClient also reports the failure globally
        if (!cancelled) setHasError(true);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadDocuments();
    return () => {
      cancelled = true;
    };
  }, [companyId, attempt]);

  return (
    <SettingsPanel
      icon={<MdOutlineShield size={14} />}
      title="Standards and compliance"
      meta={isLoading ? "" : documents.length}
      className="h-full min-h-[320px]"
    >
      {isLoading ? (
        <PanelCenter>Loading documents…</PanelCenter>
      ) : hasError ? (
        <div className="flex flex-1 items-center justify-center">
          <LoadError
            message="Couldn't load the documents."
            onRetry={() => setAttempt((count) => count + 1)}
          />
        </div>
      ) : documents.length > 0 ? (
        <ul className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          {documents.map((document) => (
            <li
              key={document.id}
              className="flex items-center gap-3 border-b border-[#2a2a2a] px-5 py-3 transition-colors hover:bg-[#242424]"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-[2px] border border-[#2e2e2e] bg-[#151515] text-[#a8a496]">
                <MdOutlineDescription size={18} />
              </span>
              <p className="min-w-0 flex-1 truncate text-sm font-medium text-[#f2efe6]">
                {document.name}
              </p>
              <p className="shrink-0 text-xs tabular-nums text-[#a8a496]">
                Added {new Date(document.uploadedAt).toLocaleDateString()}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <PanelCenter>
          <span className="grid size-10 place-items-center rounded-[2px] border border-[#2e2e2e] bg-[#151515] text-[#8a8678]">
            <MdOutlineShield size={18} />
          </span>
          No standards or compliance documents yet.
        </PanelCenter>
      )}
    </SettingsPanel>
  );
}
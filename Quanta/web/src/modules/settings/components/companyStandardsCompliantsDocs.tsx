import { useEffect, useState } from "react";
import { MdOutlineShield, MdOutlineDescription } from "react-icons/md";
import { getStandardsDocuments } from "@/modules/settings/api/api";
import type { StandardDocument } from "@/modules/settings/contracts/settings.response.contracts";
import { LoadError } from "@/common/components/loadError";
import { SettingsPanel } from "@/modules/settings/components/settingsPanel";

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
    >
      {isLoading ? (
        <p className="px-3.5 py-6 text-[11px] text-[#71717a]">
          Loading documents…
        </p>
      ) : hasError ? (
        <LoadError
          message="Couldn't load the documents."
          onRetry={() => setAttempt((count) => count + 1)}
        />
      ) : documents.length > 0 ? (
        <ul className="flex flex-col">
          {documents.map((document) => (
            <li
              key={document.id}
              className="flex items-center gap-2.5 border-b border-[#f0f0f1] px-3 py-2 transition-colors last:border-b-0 hover:bg-[#fafafa]"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-[#e4e4e7] bg-[#f5f5f6] text-[#71717a]">
                <MdOutlineDescription size={16} />
              </span>
              <p className="min-w-0 flex-1 truncate text-xs font-medium text-[#18181b]">
                {document.name}
              </p>
              <p className="shrink-0 text-[11px] tabular-nums text-[#71717a]">
                Added {new Date(document.uploadedAt).toLocaleDateString()}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <div className="grid place-items-center gap-1 px-3.5 py-8 text-center">
          <span className="grid size-8 place-items-center rounded-lg border border-[#e4e4e7] bg-[#f5f5f6] text-[#a1a1aa]">
            <MdOutlineShield size={16} />
          </span>
          <p className="text-[11px] text-[#71717a]">
            No standards or compliance documents yet.
          </p>
        </div>
      )}
    </SettingsPanel>
  );
}
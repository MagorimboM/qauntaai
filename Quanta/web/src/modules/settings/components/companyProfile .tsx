/**
 * companyProfile.tsx
 *
 * CompanyProfile: the company's details (name, type, address, contacts) in a
 * form, saved with the Save button.
 */

import { useEffect, useState } from "react";
import { HiOutlineOfficeBuilding } from "react-icons/hi";
import {
  getCompanyProfile,
  updateCompanyProfile,
} from "@/modules/settings/api/api";
import type { CompanyProfileFields } from "@/modules/settings/contracts/settings.request.contracts";
import type {
  CompanyProfileDetails,
  CompanyProfileFieldConfig,
} from "@/modules/settings/contracts/settings.response.contracts";
import { apiErrorMessage } from "@/common/utils/apiErrorMessage";
import {
  PanelCenter,
  SettingsPanel,
} from "@/modules/settings/components/settingsPanel";

// The editable company details, in the order they are shown. `wide` fields take
// the full row.
const FIELDS: CompanyProfileFieldConfig[] = [
  { key: "name", label: "Company Name", wide: true },
  { key: "companyType", label: "Company Type" },
  { key: "country", label: "Country" },
  { key: "address", label: "Street Address", wide: true },
  { key: "city", label: "City" },
  { key: "state", label: "State" },
  { key: "postcode", label: "Postcode" },
  { key: "phone", label: "Phone", type: "tel" },
  { key: "email", label: "Email", type: "email" },
  { key: "contactName", label: "Contact Name" },
  { key: "contactPhone", label: "Contact Phone", type: "tel" },
  { key: "contactEmail", label: "Contact Email", type: "email" },
];

// The stored company without its id, as the editable fields
function toFields(details: CompanyProfileDetails): CompanyProfileFields {
  const fields = {} as CompanyProfileFields;
  for (const { key } of FIELDS) fields[key] = details[key];
  return fields;
}

/**
 * The company's details: name, type, address and contacts. They are edited in a
 * form and saved with the Save button; Cancel puts back what was last saved.
 * The same details are collected when a company workspace is first created.
 */
export function CompanyProfile({ companyId }: { companyId: string }) {
  // What is stored, and what is in the form right now
  const [saved, setSaved] = useState<CompanyProfileFields | null>(null);
  const [form, setForm] = useState<CompanyProfileFields | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [justSaved, setJustSaved] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    // `cancelled` stops a slow answer for the previous company from landing late
    let cancelled = false;
    setSaved(null);
    setForm(null);

    async function loadProfile() {
      try {
        const fields = toFields(await getCompanyProfile({ companyId }));
        if (cancelled) return;
        setSaved(fields);
        setForm(fields);
      } catch {
        // apiClient already reports the failure; the form stays unavailable
      }
    }

    loadProfile();
    return () => {
      cancelled = true;
    };
  }, [companyId]);

  const hasChanges =
    saved !== null &&
    form !== null &&
    FIELDS.some(({ key }) => form[key] !== saved[key]);

  function updateField(key: keyof CompanyProfileFields, value: string) {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
    setJustSaved(false);
  }

  function cancelChanges() {
    setForm(saved);
    setErrorMessage(null);
    setJustSaved(false);
  }

  async function saveChanges() {
    if (!form) return;
    if (!form.name.trim()) {
      setErrorMessage("The company needs a name.");
      return;
    }

    setErrorMessage(null);
    setIsSaving(true);
    try {
      const fields = toFields(await updateCompanyProfile({ companyId, ...form }));
      setSaved(fields);
      setForm(fields);
      setJustSaved(true);
    } catch (error) {
      setErrorMessage(
        apiErrorMessage(error, "Couldn't save your changes. Please try again."),
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <SettingsPanel
      icon={<HiOutlineOfficeBuilding size={14} />}
      title="Company information"
      footer={
        form ? (
          <div className="flex items-center justify-between gap-3">
            <p
              className={`min-w-0 truncate text-xs ${
                errorMessage ? "text-[#ff8a7a]" : "text-[#a8a496]"
              }`}
              role={errorMessage ? "alert" : undefined}
            >
              {errorMessage ??
                (hasChanges
                  ? "Unsaved changes"
                  : justSaved
                    ? "All changes saved"
                    : "")}
            </p>
            <div className="flex shrink-0 gap-2">
              <button
                onClick={cancelChanges}
                disabled={!hasChanges || isSaving}
                className="inline-flex h-9 cursor-pointer items-center rounded-[2px] border border-[#3a3a3a] bg-transparent px-4 text-sm font-medium text-[#f2efe6] transition-colors hover:bg-[#262626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
              >
                Cancel
              </button>
              <button
                onClick={saveChanges}
                disabled={!hasChanges || isSaving}
                className="inline-flex h-9 cursor-pointer items-center rounded-[2px] bg-[#f4e0ad] px-4 text-sm font-semibold text-[#1f1f1f] transition-colors hover:bg-[#fff1cc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-[#f4e0ad]"
              >
                {isSaving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </div>
        ) : undefined
      }
    >
      {form ? (
        <div className="grid grid-cols-1 gap-x-4 gap-y-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
          {FIELDS.map(({ key, label, type, wide }) => (
            <div key={key} className={wide ? "sm:col-span-2" : ""}>
              <label htmlFor={`company-${key}`} className="mb-1.5 block text-xs font-medium text-[#a8a496]">
                {label}
              </label>
              <input
                id={`company-${key}`}
                type={type ?? "text"}
                value={form[key]}
                onChange={(e) => updateField(key, e.target.value)}
                className="h-9 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-3 text-sm text-[#f2efe6] outline-none [color-scheme:dark] transition-colors placeholder:text-[#8a8678] hover:border-[#3a3a3a] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/20"
              />
            </div>
          ))}
        </div>
      ) : (
        <PanelCenter>Loading company details…</PanelCenter>
      )}
    </SettingsPanel>
  );
}
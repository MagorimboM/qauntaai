import { useEffect, useState } from "react";
import { HiOutlineOfficeBuilding } from "react-icons/hi";
import {
  getCompanyProfile,
  updateCompanyProfile,
} from "@/modules/settings/api/api";
import type { CompanyProfileFields } from "@/modules/settings/contracts/settings.request.contracts";
import type { CompanyProfileDetails } from "@/modules/settings/contracts/settings.response.contracts";
import { apiErrorMessage } from "@/common/utils/apiErrorMessage";
import {
  SettingsPanel,
  settingsInput,
  settingsLabel,
  settingsPrimaryButton,
  settingsSecondaryButton,
} from "@/modules/settings/components/settingsPanel";

// The editable company details, in the order they are shown. `wide` fields take
// the full row.
const FIELDS: {
  key: keyof CompanyProfileFields;
  label: string;
  type?: "text" | "email" | "tel";
  wide?: boolean;
}[] = [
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
              className={`min-w-0 truncate text-[11px] ${
                errorMessage ? "text-[#b91c1c]" : "text-[#71717a]"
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
                className={settingsSecondaryButton}
              >
                Cancel
              </button>
              <button
                onClick={saveChanges}
                disabled={!hasChanges || isSaving}
                className={settingsPrimaryButton}
              >
                {isSaving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </div>
        ) : undefined
      }
    >
      {form ? (
        <div className="grid grid-cols-1 gap-x-3 gap-y-3.5 p-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {FIELDS.map(({ key, label, type, wide }) => (
            <div key={key} className={wide ? "sm:col-span-2" : ""}>
              <label htmlFor={`company-${key}`} className={settingsLabel}>
                {label}
              </label>
              <input
                id={`company-${key}`}
                type={type ?? "text"}
                value={form[key]}
                onChange={(e) => updateField(key, e.target.value)}
                className={settingsInput}
              />
            </div>
          ))}
        </div>
      ) : (
        <p className="px-3.5 py-6 text-[11px] text-[#71717a]">
          Loading company details…
        </p>
      )}
    </SettingsPanel>
  );
}
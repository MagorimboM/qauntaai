/**
 * createCompanyWorkspace.form.tsx
 *
 * CreateCompanyWorkspaceForm: the dialog for creating a company workspace
 * (company details, primary contact and an optional policy PDF).
 */

import React, { useState } from "react";
import { MdClose } from "react-icons/md";
import PhoneInput, { isValidPhoneNumber } from "react-phone-number-input";
import flags from "react-phone-number-input/flags";
import { postNewWorkspace } from "@/modules/workspaceSwitcher/api/api";
import { CreatingWorkspaceModal } from "@/modules/workspaceSwitcher/components/creatingWorkspace.modal";
import type {
  CompanyWorkspaceField,
  CompanyWorkspaceFields,
  CompanyWorkspacePhoneErrors,
} from "@/modules/workspaceSwitcher/contracts/workspaceSwitcher.request.contracts";

// The most a policy PDF can weigh (the backend has the same limit)
const MAX_POLICY_BYTES = 10 * 1024 * 1024;

// TODO :: create modal component showing success in creating workspace

/**
 * The form for a new company workspace. The browser checks the required fields
 * and the email addresses (the `required` prop and type="email") when the user
 * presses Create workspace. The phone numbers are checked with
 * isValidPhoneNumber at the same moment, and a phone's error clears as the user
 * types. The backend checks all of it again.
 *
 * The company's quants takeoff policy is an optional PDF. It is kept in its own
 * state (it isn't text) and checked when it is chosen: it must be a PDF of
 * 10 MB or less. The backend checks it again and reads its text.
 *
 * The phone fields use react-phone-number-input's own PhoneInput: a flag
 * dropdown plus the number. Its stylesheet isn't imported, so it is styled with
 * Tailwind, reaching its parts by their class names:
 *   .PhoneInputCountry        the flag and arrow, with the real <select> laid
 *   .PhoneInputCountrySelect  invisibly over them so a click opens it
 *   .PhoneInputCountryIcon    the flag
 *   .PhoneInputCountrySelectArrow  the small chevron
 *   .PhoneInputInput          the number box
 * It matches the other inputs, and its border turns red when the number is wrong.
 */
export function CreateCompanyWorkspaceForm({
  onClose,
  addToList,
}: {
  onClose: () => void;
  addToList: (newCompany: any) => void;
}) {
  const [form, setForm] = useState<CompanyWorkspaceFields>({
    name: "",
    address: "",
    city: "",
    state: "",
    postcode: "",
    country: "Australia",
    phone: "",
    email: "",
    contactName: "",
    contactPhone: "",
    contactEmail: "",
    companyType: "",
  });

  const [companyPolicyFile, setCompanyPolicyFile] = useState<File | null>(null);
  const [policyFileError, setPolicyFileError] = useState<string | null>(null);

  const [phoneErrors, setPhoneErrors] = useState<CompanyWorkspacePhoneErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showCreatingWorkspaceModal, setShowCreatingWorkspaceModal] =
    useState<boolean>(false);

  // Keeps the chosen file if it's a PDF under the size limit. Otherwise it
  // shows why and keeps nothing.
  function saveUploadedCompanyPolicy(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const uploadedFile = event.target.files?.[0];
    if (!uploadedFile) {
      setCompanyPolicyFile(null);
      setPolicyFileError(null);
      return;
    }

    const looksLikePdf =
      uploadedFile.type === "application/pdf" ||
      uploadedFile.name.toLowerCase().endsWith(".pdf");

    if (!looksLikePdf) {
      setCompanyPolicyFile(null);
      setPolicyFileError("The policy must be a PDF.");
    } else if (uploadedFile.size > MAX_POLICY_BYTES) {
      setCompanyPolicyFile(null);
      setPolicyFileError("The policy must be 10 MB or smaller.");
    } else {
      setCompanyPolicyFile(uploadedFile);
      setPolicyFileError(null);
    }
  }

  function updateField(field: CompanyWorkspaceField, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  // Runs once the browser is happy with the required fields and the emails
  async function submitForm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // The company phone is required (the browser checks it is filled in); the
    // contact phone may be empty. Either one must be a real number.
    const newPhoneErrors: CompanyWorkspacePhoneErrors = {};
    if (!isValidPhoneNumber(form.phone)) {
      newPhoneErrors.phone = "Enter a valid phone number.";
    }
    if (form.contactPhone !== "" && !isValidPhoneNumber(form.contactPhone)) {
      newPhoneErrors.contactPhone = "Enter a valid phone number.";
    }
    setPhoneErrors(newPhoneErrors);
    if (newPhoneErrors.phone || newPhoneErrors.contactPhone || policyFileError) {
      return;
    }

    setSubmitError(null);
    setShowCreatingWorkspaceModal(true);
    try {
      // Send the values trimmed (the phones are already in +61 form) and the
      // policy file, if one was chosen
      const data = Object.fromEntries(
        Object.entries(form).map(([field, value]) => [field, value.trim()]),
      ) as CompanyWorkspaceFields;
      const response = await postNewWorkspace(
        data,
        companyPolicyFile ?? undefined,
      );
      if (!response) {
        setSubmitError("Couldn't create the workspace. Please try again.");
        return;
      }
      addToList(response);
      onClose();
    } catch (error: any) {
      // Show the backend's reason when it gives one (a name already used, a
      // PDF it couldn't read), otherwise a general message
      const message = error?.response?.data?.message;
      setSubmitError(
        typeof message === "string"
          ? message
          : "Couldn't create the workspace. Please try again.",
      );
    } finally {
      setShowCreatingWorkspaceModal(false);
    }
  }

  return (
    <>
      <div
        title="background"
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-6 backdrop-blur-sm font-['Inter',ui-sans-serif,system-ui,sans-serif] text-sm tracking-[-0.01em]"
        onClick={onClose}
      >
        <form
          title="create-workspace-form"
          onSubmit={submitForm}
          onClick={(e) => e.stopPropagation()}
          className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-none border border-[#2a2a2a] bg-[#1f1f1f] text-[#f2efe6] shadow-[0_24px_60px_rgba(0,0,0,0.6)]"
        >
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#2a2a2a] px-5">
            <h1 className="text-[15px] font-semibold tracking-[-0.01em] text-[#f2efe6]">
              Create company workspace
            </h1>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="grid size-8 cursor-pointer place-items-center rounded-[2px] text-[#a8a496] transition-colors hover:bg-[#262626] hover:text-[#f2efe6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/40"
            >
              <MdClose size={16} />
            </button>
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 py-4">
            <div>
              <label htmlFor="company-name" className="mb-1 block text-[13px] text-[#a8a496]">
                Company Name<span className="ml-0.5 text-[#ff8a7a]">*</span>
              </label>
              <input
                id="company-name"
                title="company-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                className="h-9 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-3 text-sm text-[#f2efe6] outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/15"
              />
            </div>
            <div>
              <label htmlFor="company-address" className="mb-1 block text-[13px] text-[#a8a496]">
                Address<span className="ml-0.5 text-[#ff8a7a]">*</span>
              </label>
              <input
                id="company-address"
                title="company-address"
                type="text"
                required
                value={form.address}
                onChange={(e) => updateField("address", e.target.value)}
                className="h-9 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-3 text-sm text-[#f2efe6] outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/15"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="company-city" className="mb-1 block text-[13px] text-[#a8a496]">
                  City<span className="ml-0.5 text-[#ff8a7a]">*</span>
                </label>
                <input
                  id="company-city"
                  title="company-city"
                  type="text"
                  required
                  value={form.city}
                  onChange={(e) => updateField("city", e.target.value)}
                  className="h-9 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-3 text-sm text-[#f2efe6] outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/15"
                />
              </div>
              <div>
                <label htmlFor="company-state" className="mb-1 block text-[13px] text-[#a8a496]">
                  State<span className="ml-0.5 text-[#ff8a7a]">*</span>
                </label>
                <input
                  id="company-state"
                  title="company-state"
                  type="text"
                  required
                  value={form.state}
                  onChange={(e) => updateField("state", e.target.value)}
                  className="h-9 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-3 text-sm text-[#f2efe6] outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/15"
                />
              </div>
              <div>
                <label htmlFor="company-postcode" className="mb-1 block text-[13px] text-[#a8a496]">
                  Postcode<span className="ml-0.5 text-[#ff8a7a]">*</span>
                </label>
                <input
                  id="company-postcode"
                  title="company-postcode"
                  type="text"
                  required
                  value={form.postcode}
                  onChange={(e) => updateField("postcode", e.target.value)}
                  className="h-9 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-3 text-sm text-[#f2efe6] outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/15"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="company-country" className="mb-1 block text-[13px] text-[#a8a496]">
                  Country<span className="ml-0.5 text-[#ff8a7a]">*</span>
                </label>
                <input
                  id="company-country"
                  title="company-country"
                  type="text"
                  required
                  value={form.country}
                  onChange={(e) => updateField("country", e.target.value)}
                  className="h-9 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-3 text-sm text-[#f2efe6] outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/15"
                />
              </div>
              <div>
                <label htmlFor="company-type" className="mb-1 block text-[13px] text-[#a8a496]">
                  Company Type<span className="ml-0.5 text-[#ff8a7a]">*</span>
                </label>
                <input
                  id="company-type"
                  title="company-type"
                  type="text"
                  required
                  value={form.companyType}
                  onChange={(e) => updateField("companyType", e.target.value)}
                  className="h-9 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-3 text-sm text-[#f2efe6] outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/15"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="company-phone-number" className="mb-1 block text-[13px] text-[#a8a496]">
                  Phone Number<span className="ml-0.5 text-[#ff8a7a]">*</span>
                </label>
                <PhoneInput
                  id="company-phone-number"
                  title="company-phone-number"
                  defaultCountry="AU"
                  flags={flags}
                  placeholder="0412 345 678"
                  required
                  value={form.phone}
                  // PhoneInput gives undefined for an empty box; the form keeps ""
                  onChange={(value) => {
                    updateField("phone", value ?? "");
                    setPhoneErrors((prev) => ({ ...prev, phone: undefined }));
                  }}
                  aria-invalid={phoneErrors.phone !== undefined}
                  className={`flex h-9 w-full items-center gap-2 rounded-[2px] border bg-[#151515] px-3 transition-[border-color,box-shadow] duration-150 focus-within:ring-2 ${
                    phoneErrors.phone
                      ? "border-[#ff8a7a] focus-within:border-[#ff8a7a] focus-within:ring-[#ff8a7a]/15"
                      : "border-[#2e2e2e] focus-within:border-[#f4e0ad] focus-within:ring-[#f4e0ad]/15"
                  } [&_.PhoneInputCountry]:relative [&_.PhoneInputCountry]:flex [&_.PhoneInputCountry]:shrink-0 [&_.PhoneInputCountry]:items-center [&_.PhoneInputCountry]:gap-1.5 [&_.PhoneInputCountrySelect]:absolute [&_.PhoneInputCountrySelect]:inset-0 [&_.PhoneInputCountrySelect]:z-10 [&_.PhoneInputCountrySelect]:cursor-pointer [&_.PhoneInputCountrySelect]:opacity-0 [&_.PhoneInputCountryIcon]:h-3.5 [&_.PhoneInputCountryIcon]:w-5 [&_.PhoneInputCountryIcon]:overflow-hidden [&_.PhoneInputCountryIcon]:rounded-[2px] [&_.PhoneInputCountryIcon]:shadow-[0_0_0_1px_rgba(255,255,255,0.18)] [&_.PhoneInputCountryIcon_svg]:block [&_.PhoneInputCountryIcon_svg]:h-full [&_.PhoneInputCountryIcon_svg]:w-full [&_.PhoneInputCountrySelectArrow]:-mt-0.5 [&_.PhoneInputCountrySelectArrow]:size-1.5 [&_.PhoneInputCountrySelectArrow]:rotate-45 [&_.PhoneInputCountrySelectArrow]:border-b-[1.5px] [&_.PhoneInputCountrySelectArrow]:border-r-[1.5px] [&_.PhoneInputCountrySelectArrow]:border-[#a8a496] [&_.PhoneInputInput]:h-full [&_.PhoneInputInput]:w-full [&_.PhoneInputInput]:min-w-0 [&_.PhoneInputInput]:bg-transparent [&_.PhoneInputInput]:text-sm [&_.PhoneInputInput]:text-[#f2efe6] [&_.PhoneInputInput]:outline-none [&_.PhoneInputInput]:placeholder:text-[#8a8678]`}
                />
                {phoneErrors.phone ? (
                  <p className="mt-1 text-[13px] text-[#ff8a7a]">{phoneErrors.phone}</p>
                ) : null}
              </div>
              <div>
                <label htmlFor="company-email" className="mb-1 block text-[13px] text-[#a8a496]">
                  Email<span className="ml-0.5 text-[#ff8a7a]">*</span>
                </label>
                <input
                  id="company-email"
                  title="company-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  className="h-9 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-3 text-sm text-[#f2efe6] outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/15"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="company-policy-file-upload"
                className="mb-1 block text-[13px] text-[#a8a496]"
              >
                Company Quants Takeoff Policy
              </label>
              <input
                id="company-policy-file-upload"
                title="company-policy-file-upload"
                type="file"
                accept=".pdf,application/pdf"
                onChange={saveUploadedCompanyPolicy}
                aria-invalid={policyFileError !== null}
                className={`block w-full cursor-pointer overflow-hidden rounded-[2px] border bg-[#151515] text-sm text-[#a8a496] transition-[border-color,box-shadow] duration-150 focus:outline-none focus:ring-2 ${
                  policyFileError !== null
                    ? "border-[#ff8a7a] focus:ring-[#ff8a7a]/15"
                    : "border-[#2e2e2e] focus:border-[#f4e0ad] focus:ring-[#f4e0ad]/15"
                } file:mr-3 file:h-9 file:cursor-pointer file:border-0 file:border-r file:border-[#2e2e2e] file:bg-[#262626] file:px-3 file:text-sm file:font-medium file:text-[#f2efe6] hover:file:bg-[#2e2e2e]`}
              />
              <p className="mt-1 text-[13px] text-[#a8a496]">
                Optional. A PDF up to 10 MB.
              </p>
              {policyFileError ? (
                <p className="mt-1 text-[13px] text-[#ff8a7a]">{policyFileError}</p>
              ) : null}
            </div>

            <div className="flex flex-col gap-3 border-t border-[#2a2a2a] pt-4">
              <p className="text-[13px] font-medium text-[#f2efe6]">
                Primary contact
              </p>
              <div>
                <label htmlFor="company-contact-name" className="mb-1 block text-[13px] text-[#a8a496]">
                  Contact Name<span className="ml-0.5 text-[#ff8a7a]">*</span>
                </label>
                <input
                  id="company-contact-name"
                  title="company-contact-name"
                  type="text"
                  required
                  value={form.contactName}
                  onChange={(e) => updateField("contactName", e.target.value)}
                  className="h-9 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-3 text-sm text-[#f2efe6] outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/15"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="company-contact-phone" className="mb-1 block text-[13px] text-[#a8a496]">
                    Contact Phone
                  </label>
                  <PhoneInput
                    id="company-contact-phone"
                    title="company-contact-phone"
                    defaultCountry="AU"
                    flags={flags}
                    placeholder="0412 345 678"
                    value={form.contactPhone}
                    // PhoneInput gives undefined for an empty box; the form keeps ""
                    onChange={(value) => {
                      updateField("contactPhone", value ?? "");
                      setPhoneErrors((prev) => ({ ...prev, contactPhone: undefined }));
                    }}
                    aria-invalid={phoneErrors.contactPhone !== undefined}
                    className={`flex h-9 w-full items-center gap-2 rounded-[2px] border bg-[#151515] px-3 transition-[border-color,box-shadow] duration-150 focus-within:ring-2 ${
                      phoneErrors.contactPhone
                        ? "border-[#ff8a7a] focus-within:border-[#ff8a7a] focus-within:ring-[#ff8a7a]/15"
                        : "border-[#2e2e2e] focus-within:border-[#f4e0ad] focus-within:ring-[#f4e0ad]/15"
                    } [&_.PhoneInputCountry]:relative [&_.PhoneInputCountry]:flex [&_.PhoneInputCountry]:shrink-0 [&_.PhoneInputCountry]:items-center [&_.PhoneInputCountry]:gap-1.5 [&_.PhoneInputCountrySelect]:absolute [&_.PhoneInputCountrySelect]:inset-0 [&_.PhoneInputCountrySelect]:z-10 [&_.PhoneInputCountrySelect]:cursor-pointer [&_.PhoneInputCountrySelect]:opacity-0 [&_.PhoneInputCountryIcon]:h-3.5 [&_.PhoneInputCountryIcon]:w-5 [&_.PhoneInputCountryIcon]:overflow-hidden [&_.PhoneInputCountryIcon]:rounded-[2px] [&_.PhoneInputCountryIcon]:shadow-[0_0_0_1px_rgba(255,255,255,0.18)] [&_.PhoneInputCountryIcon_svg]:block [&_.PhoneInputCountryIcon_svg]:h-full [&_.PhoneInputCountryIcon_svg]:w-full [&_.PhoneInputCountrySelectArrow]:-mt-0.5 [&_.PhoneInputCountrySelectArrow]:size-1.5 [&_.PhoneInputCountrySelectArrow]:rotate-45 [&_.PhoneInputCountrySelectArrow]:border-b-[1.5px] [&_.PhoneInputCountrySelectArrow]:border-r-[1.5px] [&_.PhoneInputCountrySelectArrow]:border-[#a8a496] [&_.PhoneInputInput]:h-full [&_.PhoneInputInput]:w-full [&_.PhoneInputInput]:min-w-0 [&_.PhoneInputInput]:bg-transparent [&_.PhoneInputInput]:text-sm [&_.PhoneInputInput]:text-[#f2efe6] [&_.PhoneInputInput]:outline-none [&_.PhoneInputInput]:placeholder:text-[#8a8678]`}
                  />
                  {phoneErrors.contactPhone ? (
                    <p className="mt-1 text-[13px] text-[#ff8a7a]">{phoneErrors.contactPhone}</p>
                  ) : null}
                </div>
                <div>
                  <label htmlFor="company-contact-email" className="mb-1 block text-[13px] text-[#a8a496]">
                    Contact Email
                  </label>
                  <input
                    id="company-contact-email"
                    title="company-contact-email"
                    type="email"
                    value={form.contactEmail}
                    onChange={(e) => updateField("contactEmail", e.target.value)}
                    className="h-9 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-3 text-sm text-[#f2efe6] outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/15"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#2a2a2a] bg-[#1a1a1a] px-5 py-3">
            <p className="min-w-0 truncate text-[13px] text-[#ff8a7a]" role="alert">
              {submitError}
            </p>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[2px] border border-[#3a3a3a] bg-transparent px-3.5 text-sm font-medium text-[#f2efe6] transition-colors hover:bg-[#262626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/40 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={showCreatingWorkspaceModal}
                className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[2px] bg-[#f4e0ad] px-4 text-sm font-semibold text-[#1f1f1f] transition-colors hover:bg-[#fff1cc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/40 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Create workspace
              </button>
            </div>
          </div>
        </form>
      </div>

      <CreatingWorkspaceModal show={showCreatingWorkspaceModal} />
    </>
  );
}
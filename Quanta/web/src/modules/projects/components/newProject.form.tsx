/**
 * newProject.form.tsx
 *
 * NewProjectForm: the pop-up form for creating a project. It has a "Project
 * details" section (including the site class and wind class dropdowns, loaded
 * from the company's own lists) and a "Client details" section. A valid form
 * is sent to the backend and the new project is added to the projects list.
 *
 * Required fields use the browser's own checks (the `required` prop, and an
 * email input for the email); the phone numbers are also checked here.
 */

import { useEffect, useState } from "react";
import { MdClose } from "react-icons/md";
import PhoneInput, { isValidPhoneNumber } from "react-phone-number-input";
import flags from "react-phone-number-input/flags";
import {
  createNewProject,
  getSiteAndWindClasses,
} from "@/modules/projects/api/api";
import type { CreateNewProjectRequest } from "@/modules/projects/contracts/projects.request.contracts";
import type {
  ProjectSummary,
  windClass, siteClass
} from "@/modules/projects/contracts/projects.response.contracts";
import { getActiveScope } from "@/common/storage/activeScope";

/**
 * The form for a new project. The browser checks every required field and the
 * email when the user clicks Create new project, and tells them which one is
 * missing. The two phone numbers are checked as well, and show a message under
 * the box when the number is wrong.
 *
 * The site class and wind class are chosen from the company's own lists
 * (loaded when the form opens). A project has one of each.
 *
 * TODO :: [feature] The design also has building class and an optional due
 * date. They are not on the request contract yet, so they are not
 * here. Add them there first, then a field each.
 */
export function NewProjectForm({
  onClose,
  addToProjectList,
}: {
  onClose: () => void;
  addToProjectList: (project: ProjectSummary) => void;
}) {
  // The same source as every other screen (it used to read localStorage directly)
  const { companyId } = getActiveScope();
  const [newProjectForm, setProjectForm] = useState<CreateNewProjectRequest>({
    projectState: "",
    projectCountry: "",
    projectNumber: "",
    projectName: "",
    projectDescription: "",
    projectContactName: "",
    projectPhoneNumber: "",
    projectAddress: "",
    projectCity: "",
    projectPostCode: null,
    projectType: "",
    projectContact: null,
    clientName: "",
    clientEmail: "",
    clientPhoneNumber: "",
    siteClassId: "",
    windClassId: "",
  });

  // The choices for the two class dropdowns
  const [siteClasses, setSiteClasses] = useState<siteClass[]>([]);
  const [windClasses, setWindClasses] = useState<windClass[]>([]);
  const [classesLoaded, setClassesLoaded] = useState<boolean>(false);

  // A message under a phone box when its number is wrong
  const [phoneErrors, setPhoneErrors] = useState<
    Partial<Record<"projectPhoneNumber" | "clientPhoneNumber", string>>
  >({});
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  function updateForm(field: keyof CreateNewProjectRequest, value: string) {
    setProjectForm((prev) => ({ ...prev, [field]: value }));
  }

  async function submitNewProjectForm() {
    if (!companyId) return;

    // The browser has already checked the required fields and the email
    const phoneProblems: typeof phoneErrors = {};
    if (!isValidPhoneNumber(newProjectForm.projectPhoneNumber))
      phoneProblems.projectPhoneNumber = "Enter a valid phone number.";
    if (!isValidPhoneNumber(newProjectForm.clientPhoneNumber))
      phoneProblems.clientPhoneNumber = "Enter a valid phone number.";
    setPhoneErrors(phoneProblems);
    if (Object.keys(phoneProblems).length > 0) return;

    setSubmitError(null);
    setIsSaving(true);
    try {
      const response = await createNewProject(companyId, newProjectForm);
      if (response) {
        addToProjectList(response);
        onClose();
      } else {
        setSubmitError("Couldn't create the project. Please try again.");
      }
    } catch {
      setSubmitError("Couldn't create the project. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  useEffect(() => {
    async function fetchSiteAndWindClasses() {
      if (companyId == null || companyId == undefined) {
        // do nothing
        return;
      }

      try {
        const listOfSiteAndWindClasses = await getSiteAndWindClasses({
          companyId,
        });
        setSiteClasses(listOfSiteAndWindClasses.siteClass ?? []);
        setWindClasses(listOfSiteAndWindClasses.windClass ?? []);
      } finally {
        setClassesLoaded(true);
      }
    }

    fetchSiteAndWindClasses();
  }, [companyId]);

  return (
    <div
      title="new-project-form"
      className="font-['Inter',ui-sans-serif,system-ui,sans-serif] text-xs tracking-[-0.01em] fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitNewProjectForm();
        }}
        className="w-full overflow-hidden border border-[#2a2a2a] bg-[#1f1f1f] text-[#f2efe6] flex max-h-full max-w-4xl flex-col"
      >
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-[#2a2a2a] px-4">
          <h1 className="text-sm font-semibold text-[#f2efe6]">New project</h1>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[2px] text-[#a8a496] transition-colors hover:bg-[#262626] hover:text-[#f2efe6] focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 focus-visible:outline-none"
          >
            <MdClose size={16} />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto bg-[#151515] p-3.5">
          {/* The phone fields use react-phone-number-input's own PhoneInput: a flag
              dropdown plus the number. Its stylesheet isn't imported, so it is
              styled here with Tailwind, reaching its parts by their class names:
              .PhoneInputCountry (flag and arrow), .PhoneInputCountrySelect (the
              real <select>, invisible over them), .PhoneInputCountryIcon (flag),
              .PhoneInputCountrySelectArrow (chevron), .PhoneInputInput (number
              box). The border turns red when the number is wrong. */}
          <div title="project-details">
            <section className="flex flex-col border border-[#2a2a2a] bg-[#1f1f1f]">
              <div className="flex h-8 items-center border-b border-[#2a2a2a] px-3 text-[11px] font-medium uppercase tracking-[0.08em] text-[#a8a496]">
                Project details
              </div>
              <div className="grid grid-cols-3 gap-3 p-3">
              <div>
                <label htmlFor="project-name" className="mb-1 block text-[11px] font-medium text-[#a8a496]">
                  Name
                  <span className="ml-0.5 text-[#ff8a7a]">*</span>
                </label>
                <input
                  id="project-name"
                  title="project-name"
                  type="text"
                  required
                  className="h-8 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-2.5 text-xs text-[#f2efe6] placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:outline-none focus:ring-2 focus:ring-[#f4e0ad]/20"
                  value={newProjectForm.projectName ?? ""}
                  onChange={(e) => updateForm("projectName", e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="project-description" className="mb-1 block text-[11px] font-medium text-[#a8a496]">
                  Description
                  <span className="ml-0.5 text-[#ff8a7a]">*</span>
                </label>
                <input
                  id="project-description"
                  title="project-description"
                  type="text"
                  required
                  className="h-8 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-2.5 text-xs text-[#f2efe6] placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:outline-none focus:ring-2 focus:ring-[#f4e0ad]/20"
                  value={newProjectForm.projectDescription ?? ""}
                  onChange={(e) => updateForm("projectDescription", e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="project-type" className="mb-1 block text-[11px] font-medium text-[#a8a496]">
                  Project type
                  <span className="ml-0.5 text-[#ff8a7a]">*</span>
                </label>
                <input
                  id="project-type"
                  title="project-type"
                  type="text"
                  required
                  className="h-8 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-2.5 text-xs text-[#f2efe6] placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:outline-none focus:ring-2 focus:ring-[#f4e0ad]/20"
                  value={newProjectForm.projectType ?? ""}
                  onChange={(e) => updateForm("projectType", e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="project-site-contact-name" className="mb-1 block text-[11px] font-medium text-[#a8a496]">
                  Site contact
                  <span className="ml-0.5 text-[#ff8a7a]">*</span>
                </label>
                <input
                  id="project-site-contact-name"
                  title="project-site-contact-name"
                  type="text"
                  required
                  className="h-8 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-2.5 text-xs text-[#f2efe6] placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:outline-none focus:ring-2 focus:ring-[#f4e0ad]/20"
                  value={newProjectForm.projectContactName ?? ""}
                  onChange={(e) => updateForm("projectContactName", e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="project-address" className="mb-1 block text-[11px] font-medium text-[#a8a496]">
                  Site address
                  <span className="ml-0.5 text-[#ff8a7a]">*</span>
                </label>
                <input
                  id="project-address"
                  title="project-address"
                  type="text"
                  required
                  className="h-8 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-2.5 text-xs text-[#f2efe6] placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:outline-none focus:ring-2 focus:ring-[#f4e0ad]/20"
                  value={newProjectForm.projectAddress ?? ""}
                  onChange={(e) => updateForm("projectAddress", e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="project-site-contact-phone" className="mb-1 block text-[11px] font-medium text-[#a8a496]">
                  Contact phone
                  <span className="ml-0.5 text-[#ff8a7a]">*</span>
                </label>
                <PhoneInput
                  id="project-site-contact-phone"
                  title="project-site-contact-phone"
                  defaultCountry="AU"
                  flags={flags}
                  placeholder="0412 345 678"
                  required
                  value={newProjectForm.projectPhoneNumber}
                  // PhoneInput gives undefined for an empty box; the form keeps ""
                  onChange={(value) => {
                    updateForm("projectPhoneNumber", value ?? "");
                    setPhoneErrors((prev) => ({ ...prev, projectPhoneNumber: undefined }));
                  }}
                  aria-invalid={phoneErrors.projectPhoneNumber !== undefined}
                  className={`flex h-8 w-full items-center gap-2 rounded-[2px] border bg-[#151515] px-2.5 transition-colors focus-within:ring-2 [&_.PhoneInputCountry]:relative [&_.PhoneInputCountry]:flex [&_.PhoneInputCountry]:shrink-0 [&_.PhoneInputCountry]:items-center [&_.PhoneInputCountry]:gap-1.5 [&_.PhoneInputCountrySelect]:absolute [&_.PhoneInputCountrySelect]:inset-0 [&_.PhoneInputCountrySelect]:z-10 [&_.PhoneInputCountrySelect]:cursor-pointer [&_.PhoneInputCountrySelect]:opacity-0 [&_.PhoneInputCountryIcon]:h-3.5 [&_.PhoneInputCountryIcon]:w-5 [&_.PhoneInputCountryIcon]:overflow-hidden [&_.PhoneInputCountryIcon]:rounded-[1px] [&_.PhoneInputCountryIcon]:shadow-[0_0_0_1px_rgba(255,255,255,0.15)] [&_.PhoneInputCountryIcon_svg]:block [&_.PhoneInputCountryIcon_svg]:h-full [&_.PhoneInputCountryIcon_svg]:w-full [&_.PhoneInputCountrySelectArrow]:-mt-0.5 [&_.PhoneInputCountrySelectArrow]:size-1.5 [&_.PhoneInputCountrySelectArrow]:rotate-45 [&_.PhoneInputCountrySelectArrow]:border-b-[1.5px] [&_.PhoneInputCountrySelectArrow]:border-r-[1.5px] [&_.PhoneInputCountrySelectArrow]:border-[#a8a496] [&_.PhoneInputInput]:h-full [&_.PhoneInputInput]:w-full [&_.PhoneInputInput]:min-w-0 [&_.PhoneInputInput]:bg-transparent [&_.PhoneInputInput]:text-xs [&_.PhoneInputInput]:text-[#f2efe6] [&_.PhoneInputInput]:outline-none [&_.PhoneInputInput]:placeholder:text-[#8a8678] ${
                    phoneErrors.projectPhoneNumber
                      ? "border-[#ff8a7a] focus-within:border-[#ff8a7a] focus-within:ring-[#ff8a7a]/20"
                      : "border-[#2e2e2e] focus-within:border-[#f4e0ad] focus-within:ring-[#f4e0ad]/20"
                  }`}
                />
                {phoneErrors.projectPhoneNumber ? (
                  <p className="mt-1 text-[11px] text-[#ff8a7a]">
                    {phoneErrors.projectPhoneNumber}
                  </p>
                ) : null}
              </div>
              <div>
                <label htmlFor="project-city" className="mb-1 block text-[11px] font-medium text-[#a8a496]">
                  City
                  <span className="ml-0.5 text-[#ff8a7a]">*</span>
                </label>
                <input
                  id="project-city"
                  title="project-city"
                  type="text"
                  required
                  className="h-8 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-2.5 text-xs text-[#f2efe6] placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:outline-none focus:ring-2 focus:ring-[#f4e0ad]/20"
                  value={newProjectForm.projectCity ?? ""}
                  onChange={(e) => updateForm("projectCity", e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="project-postcode" className="mb-1 block text-[11px] font-medium text-[#a8a496]">
                  Postcode
                  <span className="ml-0.5 text-[#ff8a7a]">*</span>
                </label>
                <input
                  id="project-postcode"
                  title="project-postcode"
                  type="text"
                  required
                  className="h-8 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-2.5 text-xs text-[#f2efe6] placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:outline-none focus:ring-2 focus:ring-[#f4e0ad]/20"
                  value={newProjectForm.projectPostCode ?? ""}
                  onChange={(e) => updateForm("projectPostCode", e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="project-state" className="mb-1 block text-[11px] font-medium text-[#a8a496]">
                  State
                  <span className="ml-0.5 text-[#ff8a7a]">*</span>
                </label>
                <input
                  id="project-state"
                  title="project-state"
                  type="text"
                  required
                  className="h-8 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-2.5 text-xs text-[#f2efe6] placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:outline-none focus:ring-2 focus:ring-[#f4e0ad]/20"
                  value={newProjectForm.projectState ?? ""}
                  onChange={(e) => updateForm("projectState", e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="project-country" className="mb-1 block text-[11px] font-medium text-[#a8a496]">
                  Country
                  <span className="ml-0.5 text-[#ff8a7a]">*</span>
                </label>
                <input
                  id="project-country"
                  title="project-country"
                  type="text"
                  required
                  className="h-8 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-2.5 text-xs text-[#f2efe6] placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:outline-none focus:ring-2 focus:ring-[#f4e0ad]/20"
                  value={newProjectForm.projectCountry ?? ""}
                  onChange={(e) => updateForm("projectCountry", e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="project-number" className="mb-1 block text-[11px] font-medium text-[#a8a496]">
                  Project number
                  <span className="ml-0.5 text-[#ff8a7a]">*</span>
                </label>
                <input
                  id="project-number"
                  title="project-number"
                  type="text"
                  required
                  className="h-8 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-2.5 text-xs text-[#f2efe6] placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:outline-none focus:ring-2 focus:ring-[#f4e0ad]/20"
                  value={newProjectForm.projectNumber ?? ""}
                  onChange={(e) => updateForm("projectNumber", e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="project-site-class" className="mb-1 block text-[11px] font-medium text-[#a8a496]">
                  Site class
                  <span className="ml-0.5 text-[#ff8a7a]">*</span>
                </label>
                <select
                  id="project-site-class"
                  title="project-site-class"
                  required
                  className="h-8 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-2.5 text-xs text-[#f2efe6] placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:outline-none focus:ring-2 focus:ring-[#f4e0ad]/20 [color-scheme:dark]"
                  value={newProjectForm.siteClassId}
                  onChange={(e) => updateForm("siteClassId", e.target.value)}
                >
                  <option value="">
                    {!classesLoaded
                      ? "Loading…"
                      : siteClasses.length === 0
                        ? "None available"
                        : "Select…"}
                  </option>
                  {siteClasses.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.description
                        ? `${option.name} - ${option.description}`
                        : option.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="project-wind-class" className="mb-1 block text-[11px] font-medium text-[#a8a496]">
                  Wind class
                  <span className="ml-0.5 text-[#ff8a7a]">*</span>
                </label>
                <select
                  id="project-wind-class"
                  title="project-wind-class"
                  required
                  className="h-8 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-2.5 text-xs text-[#f2efe6] placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:outline-none focus:ring-2 focus:ring-[#f4e0ad]/20 [color-scheme:dark]"
                  value={newProjectForm.windClassId}
                  onChange={(e) => updateForm("windClassId", e.target.value)}
                >
                  <option value="">
                    {!classesLoaded
                      ? "Loading…"
                      : windClasses.length === 0
                        ? "None available"
                        : "Select…"}
                  </option>
                  {windClasses.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.description
                        ? `${option.name} - ${option.description}`
                        : option.name}
                    </option>
                  ))}
                </select>
              </div>
              </div>
            </section>
          </div>
          <div title="project-owner-details">
            <section className="flex flex-col border border-[#2a2a2a] bg-[#1f1f1f]">
              <div className="flex h-8 items-center border-b border-[#2a2a2a] px-3 text-[11px] font-medium uppercase tracking-[0.08em] text-[#a8a496]">
                Client details
              </div>
              <div className="grid grid-cols-3 gap-3 p-3">
              <div>
                <label htmlFor="project-client-name" className="mb-1 block text-[11px] font-medium text-[#a8a496]">
                  Name
                  <span className="ml-0.5 text-[#ff8a7a]">*</span>
                </label>
                <input
                  id="project-client-name"
                  title="project-client-name"
                  type="text"
                  required
                  className="h-8 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-2.5 text-xs text-[#f2efe6] placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:outline-none focus:ring-2 focus:ring-[#f4e0ad]/20"
                  value={newProjectForm.clientName ?? ""}
                  onChange={(e) => updateForm("clientName", e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="project-client-email" className="mb-1 block text-[11px] font-medium text-[#a8a496]">
                  Email
                  <span className="ml-0.5 text-[#ff8a7a]">*</span>
                </label>
                <input
                  id="project-client-email"
                  title="project-client-email"
                  type="email"
                  required
                  className="h-8 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-2.5 text-xs text-[#f2efe6] placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:outline-none focus:ring-2 focus:ring-[#f4e0ad]/20"
                  value={newProjectForm.clientEmail ?? ""}
                  onChange={(e) => updateForm("clientEmail", e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="project-client-phone" className="mb-1 block text-[11px] font-medium text-[#a8a496]">
                  Phone / mobile number
                  <span className="ml-0.5 text-[#ff8a7a]">*</span>
                </label>
                <PhoneInput
                  id="project-client-phone"
                  title="project-client-phone"
                  defaultCountry="AU"
                  flags={flags}
                  placeholder="0412 345 678"
                  required
                  value={newProjectForm.clientPhoneNumber}
                  // PhoneInput gives undefined for an empty box; the form keeps ""
                  onChange={(value) => {
                    updateForm("clientPhoneNumber", value ?? "");
                    setPhoneErrors((prev) => ({ ...prev, clientPhoneNumber: undefined }));
                  }}
                  aria-invalid={phoneErrors.clientPhoneNumber !== undefined}
                  className={`flex h-8 w-full items-center gap-2 rounded-[2px] border bg-[#151515] px-2.5 transition-colors focus-within:ring-2 [&_.PhoneInputCountry]:relative [&_.PhoneInputCountry]:flex [&_.PhoneInputCountry]:shrink-0 [&_.PhoneInputCountry]:items-center [&_.PhoneInputCountry]:gap-1.5 [&_.PhoneInputCountrySelect]:absolute [&_.PhoneInputCountrySelect]:inset-0 [&_.PhoneInputCountrySelect]:z-10 [&_.PhoneInputCountrySelect]:cursor-pointer [&_.PhoneInputCountrySelect]:opacity-0 [&_.PhoneInputCountryIcon]:h-3.5 [&_.PhoneInputCountryIcon]:w-5 [&_.PhoneInputCountryIcon]:overflow-hidden [&_.PhoneInputCountryIcon]:rounded-[1px] [&_.PhoneInputCountryIcon]:shadow-[0_0_0_1px_rgba(255,255,255,0.15)] [&_.PhoneInputCountryIcon_svg]:block [&_.PhoneInputCountryIcon_svg]:h-full [&_.PhoneInputCountryIcon_svg]:w-full [&_.PhoneInputCountrySelectArrow]:-mt-0.5 [&_.PhoneInputCountrySelectArrow]:size-1.5 [&_.PhoneInputCountrySelectArrow]:rotate-45 [&_.PhoneInputCountrySelectArrow]:border-b-[1.5px] [&_.PhoneInputCountrySelectArrow]:border-r-[1.5px] [&_.PhoneInputCountrySelectArrow]:border-[#a8a496] [&_.PhoneInputInput]:h-full [&_.PhoneInputInput]:w-full [&_.PhoneInputInput]:min-w-0 [&_.PhoneInputInput]:bg-transparent [&_.PhoneInputInput]:text-xs [&_.PhoneInputInput]:text-[#f2efe6] [&_.PhoneInputInput]:outline-none [&_.PhoneInputInput]:placeholder:text-[#8a8678] ${
                    phoneErrors.clientPhoneNumber
                      ? "border-[#ff8a7a] focus-within:border-[#ff8a7a] focus-within:ring-[#ff8a7a]/20"
                      : "border-[#2e2e2e] focus-within:border-[#f4e0ad] focus-within:ring-[#f4e0ad]/20"
                  }`}
                />
                {phoneErrors.clientPhoneNumber ? (
                  <p className="mt-1 text-[11px] text-[#ff8a7a]">
                    {phoneErrors.clientPhoneNumber}
                  </p>
                ) : null}
              </div>
              </div>
            </section>
          </div>
        </div>

        <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-t border-[#2a2a2a] px-4">
          <p className="min-w-0 truncate text-xs text-[#ff8a7a]" role="alert">
            {submitError}
          </p>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={onClose} className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-[2px] border border-[#2e2e2e] bg-transparent px-3 text-xs font-medium text-[#f2efe6] transition-colors hover:bg-[#262626] focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40">
              Cancel
            </button>
            <button type="submit" disabled={isSaving} className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-[2px] bg-[#f4e0ad] px-3 text-xs font-semibold text-[#1f1f1f] transition-colors hover:bg-[#fff1cc] focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40">
              {isSaving ? "Creating…" : "Create new project"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { MdClose } from "react-icons/md";
import PhoneInput from "react-phone-number-input";
import flags from "react-phone-number-input/flags";
import {
  createNewProject,
  getSiteAndWindClasses,
} from "@/modules/projects/api/api";
import type { CreateNewProjectRequest } from "@/modules/projects/contracts/projects.request.contracts";
import type {
  ClassOption,
  ProjectSummary,
  windClass, siteClass
} from "@/modules/projects/contracts/projects.response.contracts";
import {
  validateNewProject,
  type NewProjectField,
} from "@/modules/projects/contracts/newProjectForm.schema";
import { getActiveScope } from "@/common/storage/activeScope";
import {
  fontClass,
  iconButton,
  labelClass,
  modalOverlayClass,
  modalPanelClass,
  primaryButton,
  secondaryButton,
} from "@/modules/projects/components/projects.styles";

// Shared classes so every input and section looks the same.
function inputClass(hasError: boolean) {
  return `h-8 w-full rounded-[2px] border bg-[#151515] px-2.5 text-xs text-[#f2efe6] placeholder:text-[#8a8678] focus:outline-none focus:ring-2 ${
    hasError
      ? "border-[#ff8a7a] focus:border-[#ff8a7a] focus:ring-[#ff8a7a]/20"
      : "border-[#2e2e2e] focus:border-[#f4e0ad] focus:ring-[#f4e0ad]/20"
  }`;
}

// A dark panel with a title strip; the fields go in the grid inside
function FormSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col border border-[#2a2a2a] bg-[#1f1f1f]">
      <div className="flex h-8 items-center border-b border-[#2a2a2a] px-3 text-[11px] font-medium uppercase tracking-[0.08em] text-[#a8a496]">
        {title}
      </div>
      <div className="grid grid-cols-3 gap-3 p-3">{children}</div>
    </section>
  );
}

// The phone fields use react-phone-number-input's own PhoneInput: a flag
// dropdown plus the number. Its stylesheet isn't imported, so it is styled here
// with Tailwind, reaching its parts by their class names:
//   .PhoneInputCountry        the flag and arrow, with the real <select> laid
//   .PhoneInputCountrySelect  invisibly over them so a click opens it
//   .PhoneInputCountryIcon    the flag
//   .PhoneInputCountrySelectArrow  the small chevron
//   .PhoneInputInput          the number box
// It matches the other inputs, and its border turns red when the number is wrong.
function phoneInputClass(hasError: boolean) {
  return [
    "flex h-8 w-full items-center gap-2 rounded-[2px] border bg-[#151515] px-2.5 transition-colors focus-within:ring-2",
    hasError
      ? "border-[#ff8a7a] focus-within:border-[#ff8a7a] focus-within:ring-[#ff8a7a]/20"
      : "border-[#2e2e2e] focus-within:border-[#f4e0ad] focus-within:ring-[#f4e0ad]/20",
    "[&_.PhoneInputCountry]:relative [&_.PhoneInputCountry]:flex [&_.PhoneInputCountry]:shrink-0 [&_.PhoneInputCountry]:items-center [&_.PhoneInputCountry]:gap-1.5",
    "[&_.PhoneInputCountrySelect]:absolute [&_.PhoneInputCountrySelect]:inset-0 [&_.PhoneInputCountrySelect]:z-10 [&_.PhoneInputCountrySelect]:cursor-pointer [&_.PhoneInputCountrySelect]:opacity-0",
    "[&_.PhoneInputCountryIcon]:h-3.5 [&_.PhoneInputCountryIcon]:w-5 [&_.PhoneInputCountryIcon]:overflow-hidden [&_.PhoneInputCountryIcon]:rounded-[1px] [&_.PhoneInputCountryIcon]:shadow-[0_0_0_1px_rgba(255,255,255,0.15)]",
    "[&_.PhoneInputCountryIcon_svg]:block [&_.PhoneInputCountryIcon_svg]:h-full [&_.PhoneInputCountryIcon_svg]:w-full",
    "[&_.PhoneInputCountrySelectArrow]:-mt-0.5 [&_.PhoneInputCountrySelectArrow]:size-1.5 [&_.PhoneInputCountrySelectArrow]:rotate-45 [&_.PhoneInputCountrySelectArrow]:border-b-[1.5px] [&_.PhoneInputCountrySelectArrow]:border-r-[1.5px] [&_.PhoneInputCountrySelectArrow]:border-[#a8a496]",
    "[&_.PhoneInputInput]:h-full [&_.PhoneInputInput]:w-full [&_.PhoneInputInput]:min-w-0 [&_.PhoneInputInput]:bg-transparent [&_.PhoneInputInput]:text-xs [&_.PhoneInputInput]:text-[#f2efe6] [&_.PhoneInputInput]:outline-none [&_.PhoneInputInput]:placeholder:text-[#8a8678]",
  ].join(" ");
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-[11px] text-[#ff8a7a]">{message}</p>;
}

/**
 * The form for a new project. Every field is checked by the Zod schema in
 * newProject.schema.ts (the same rules the backend can check again).
 *
 * A field's error shows once the user has left it, or for every field once they
 * try to submit, so nothing flashes red while they are still typing. The errors
 * then update as they type.
 *
 * The site class and wind class are chosen from the company's own lists
 * (loaded when the form opens). A project has one of each.
 *
 * TODO :: [feature] The design also has building class and an optional due
 * date. They are not on the request contract or the schema yet, so they are not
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

  const [touched, setTouched] = useState<
    Partial<Record<NewProjectField, boolean>>
  >({});
  const [triedToSubmit, setTriedToSubmit] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Checked on every render, so the messages follow what the user types
  const { errors } = validateNewProject(newProjectForm);
  const errorFor = (field: NewProjectField) =>
    triedToSubmit || touched[field] ? errors[field] : undefined;

  function updateForm(field: NewProjectField, value: string) {
    setProjectForm((prev) => ({ ...prev, [field]: value }));
  }

  function touch(field: NewProjectField) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

  async function submitNewProjectForm() {
    if (!companyId) return;

    setTriedToSubmit(true);
    const { data } = validateNewProject(newProjectForm);
    if (!data) return;

    setSubmitError(null);
    setIsSaving(true);
    try {
      // Send the checked values: trimmed, with the phones in +61 form
      const response = await createNewProject(companyId, {
        ...newProjectForm,
        ...data,
      });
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

  // One labelled text input, with its error underneath
  function textField(
    field: NewProjectField,
    label: string,
    title: string,
    type: "text" | "email" = "text",
  ) {
    const error = errorFor(field);
    return (
      <div>
        <label htmlFor={title} className={labelClass}>
          {label}
          <span className="ml-0.5 text-[#ff8a7a]">*</span>
        </label>
        <input
          id={title}
          title={title}
          type={type}
          className={inputClass(error !== undefined)}
          value={
            (newProjectForm[field as keyof CreateNewProjectRequest] as
              | string
              | null) ?? ""
          }
          onChange={(e) => updateForm(field, e.target.value)}
          onBlur={() => touch(field)}
          aria-invalid={error !== undefined}
        />
        <FieldError message={error} />
      </div>
    );
  }

  // One labelled phone input, with its error underneath
  function phoneField(
    field: "projectPhoneNumber" | "clientPhoneNumber",
    label: string,
    title: string,
  ) {
    const error = errorFor(field);
    return (
      <div>
        <label htmlFor={title} className={labelClass}>
          {label}
          <span className="ml-0.5 text-[#ff8a7a]">*</span>
        </label>
        <PhoneInput
          id={title}
          title={title}
          defaultCountry="AU"
          flags={flags}
          placeholder="0412 345 678"
          value={newProjectForm[field]}
          // PhoneInput gives undefined for an empty box; the form keeps ""
          onChange={(value) => updateForm(field, value ?? "")}
          onBlur={() => touch(field)}
          aria-invalid={error !== undefined}
          className={phoneInputClass(error !== undefined)}
        />
        <FieldError message={error} />
      </div>
    );
  }

  // One labelled dropdown of site or wind classes, with its error underneath
  function classField(
    field: "siteClassId" | "windClassId",
    label: string,
    title: string,
    options: ClassOption[],
  ) {
    const error = errorFor(field);
    return (
      <div>
        <label htmlFor={title} className={labelClass}>
          {label}
          <span className="ml-0.5 text-[#ff8a7a]">*</span>
        </label>
        <select
          id={title}
          title={title}
          className={`${inputClass(error !== undefined)} [color-scheme:dark]`}
          value={newProjectForm[field]}
          onChange={(e) => updateForm(field, e.target.value)}
          onBlur={() => touch(field)}
          aria-invalid={error !== undefined}
        >
          <option value="">
            {!classesLoaded
              ? "Loading…"
              : options.length === 0
                ? "None available"
                : "Select…"}
          </option>
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.description
                ? `${option.name} - ${option.description}`
                : option.name}
            </option>
          ))}
        </select>
        <FieldError message={error} />
      </div>
    );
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
      } catch {
        setSubmitError(
          "Couldn't load the site and wind classes. Close this form and try again.",
        );
      } finally {
        setClassesLoaded(true);
      }
    }

    fetchSiteAndWindClasses();
  }, [companyId]);

  return (
    <div
      title="new-project-form"
      className={`${fontClass} ${modalOverlayClass}`}
    >
      <form
        // Zod does the checking, so the browser's own "fill in this field"
        // bubbles are turned off
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submitNewProjectForm();
        }}
        className={`${modalPanelClass} flex max-h-full max-w-4xl flex-col`}
      >
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-[#2a2a2a] px-4">
          <h1 className="text-sm font-semibold text-[#f2efe6]">New project</h1>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={iconButton}
          >
            <MdClose size={16} />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto bg-[#151515] p-3.5">
          <div title="project-details">
            <FormSection title="Project details">
              {textField("projectName", "Name", "project-name")}
              {textField(
                "projectDescription",
                "Description",
                "project-description",
              )}
              {textField("projectType", "Project type", "project-type")}
              {textField(
                "projectContactName",
                "Site contact",
                "project-site-contact-name",
              )}
              {textField("projectAddress", "Site address", "project-address")}
              {phoneField(
                "projectPhoneNumber",
                "Contact phone",
                "project-site-contact-phone",
              )}
              {textField("projectCity", "City", "project-city")}
              {textField("projectPostCode", "Postcode", "project-postcode")}
              {textField("projectState", "State", "project-state")}
              {textField("projectCountry", "Country", "project-country")}
              {textField("projectNumber", "Project number", "project-number")}
              {classField(
                "siteClassId",
                "Site class",
                "project-site-class",
                siteClasses,
              )}
              {classField(
                "windClassId",
                "Wind class",
                "project-wind-class",
                windClasses,
              )}
            </FormSection>
          </div>
          <div title="project-owner-details">
            <FormSection title="Client details">
              {textField("clientName", "Name", "project-client-name")}
              {textField(
                "clientEmail",
                "Email",
                "project-client-email",
                "email",
              )}
              {phoneField(
                "clientPhoneNumber",
                "Phone / mobile number",
                "project-client-phone",
              )}
            </FormSection>
          </div>
        </div>

        <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-t border-[#2a2a2a] px-4">
          <p className="min-w-0 truncate text-xs text-[#ff8a7a]" role="alert">
            {submitError}
          </p>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={onClose} className={secondaryButton}>
              Cancel
            </button>
            <button type="submit" disabled={isSaving} className={primaryButton}>
              {isSaving ? "Creating…" : "Create new project"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
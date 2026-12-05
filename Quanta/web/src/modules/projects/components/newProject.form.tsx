import { useState } from "react";
import type { ReactNode } from "react";
import { MdClose } from "react-icons/md";
import PhoneInput from "react-phone-number-input";
import flags from "react-phone-number-input/flags";
import { createNewProject } from "@/modules/projects/api/api";
import type { CreateNewProjectRequest } from "@/modules/projects/contracts/projects.request.contracts";
import type { ProjectSummary } from "@/modules/projects/contracts/projects.response.contracts";
import {
  validateNewProject,
  type NewProjectField,
} from "@/modules/projects/contracts/newProjectForm.schema";
import { getActiveScope } from "@/common/storage/activeScope";
import {
  fontClass,
  iconButton,
  labelClass,
  primaryButton,
  secondaryButton,
} from "@/modules/projects/components/projects.styles";

// Shared classes so every input and section looks the same.
function inputClass(hasError: boolean) {
  return `h-8 w-full rounded-lg border bg-white px-2.5 text-xs text-[#27272a] placeholder:text-[#a1a1aa] focus:outline-none focus:ring-2 ${
    hasError
      ? "border-[#b91c1c] focus:border-[#b91c1c] focus:ring-[#b91c1c]/10"
      : "border-[#d4d4d8] focus:border-[#c2410c] focus:ring-[#c2410c]/10"
  }`;
}

// A white panel with a grey title strip; the fields go in the grid inside
function FormSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col rounded-xl border border-[#d4d4d8] bg-white">
      <div className="flex h-8 items-center rounded-t-xl border-b border-[#d4d4d8] bg-[#f5f5f6] px-3 text-[11px] font-medium text-[#52525b]">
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
    "flex h-8 w-full items-center gap-2 rounded-lg border bg-white px-2.5 transition-colors focus-within:ring-2",
    hasError
      ? "border-[#b91c1c] focus-within:border-[#b91c1c] focus-within:ring-[#b91c1c]/10"
      : "border-[#d4d4d8] focus-within:border-[#c2410c] focus-within:ring-[#c2410c]/10",
    "[&_.PhoneInputCountry]:relative [&_.PhoneInputCountry]:flex [&_.PhoneInputCountry]:shrink-0 [&_.PhoneInputCountry]:items-center [&_.PhoneInputCountry]:gap-1.5",
    "[&_.PhoneInputCountrySelect]:absolute [&_.PhoneInputCountrySelect]:inset-0 [&_.PhoneInputCountrySelect]:z-10 [&_.PhoneInputCountrySelect]:cursor-pointer [&_.PhoneInputCountrySelect]:opacity-0",
    "[&_.PhoneInputCountryIcon]:h-3.5 [&_.PhoneInputCountryIcon]:w-5 [&_.PhoneInputCountryIcon]:overflow-hidden [&_.PhoneInputCountryIcon]:rounded-[2px] [&_.PhoneInputCountryIcon]:shadow-[0_0_0_1px_rgba(0,0,0,0.12)]",
    "[&_.PhoneInputCountryIcon_svg]:block [&_.PhoneInputCountryIcon_svg]:h-full [&_.PhoneInputCountryIcon_svg]:w-full",
    "[&_.PhoneInputCountrySelectArrow]:-mt-0.5 [&_.PhoneInputCountrySelectArrow]:size-1.5 [&_.PhoneInputCountrySelectArrow]:rotate-45 [&_.PhoneInputCountrySelectArrow]:border-b-[1.5px] [&_.PhoneInputCountrySelectArrow]:border-r-[1.5px] [&_.PhoneInputCountrySelectArrow]:border-[#71717a]",
    "[&_.PhoneInputInput]:h-full [&_.PhoneInputInput]:w-full [&_.PhoneInputInput]:min-w-0 [&_.PhoneInputInput]:bg-transparent [&_.PhoneInputInput]:text-xs [&_.PhoneInputInput]:text-[#27272a] [&_.PhoneInputInput]:outline-none [&_.PhoneInputInput]:placeholder:text-[#a1a1aa]",
  ].join(" ");
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-[11px] text-[#b91c1c]">{message}</p>;
}

/**
 * The form for a new project. Every field is checked by the Zod schema in
 * newProject.schema.ts (the same rules the backend can check again).
 *
 * A field's error shows once the user has left it, or for every field once they
 * try to submit, so nothing flashes red while they are still typing. The errors
 * then update as they type.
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
  });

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
          <span className="ml-0.5 text-[#b91c1c]">*</span>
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
          <span className="ml-0.5 text-[#b91c1c]">*</span>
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

  return (
    <div
      title="new-project-form"
      className={`${fontClass} fixed inset-0 z-50 flex items-center justify-center bg-[#18181b]/30 p-4 backdrop-blur-sm`}
    >
      <form
        // Zod does the checking, so the browser's own "fill in this field"
        // bubbles are turned off
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submitNewProjectForm();
        }}
        className="flex max-h-full w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[#d4d4d8] bg-white text-[#27272a] shadow-[0_24px_60px_rgba(24,24,27,0.18)]"
      >
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-[#e4e4e7] px-4">
          <h1 className="text-sm font-semibold text-[#18181b]">New project</h1>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={iconButton}
          >
            <MdClose size={16} />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto bg-[#f5f5f6] p-3.5">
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

        <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-t border-[#e4e4e7] px-4">
          <p className="min-w-0 truncate text-xs text-[#b91c1c]" role="alert">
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
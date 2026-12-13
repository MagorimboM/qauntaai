/**
 * workspaceSwitcher.request.contracts.ts
 *
 * The shapes of what the workspace switcher sends to the backend: the fields of
 * a new company workspace, and the form's own error state.
 */

// The fields of a new company workspace. The policy PDF is not one of them: it
// isn't text, so the form keeps it in its own state and sends it alongside.
export type CompanyWorkspaceFields = {
  name: string;
  companyType: string;
  address: string;
  city: string;
  state: string;
  postcode: string;
  country: string;
  phone: string;
  email: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
};

export type CompanyWorkspaceField = keyof CompanyWorkspaceFields;

// The message under each phone box once its number has been found wrong
export type CompanyWorkspacePhoneErrors = {
  phone?: string;
  contactPhone?: string;
};
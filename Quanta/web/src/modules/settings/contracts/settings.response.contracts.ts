/**
 * settings.response.contracts.ts
 *
 * The shapes of what the backend sends back to the settings screen (the
 * company, its team and its documents), plus the types the screen's own
 * components use.
 */

import type { CompanyProfileFields } from "@/modules/settings/contracts/settings.request.contracts";

// The company as stored: its id plus every editable field. Fields that were
// never filled in come back as empty text, never null.
export type CompanyProfileDetails = CompanyProfileFields & {
  id: string;
};

export type TeamMember = {
  id: string;
  name: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  position: string;
};

export type DeleteTeamMemberResponse = {
  success: boolean;
  deletedMemberId: string;
};

// A company-level standard or compliance document. Dates arrive as ISO strings
// over JSON, not Date objects.
export type StandardDocument = {
  id: string;
  name: string;
  documentType: string | null;
  uploadedAt: string;
};

// ---- The settings screen's own components ----

// One editable company field as the form lists it. `wide` fields take the full
// row.
export type CompanyProfileFieldConfig = {
  key: keyof CompanyProfileFields;
  label: string;
  type?: "text" | "email" | "tel";
  wide?: boolean;
};

// The fields of the "Add new team member" form
export type NewMember = {
  name: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  position: string;
};
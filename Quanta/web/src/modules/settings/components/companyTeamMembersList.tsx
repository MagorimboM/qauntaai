/**
 * companyTeamMembersList.tsx
 *
 * CompanyTeamMembers: the company's team list, with a form to add a person and
 * a confirmation before removing one.
 */

import { useEffect, useState } from "react";
import { AiOutlineTeam } from "react-icons/ai";
import { FiTrash2 } from "react-icons/fi";
import {
  getCompanyTeamMembers,
  addTeamMember,
  deleteTeamMember,
} from "@/modules/settings/api/api";
import type {
  NewMember,
  TeamMember,
} from "@/modules/settings/contracts/settings.response.contracts";
import { ConfirmDeletionModal } from "@/modules/settings/components/confirmDeletion";
import { LoadError } from "@/common/components/loadError";
import { apiErrorMessage } from "@/common/utils/apiErrorMessage";
import {
  PanelCenter,
  SettingsPanel,
} from "@/modules/settings/components/settingsPanel";

const EMPTY_MEMBER: NewMember = {
  name: "",
  lastName: "",
  email: "",
  phoneNumber: "",
  position: "",
};

/**
 * The people on the company's team: a contact list (name, email, phone,
 * position) for the company. Team members are not Quanta users and can't sign
 * in. People are added with the form and removed after a confirmation, and both
 * take effect straight away.
 * TODO :: [feature] editing an existing member. For now a wrong detail means
 * deleting the member and adding them again.
 */
export function CompanyTeamMembers({ companyId }: { companyId: string }) {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hasLoadError, setHasLoadError] = useState<boolean>(false);
  const [attempt, setAttempt] = useState<number>(0);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [newMember, setNewMember] = useState<NewMember>(EMPTY_MEMBER);
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  // the member the user is about to delete (null = no dialog open)
  const [memberToDelete, setMemberToDelete] = useState<TeamMember | null>(null);

  useEffect(() => {
    // `cancelled` stops a slow answer for the previous company from landing late
    let cancelled = false;
    setMembers([]);
    setIsLoading(true);
    setHasLoadError(false);

    async function loadMembers() {
      try {
        const result = await getCompanyTeamMembers({ companyId });
        if (!cancelled) setMembers(result);
      } catch {
        // apiClient also reports the failure globally
        if (!cancelled) setHasLoadError(true);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadMembers();
    return () => {
      cancelled = true;
    };
  }, [companyId, attempt]);

  function updateField(field: keyof NewMember, value: string) {
    setNewMember((prev) => ({ ...prev, [field]: value }));
  }

  function closeForm() {
    setShowForm(false);
    setNewMember(EMPTY_MEMBER);
    setErrorMessage(null);
  }

  async function addMember() {
    if (!newMember.name.trim() || !newMember.lastName.trim()) {
      setErrorMessage("Enter the person's first and last name.");
      return;
    }
    if (!newMember.email.trim()) {
      setErrorMessage("Enter the person's email address.");
      return;
    }

    setErrorMessage(null);
    setIsAdding(true);
    try {
      const created = await addTeamMember({
        companyId,
        name: newMember.name.trim(),
        lastName: newMember.lastName.trim(),
        email: newMember.email.trim(),
        phoneNumber: newMember.phoneNumber.trim(),
        position: newMember.position.trim(),
      });
      setMembers((prev) => [...prev, created]);
      closeForm();
    } catch (error) {
      setErrorMessage(
        apiErrorMessage(error, "Couldn't add the team member. Please try again."),
      );
    } finally {
      setIsAdding(false);
    }
  }

  // Run by the confirm dialog. Throwing keeps the dialog open with the reason.
  async function deleteMember(member: TeamMember) {
    try {
      await deleteTeamMember({ companyId, memberId: member.id });
    } catch (error) {
      throw new Error(
        apiErrorMessage(error, "Couldn't remove the team member. Please try again."),
      );
    }
    setMembers((prev) => prev.filter((item) => item.id !== member.id));
  }

  return (
    <SettingsPanel
      icon={<AiOutlineTeam size={14} />}
      title="Team members"
      meta={isLoading ? "" : members.length}
      className="h-full min-h-[320px]"
    >
      {isLoading ? (
        <PanelCenter>Loading team…</PanelCenter>
      ) : hasLoadError ? (
        <div className="flex flex-1 items-center justify-center">
          <LoadError
            message="Couldn't load the team members."
            onRetry={() => setAttempt((count) => count + 1)}
          />
        </div>
      ) : members.length > 0 ? (
        <ul className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          {members.map((member) => (
            <li
              key={member.id}
              className="group flex items-center gap-3 border-b border-[#2a2a2a] px-5 py-3 transition-colors hover:bg-[#242424]"
            >
              <span className="grid size-9 shrink-0 select-none place-items-center rounded-[2px] border border-[#2e2e2e] bg-[#151515] text-xs font-semibold uppercase text-[#f4e0ad]">
                {(member.name[0] ?? "") + (member.lastName[0] ?? "")}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 truncate text-sm font-medium text-[#f2efe6]">
                  {member.name} {member.lastName}
                  {member.position ? (
                    <span className="rounded-[2px] border border-[#2e2e2e] px-1.5 py-0.5 text-[11px] font-medium text-[#a8a496]">
                      {member.position}
                    </span>
                  ) : null}
                </p>
                <p className="mt-0.5 truncate text-xs tabular-nums text-[#a8a496]">
                  {member.email}
                  {member.phoneNumber ? ` · ${member.phoneNumber}` : ""}
                </p>
              </div>
              <button
                onClick={() => setMemberToDelete(member)}
                aria-label={`Remove ${member.name} ${member.lastName}`}
                title="Remove team member"
                className="grid size-8 cursor-pointer place-items-center rounded-[2px] text-[#8a8678] opacity-0 transition hover:bg-[#ff8a7a]/10 hover:text-[#ff8a7a] focus-visible:opacity-100 group-hover:opacity-100"
              >
                <FiTrash2 size={14} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <PanelCenter>No team members yet.</PanelCenter>
      )}

      {showForm ? (
        <div className="flex shrink-0 flex-col gap-3 border-t border-[#2a2a2a] bg-[#151515] p-5">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <input
              placeholder="First name"
              aria-label="First name"
              value={newMember.name}
              onChange={(e) => updateField("name", e.target.value)}
              className="h-9 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-3 text-sm text-[#f2efe6] outline-none [color-scheme:dark] transition-colors placeholder:text-[#8a8678] hover:border-[#3a3a3a] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/20"
            />
            <input
              placeholder="Last name"
              aria-label="Last name"
              value={newMember.lastName}
              onChange={(e) => updateField("lastName", e.target.value)}
              className="h-9 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-3 text-sm text-[#f2efe6] outline-none [color-scheme:dark] transition-colors placeholder:text-[#8a8678] hover:border-[#3a3a3a] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/20"
            />
            <input
              type="email"
              placeholder="Email"
              aria-label="Email"
              value={newMember.email}
              onChange={(e) => updateField("email", e.target.value)}
              className="h-9 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-3 text-sm text-[#f2efe6] outline-none [color-scheme:dark] transition-colors placeholder:text-[#8a8678] hover:border-[#3a3a3a] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/20"
            />
            <input
              type="tel"
              placeholder="Phone (optional)"
              aria-label="Phone"
              value={newMember.phoneNumber}
              onChange={(e) => updateField("phoneNumber", e.target.value)}
              className="h-9 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-3 text-sm text-[#f2efe6] outline-none [color-scheme:dark] transition-colors placeholder:text-[#8a8678] hover:border-[#3a3a3a] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/20"
            />
            <input
              placeholder="Position (optional)"
              aria-label="Position"
              value={newMember.position}
              onChange={(e) => updateField("position", e.target.value)}
              className="h-9 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-3 text-sm text-[#f2efe6] outline-none [color-scheme:dark] transition-colors placeholder:text-[#8a8678] hover:border-[#3a3a3a] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/20 sm:col-span-2"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <p
              className="min-w-0 truncate text-xs text-[#ff8a7a]"
              role={errorMessage ? "alert" : undefined}
            >
              {errorMessage}
            </p>
            <div className="flex shrink-0 gap-2">
              <button
                onClick={closeForm}
                disabled={isAdding}
                className="inline-flex h-9 cursor-pointer items-center rounded-[2px] border border-[#3a3a3a] bg-transparent px-4 text-sm font-medium text-[#f2efe6] transition-colors hover:bg-[#262626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
              >
                Cancel
              </button>
              <button
                onClick={addMember}
                disabled={isAdding}
                className="inline-flex h-9 cursor-pointer items-center rounded-[2px] bg-[#f4e0ad] px-4 text-sm font-semibold text-[#1f1f1f] transition-colors hover:bg-[#fff1cc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-[#f4e0ad]"
              >
                {isAdding ? "Adding..." : "Add team member"}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowForm(true)}
          className="flex h-11 w-full shrink-0 cursor-pointer items-center gap-2 border-t border-[#2a2a2a] bg-[#151515] px-5 text-left text-sm font-medium text-[#f4e0ad] transition-colors hover:bg-[#262626]"
        >
          <span className="text-base leading-none">+</span>
          Add new team member
        </button>
      )}

      {memberToDelete ? (
        <ConfirmDeletionModal
          header="Remove team member"
          message={`Remove ${memberToDelete.name} ${memberToDelete.lastName} from the team? This cannot be undone.`}
          workingMessage="Removing team member"
          onConfirm={() => deleteMember(memberToDelete)}
          onClose={() => setMemberToDelete(null)}
        />
      ) : null}
    </SettingsPanel>
  );
}
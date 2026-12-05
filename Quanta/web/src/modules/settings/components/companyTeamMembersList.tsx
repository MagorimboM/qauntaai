import { useEffect, useState } from "react";
import { AiOutlineTeam } from "react-icons/ai";
import { FiTrash2 } from "react-icons/fi";
import {
  getCompanyTeamMembers,
  addTeamMember,
  deleteTeamMember,
} from "@/modules/settings/api/api";
import type { TeamMember } from "@/modules/settings/contracts/settings.response.contracts";
import { ConfirmDeletionModal } from "@/modules/settings/components/confirmDeletion";
import { LoadError } from "@/common/components/loadError";
import { apiErrorMessage } from "@/common/utils/apiErrorMessage";
import {
  SettingsPanel,
  settingsInput,
  settingsPrimaryButton,
  settingsSecondaryButton,
} from "@/modules/settings/components/settingsPanel";

const EMPTY_MEMBER = {
  name: "",
  lastName: "",
  email: "",
  phoneNumber: "",
  position: "",
};

type NewMember = typeof EMPTY_MEMBER;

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

  const emptyText = "px-3.5 py-6 text-[11px] text-[#71717a]";

  return (
    <SettingsPanel
      icon={<AiOutlineTeam size={14} />}
      title="Team members"
      meta={isLoading ? "" : members.length}
    >
      {isLoading ? (
        <p className={emptyText}>Loading team…</p>
      ) : hasLoadError ? (
        <LoadError
          message="Couldn't load the team members."
          onRetry={() => setAttempt((count) => count + 1)}
        />
      ) : members.length > 0 ? (
        <ul className="flex flex-col">
          {members.map((member) => (
            <li
              key={member.id}
              className="group flex items-center gap-2.5 border-b border-[#f0f0f1] px-3 py-2 transition-colors hover:bg-[#fafafa]"
            >
              <span className="grid size-8 shrink-0 select-none place-items-center rounded-lg border border-[#e4e4e7] bg-[#f5f5f6] text-[10px] font-semibold uppercase text-[#52525b]">
                {(member.name[0] ?? "") + (member.lastName[0] ?? "")}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 truncate text-xs font-medium text-[#18181b]">
                  {member.name} {member.lastName}
                  {member.position ? (
                    <span className="rounded-md bg-[#f4f4f5] px-1.5 py-0.5 text-[10px] font-medium text-[#52525b]">
                      {member.position}
                    </span>
                  ) : null}
                </p>
                <p className="mt-0.5 truncate text-[11px] tabular-nums text-[#71717a]">
                  {member.email}
                  {member.phoneNumber ? ` · ${member.phoneNumber}` : ""}
                </p>
              </div>
              <button
                onClick={() => setMemberToDelete(member)}
                aria-label={`Remove ${member.name} ${member.lastName}`}
                title="Remove team member"
                className="grid size-7 cursor-pointer place-items-center rounded-lg text-[#71717a] opacity-0 transition hover:bg-[#fef2f2] hover:text-[#b91c1c] focus-visible:opacity-100 group-hover:opacity-100"
              >
                <FiTrash2 size={14} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className={`${emptyText} border-b border-[#f0f0f1]`}>
          No team members yet.
        </p>
      )}

      {showForm ? (
        <div className="flex flex-col gap-3 rounded-b-xl bg-[#fafafa] p-3">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            <input
              placeholder="First name"
              aria-label="First name"
              value={newMember.name}
              onChange={(e) => updateField("name", e.target.value)}
              className={settingsInput}
            />
            <input
              placeholder="Last name"
              aria-label="Last name"
              value={newMember.lastName}
              onChange={(e) => updateField("lastName", e.target.value)}
              className={settingsInput}
            />
            <input
              type="email"
              placeholder="Email"
              aria-label="Email"
              value={newMember.email}
              onChange={(e) => updateField("email", e.target.value)}
              className={settingsInput}
            />
            <input
              type="tel"
              placeholder="Phone (optional)"
              aria-label="Phone"
              value={newMember.phoneNumber}
              onChange={(e) => updateField("phoneNumber", e.target.value)}
              className={settingsInput}
            />
            <input
              placeholder="Position (optional)"
              aria-label="Position"
              value={newMember.position}
              onChange={(e) => updateField("position", e.target.value)}
              className={`${settingsInput} lg:col-span-2`}
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <p
              className="min-w-0 truncate text-[11px] text-[#b91c1c]"
              role={errorMessage ? "alert" : undefined}
            >
              {errorMessage}
            </p>
            <div className="flex shrink-0 gap-2">
              <button
                onClick={closeForm}
                disabled={isAdding}
                className={settingsSecondaryButton}
              >
                Cancel
              </button>
              <button
                onClick={addMember}
                disabled={isAdding}
                className={settingsPrimaryButton}
              >
                {isAdding ? "Adding..." : "Add team member"}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowForm(true)}
          className="flex h-9 w-full cursor-pointer items-center gap-1.5 rounded-b-xl bg-[#fafafa] px-3 text-left text-xs font-medium text-[#c2410c] transition-colors hover:bg-[#fff7ed]"
        >
          <span className="text-sm leading-none">+</span>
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
/**
 * newSiteClassForm.tsx
 *
 * NewSiteClassForm: a small inline form for adding a site class (a name and a
 * short description) that the user doesn't have yet. Enter in either field
 * saves, and the new class is handed back to the recipe form.
 */

import { useState } from "react";
import type { KeyboardEvent } from "react";
import { createSiteClass } from "@/modules/recipeBuilder/api/api";
import type { SiteClassOption } from "@/modules/recipeBuilder/contracts/recipeBuilder.response.contracts";
import { apiErrorMessage } from "@/common/utils/apiErrorMessage";

// The same limit the backend checks: the name sits on a small chip
const MAX_NAME_LENGTH = 40;

/**
 * A small inline form for adding a site class the user doesn't have yet, for
 * example a local soil type. The description is shown after the name in the
 * library's site class strip, so it is kept short.
 *
 * On success it hands the new site class to `onCreated`, so the picker can add
 * it to its list and select it.
 *
 * It is a group of fields rather than a <form>, so it can sit inside another
 * form without submitting it. Enter in either field saves.
 */
export function NewSiteClassForm({
  companyId,
  onCreated,
  onCancel,
}: {
  companyId: string;
  onCreated: (siteClass: SiteClassOption) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSave = name.trim() !== "" && description.trim() !== "" && !isSaving;

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter") return;
    event.preventDefault();
    handleSave();
  }

  async function handleSave() {
    if (!canSave) return;

    setIsSaving(true);
    setError(null);
    try {
      const created = await createSiteClass({
        companyId,
        name: name.trim(),
        description: description.trim(),
      });
      onCreated(created);
    } catch (caught) {
      setError(
        apiErrorMessage(caught, "Couldn't add the site class. Please try again."),
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div
      role="group"
      aria-label="New site class"
      className="space-y-3 rounded-lg border border-[#d4d4d8] bg-white p-3"
    >
      <p className="text-xs font-semibold text-[#18181b]">New site class</p>

      <div className="grid grid-cols-3 gap-2.5">
        <div>
          <label htmlFor="site-class-name" className="mb-1 block text-[11px] font-medium text-[#52525b]">
            Name<span className="ml-0.5 text-[#b91c1c]">*</span>
          </label>
          <input
            id="site-class-name"
            title="site-class-name"
            type="text"
            value={name}
            maxLength={MAX_NAME_LENGTH}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="e.g. Class M-D"
            className="h-8 w-full rounded-lg border border-[#d4d4d8] bg-white px-2.5 text-xs text-[#18181b] outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-[#a1a1aa] hover:border-[#a1a1aa] focus:border-[#c2410c] focus:ring-2 focus:ring-[#c2410c]/10"
            autoFocus
          />
        </div>
        <div className="col-span-2">
          <label htmlFor="site-class-description" className="mb-1 block text-[11px] font-medium text-[#52525b]">
            Short description<span className="ml-0.5 text-[#b91c1c]">*</span>
          </label>
          <input
            id="site-class-description"
            title="site-class-description"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="e.g. Moderately reactive, deep movement"
            className="h-8 w-full rounded-lg border border-[#d4d4d8] bg-white px-2.5 text-xs text-[#18181b] outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-[#a1a1aa] hover:border-[#a1a1aa] focus:border-[#c2410c] focus:ring-2 focus:ring-[#c2410c]/10"
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="min-w-0 truncate text-[11px] text-[#b91c1c]">{error}</p>
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={onCancel} className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-[#d4d4d8] bg-white px-3 text-xs font-medium text-[#27272a] transition-colors hover:bg-[#f4f4f5] disabled:cursor-not-allowed disabled:opacity-50">
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!canSave}
            className="inline-flex h-8 cursor-pointer items-center rounded-lg bg-[#c2410c] px-3 text-xs font-medium text-white transition-colors hover:bg-[#9a3412] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]/30 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSaving ? "Adding…" : "Add site class"}
          </button>
        </div>
      </div>
    </div>
  );
}
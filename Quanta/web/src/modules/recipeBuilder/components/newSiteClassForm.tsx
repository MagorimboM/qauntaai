import { useState } from "react";
import type { KeyboardEvent } from "react";
import { createSiteClass } from "@/modules/recipeBuilder/api/api";
import type { SiteClassOption } from "@/modules/recipeBuilder/contracts/recipeBuilder.response.contracts";
import { apiErrorMessage } from "@/common/utils/apiErrorMessage";
import {
  inputClass,
  labelClass,
  primaryButton,
  secondaryButton,
} from "@/modules/recipeBuilder/components/recipeBuilder.styles";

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
          <label htmlFor="site-class-name" className={labelClass}>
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
            className={inputClass}
            autoFocus
          />
        </div>
        <div className="col-span-2">
          <label htmlFor="site-class-description" className={labelClass}>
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
            className={inputClass}
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="min-w-0 truncate text-[11px] text-[#b91c1c]">{error}</p>
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={onCancel} className={secondaryButton}>
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!canSave}
            className={primaryButton}
          >
            {isSaving ? "Adding…" : "Add site class"}
          </button>
        </div>
      </div>
    </div>
  );
}
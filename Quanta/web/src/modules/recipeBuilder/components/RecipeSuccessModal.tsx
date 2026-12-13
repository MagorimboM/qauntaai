/**
 * RecipeSuccessModal.tsx
 *
 * RecipeSuccessModal: the "Recipe created" confirmation. Its "Done" button is
 * what closes the recipe builder.
 */

import { Check } from "lucide-react";

// Confirms the recipe was saved. "Done" is what closes the builder, so the
// form never stays open holding the values of a recipe that already exists.
export function RecipeSuccessModal({
  show,
  onClose,
}: {
  show: boolean;
  onClose: () => void;
}) {
  if (!show) return null;

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center bg-[#18181b]/30 p-6 backdrop-blur-sm font-['Inter',ui-sans-serif,system-ui,sans-serif] text-xs tracking-[-0.01em]">
      <div className="flex w-64 flex-col items-center gap-3 rounded-xl border border-[#e4e4e7] bg-white p-5 text-[#18181b] shadow-[0_24px_60px_rgba(24,24,27,0.18)]">
        <div className="grid size-8 place-items-center rounded-full bg-[#27272a] text-white">
          <Check size={16} />
        </div>
        <p className="text-sm font-semibold tracking-[-0.01em]">Recipe created</p>
        <button
          onClick={onClose}
          className="inline-flex h-8 cursor-pointer items-center rounded-lg bg-[#c2410c] px-3 text-xs font-medium text-white transition-colors hover:bg-[#9a3412] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]/30 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Done
        </button>
      </div>
    </div>
  );
}
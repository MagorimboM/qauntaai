import { Check } from "lucide-react";

// Confirms the recipe was saved. "Done" closes the builder, which has nothing
// left to do once the recipe exists.
export function RecipeSuccessModal({
  show,
  onClose,
}: {
  show: boolean;
  onClose: () => void;
}) {
  if (!show) return null;

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/60 font-['Inter',ui-sans-serif,system-ui,sans-serif] backdrop-blur-sm">
      <div className="flex flex-col items-center gap-3 border border-[#2a2a2a] bg-[#1f1f1f] p-6 text-[#f2efe6]">
        <div className="flex size-10 items-center justify-center rounded-[2px] border border-[#f4e0ad] text-[#f4e0ad]">
          <Check size={18} />
        </div>
        <p className="text-sm font-semibold text-[#f2efe6]">Recipe created</p>
        <button
          onClick={onClose}
          className="cursor-pointer rounded-[2px] bg-[#f4e0ad] px-4 py-1.5 text-xs font-semibold text-[#1f1f1f] transition-colors hover:bg-[#fff1cc]"
        >
          Done
        </button>
      </div>
    </div>
  );
}
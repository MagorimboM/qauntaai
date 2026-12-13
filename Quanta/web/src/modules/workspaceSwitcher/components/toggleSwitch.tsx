/**
 * toggleSwitch.tsx
 *
 * ToggleSwitch: a labelled on/off switch, used for "Show archived".
 */

export function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className="flex cursor-pointer items-center gap-2 text-[13px] text-[#a8a496] transition-colors hover:text-[#f2efe6] focus-visible:outline-none focus-visible:text-[#f2efe6]"
    >
      <div
        className={`relative h-4 w-7 rounded-[2px] border transition-colors duration-200 ${
          checked
            ? "border-[#f4e0ad] bg-[#f4e0ad]"
            : "border-[#3a3a3a] bg-[#262626]"
        }`}
      >
        <div
          className={`absolute top-[1px] size-3 rounded-[2px] transition-all duration-200 ${
            checked ? "left-[13px] bg-[#1f1f1f]" : "left-[1px] bg-[#a8a496]"
          }`}
        />
      </div>
      {label}
    </button>
  );
}
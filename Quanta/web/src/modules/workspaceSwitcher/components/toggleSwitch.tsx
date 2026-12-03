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
      className="flex cursor-pointer items-center gap-2 text-[11px] text-[#71717a] transition-colors hover:text-[#18181b]"
    >
      <div
        className={`relative h-4 w-7 rounded-full border transition-colors duration-200 ${
          checked
            ? "border-[#c2410c] bg-[#c2410c]"
            : "border-[#d4d4d8] bg-[#f4f4f5]"
        }`}
      >
        <div
          className={`absolute top-[1px] size-3 rounded-full border bg-white transition-all duration-200 ${
            checked ? "left-[13px] border-white" : "left-[1px] border-[#d4d4d8]"
          }`}
        />
      </div>
      {label}
    </button>
  );
}
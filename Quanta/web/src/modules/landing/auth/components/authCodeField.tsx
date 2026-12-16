/*
 * authCodeField.tsx
 * What it does: the six-box verification code input. Typing a digit moves to the next box, Backspace and the arrow keys move
 * back and forth, and pasting a whole code fills every box. The value is one string of up to six digits, so the page treats it
 * like any other field.
 * What it's for: the emailed code step on the log in, register and recovery pages.
 */

import { useRef } from "react";

export function AuthCodeField({
  label,
  title,
  invalid = false,
  value,
  onChange,
}: {
  label: string;
  title: string;
  invalid?: boolean;
  value: string;
  onChange: (value: string) => void;
}) {
  const boxes = useRef<(HTMLInputElement | null)[]>([]);

  return (
    <fieldset className="min-w-0" title={title}>
      <legend className="mb-2 text-sm text-[#f2efe6]">{label}</legend>
      <div className="grid grid-cols-6 gap-2">
        {Array.from({ length: 6 }, (_, index) => (
          <input
            key={index}
            ref={(node) => {
              boxes.current[index] = node;
            }}
            inputMode="numeric"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            aria-label={`Digit ${index + 1} of 6`}
            aria-invalid={invalid}
            value={value[index] ?? ""}
            onFocus={(e) => e.target.select()}
            onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, "");
              if (!digits) {
                onChange(value.slice(0, index) + value.slice(index + 1));
                return;
              }
              const next = (value.slice(0, index) + digits + value.slice(index + 1)).slice(0, 6);
              onChange(next);
              boxes.current[Math.min(index + digits.length, 5)]?.focus();
            }}
            onPaste={(e) => {
              e.preventDefault();
              const digits = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
              onChange(digits);
              boxes.current[Math.min(digits.length, 5)]?.focus();
            }}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !value[index] && index > 0) boxes.current[index - 1]?.focus();
              if (e.key === "ArrowLeft" && index > 0) boxes.current[index - 1]?.focus();
              if (e.key === "ArrowRight" && index < 5) boxes.current[index + 1]?.focus();
            }}
            className={`h-12 w-full min-w-0 rounded-[2px] border bg-[#1f1f1f] px-0 text-center font-mono text-lg text-[#f2efe6] outline-none focus:border-[#f4e0ad] ${
              invalid ? "border-[#ff9f95]" : "border-[#53514b]"
            }`}
          />
        ))}
      </div>
    </fieldset>
  );
}
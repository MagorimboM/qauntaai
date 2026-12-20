/*
 * authField.tsx
 * What it does: a labelled text box for the auth forms. The label is tied to the input so clicking it focuses the box, and
 * `autoComplete` lets browsers and password managers fill the right value ("email", "new-password", "one-time-code"...).
 * Password boxes get a Show / Hide button. The value is passed through exactly as typed; trimming happens on submit.
 * What it's for: the email, name and password boxes on the log in, register and recovery pages.
 */

import { useId, useState } from "react";

export function AuthField({
  label,
  title,
  type = "text",
  autoComplete,
  placeholder,
  value,
  onChange,
}: {
  label: string;
  title: string;
  type?: "text" | "email" | "password";
  autoComplete?: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm text-[#151515]">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          title={title}
          type={type === "password" && showPassword ? "text" : type}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`h-12 w-full min-w-0 rounded-[2px] border border-[#c9c8c2] bg-white px-3 text-sm text-[#151515] outline-none placeholder:text-[#8b8a84] focus:border-[#151515] ${
            type === "password" ? "pr-16" : ""
          }`}
        />
        {type === "password" ? (
          <button
            type="button"
            aria-pressed={showPassword}
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 min-w-14 cursor-pointer px-2 text-sm text-[#8a6a1f]"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        ) : null}
      </div>
    </div>
  );
}
/*
 * register.page.tsx
 * What it does: the register page. Left: the form. Right: a site photo with "Good call. You're about to stop doing the maths
 * twice." and three short promises. Sign-up runs in two steps because Clerk verifies every email address:
 *   1. details: name, email, password. Clerk creates a pending sign-up and emails a 6-digit code.
 *   2. code: the person types the code. Clerk then creates the account and starts a session, and they go to the workspace
 *      switcher, where a new user with no workspaces is asked to create their first one.
 * Our own users table is not written from this page. Clerk's webhook creates the matching row (see the backend AuthService).
 * What it's for: new users creating their Quanta account.
 */

// TODO :: [clerk] confirm first and last name reach Clerk with signUp.password()
// (open a new user in the Clerk dashboard and check). The local users row is
// filled from Clerk by the webhook, so empty names there would trace back to here.
// TODO :: [backend] That row can arrive a moment after the first request from
// the switcher. If the backend can't find the user yet, create it on that first
// request instead of failing with "not found".

import { useState } from "react";
import { useSignUp } from "@clerk/react";
import { useNavigate } from "react-router";
import { AuthLayout } from "@/modules/landing/auth/components/authLayout";
import { AuthField } from "@/modules/landing/auth/components/authField";
import { AuthCodeField } from "@/modules/landing/auth/components/authCodeField";
import { LoadingModal } from "@/common/components/loadingModal";
import { readableError } from "@/modules/landing/auth/authErrors";
import type {
  RegisterRequest,
  VerifyEmailCodeRequest,
} from "@/modules/landing/auth/contracts/landing.request.contracts";
import registerImage from "@/assets/quanta-register.png";
import { clearActiveScope } from "@/common/storage/activeScope";

export function RegisterPage() {
  const navigate = useNavigate();
  const { signUp } = useSignUp();
  const [form, setForm] = useState<RegisterRequest>({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });
  const [verification, setVerification] = useState<VerifyEmailCodeRequest>({
    code: "",
  });
  const [awaitingCode, setAwaitingCode] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 0 = empty, 1 = weak, 2 = fair, 3 = strong. Only a hint; Clerk enforces the real rules.
  const strength = form.password
    ? 1 +
      Number(form.password.length >= 8) +
      Number(form.password.length >= 8 && /[A-Z]/.test(form.password) && /[^a-z]/i.test(form.password))
    : 0;

  function updateField(field: keyof RegisterRequest, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  // Step 1: create the pending sign-up and email the code
  async function handleRegister() {
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      // Values are trimmed here, not while typing, so names with spaces
      // ("Mary Ann", "van der Merwe") can be entered.
      const { error } = await signUp.password({
        emailAddress: form.email.trim(),
        password: form.password,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
      });
      if (error) {
        setErrorMessage(
          readableError(error, "Registration failed. Please check your details and try again."),
        );
        return;
      }

      const { error: sendError } = await signUp.verifications.sendEmailCode();
      if (sendError) {
        setErrorMessage(
          readableError(sendError, "We couldn't send the verification code. Please try again."),
        );
        return;
      }

      setAwaitingCode(true);
    } finally {
      setIsSubmitting(false);
    }
  }

  // Step 2: check the code, then start the session
  async function handleVerifyCode() {
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const { error } = await signUp.verifications.verifyEmailCode({
        code: verification.code.trim(),
      });
      if (error) {
        setErrorMessage(
          readableError(error, "That code didn't work. Check it and try again."),
        );
        return;
      }

      if (signUp.status !== "complete") {
        setErrorMessage("That code didn't work. Check it and try again.");
        return;
      }

      // A new account never starts inside someone else's workspace
      clearActiveScope();

      await signUp.finalize({
        navigate: async ({ decorateUrl }) => {
          const url = decorateUrl("/");
          if (url.startsWith("http")) {
            window.location.href = url;
          } else {
            navigate(url);
          }
        },
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <AuthLayout
        side="right"
        image={registerImage}
        imageAlt="Builder in a hard hat holding plans at a timber-framed construction site"
        imagePosition="50% 25%"
        intro={
          <>
            <h2 className="max-w-[600px] text-[clamp(2.15rem,4vw,3.7rem)] font-semibold leading-[1.02] tracking-[-.055em]">
              Good call.
              <br />
              <span className="text-[#f4e0ad]">You're about to stop doing the maths twice.</span>
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-[#e4dfd0] lg:text-base">
              Measure once. Build your recipes once. Take them everywhere.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {["Quantities in minutes", "Nothing missed", "Your recipes, yours"].map((chip) => (
                <li
                  key={chip}
                  className="rounded-[2px] border border-[#f4e0ad] bg-[#151515]/70 px-3 py-2 font-mono text-xs text-[#f4e0ad]"
                >
                  {chip}
                </li>
              ))}
            </ul>
          </>
        }
      >
        {!awaitingCode ? (
          <>
            <p className="mb-3 flex items-center gap-3 font-mono text-xs font-medium tracking-[.12em] text-[#f4e0ad]">
              <span aria-hidden="true" className="h-px w-5 bg-[#f4e0ad]" />
              CREATE YOUR ACCOUNT
            </p>
            <h1 className="mb-2 text-[38px] font-semibold leading-[1.04] tracking-[-.055em] lg:text-[46px]">
              Get started.
            </h1>
            <p className="mb-6 text-sm leading-relaxed text-[#bdb9ab]">Set up your Quanta account.</p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleRegister();
              }}
              className="grid gap-4"
            >
              {errorMessage ? (
                <p
                  role="alert"
                  className="border-l-2 border-[#ff9f95] bg-[#2b1d1c] px-3 py-2 text-sm text-[#ffc3bc]"
                >
                  {errorMessage}
                </p>
              ) : null}

              <div className="grid grid-cols-2 gap-3">
                <AuthField
                  label="First name"
                  title="register-first-name"
                  autoComplete="given-name"
                  placeholder="First name"
                  value={form.firstName}
                  onChange={(value) => updateField("firstName", value)}
                />
                <AuthField
                  label="Last name"
                  title="register-last-name"
                  autoComplete="family-name"
                  placeholder="Last name"
                  value={form.lastName}
                  onChange={(value) => updateField("lastName", value)}
                />
              </div>
              <AuthField
                label="Work email"
                title="register-email"
                type="email"
                autoComplete="email"
                placeholder="you@company.com"
                value={form.email}
                onChange={(value) => updateField("email", value)}
              />
              <div>
                <AuthField
                  label="Password"
                  title="register-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                  value={form.password}
                  onChange={(value) => updateField("password", value)}
                />
                <div aria-hidden="true" className="mt-3 grid grid-cols-3 gap-1.5">
                  {[1, 2, 3].map((level) => (
                    <span
                      key={level}
                      className={`h-0.5 ${
                        level <= strength
                          ? strength === 1
                            ? "bg-[#ff9f95]"
                            : "bg-[#f4e0ad]"
                          : "bg-[#47443d]"
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-2 text-sm text-[#bdb9ab]">
                  Password strength: {["not set", "weak", "fair", "strong"][strength]}
                </p>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="relative flex min-h-12 w-full cursor-pointer items-center justify-center rounded-[2px] bg-[#f4e0ad] px-4 font-mono text-xs font-medium tracking-[.12em] text-[#151515] transition-colors hover:bg-[#fff0c9] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  "REGISTERING…"
                ) : (
                  <>
                    REGISTER
                    <span aria-hidden="true" className="absolute right-4 text-lg">
                      ↗
                    </span>
                  </>
                )}
              </button>
            </form>

            <p className="mt-4 text-center text-sm text-[#bdb9ab]">
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="inline-flex min-h-11 cursor-pointer items-center text-[#f4e0ad] underline decoration-[#8f805c] underline-offset-4 hover:decoration-[#f4e0ad]"
              >
                Log in
              </button>
            </p>
          </>
        ) : (
          <>
            <p className="mb-3 flex items-center gap-3 font-mono text-xs font-medium tracking-[.12em] text-[#f4e0ad]">
              <span aria-hidden="true" className="h-px w-5 bg-[#f4e0ad]" />
              VERIFY YOUR EMAIL
            </p>
            <h1 className="mb-2 text-[38px] font-semibold leading-[1.04] tracking-[-.055em] lg:text-[46px]">
              Check your email
            </h1>
            <p className="mb-6 mt-4 break-words text-sm leading-relaxed text-[#bdb9ab]">
              Enter the six-digit verification code for{" "}
              <strong className="text-[#f2efe6]">{form.email.trim()}</strong>.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleVerifyCode();
              }}
              className="grid gap-4"
            >
              {errorMessage ? (
                <p
                  role="alert"
                  className="border-l-2 border-[#ff9f95] bg-[#2b1d1c] px-3 py-2 text-sm text-[#ffc3bc]"
                >
                  {errorMessage}
                </p>
              ) : null}

              <AuthCodeField
                label="Verification code"
                title="register-verification-code"
                invalid={Boolean(errorMessage)}
                value={verification.code}
                onChange={(value) => setVerification({ code: value })}
              />

              <button
                type="submit"
                disabled={isSubmitting}
                className="relative flex min-h-12 w-full cursor-pointer items-center justify-center rounded-[2px] bg-[#f4e0ad] px-4 font-mono text-xs font-medium tracking-[.12em] text-[#151515] transition-colors hover:bg-[#fff0c9] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "VERIFYING…" : "VERIFY AND FINISH"}
              </button>
            </form>
          </>
        )}
      </AuthLayout>

      <LoadingModal
        show={isSubmitting}
        message={awaitingCode ? "Verifying your code..." : "Creating your account..."}
      />
    </>
  );
}
/*
 * recover.page.tsx
 * What it does: the account recovery page, for someone who forgot their password. Left: a site photo with "We'll get you back
 * in. Sooner than you think." Right: the recovery form, in four steps:
 *   1. email: Clerk emails a reset code to the address.
 *   2. code: the person types the six-digit code.
 *   3. new password: typed twice. Clerk sets it and signs the person out of their other sessions.
 *   4. done: a confirmation. The password is changed and Clerk has a signed-in session ready; "Continue" starts it and goes to the
 *      workspace switcher (the signed-in "/"), the same place a normal log in ends up.
 * What it's for: getting back into an account without contacting anyone.
 */

import { useEffect, useState } from "react";
import { useSignIn } from "@clerk/react";
import { useNavigate } from "react-router";
import { AuthLayout } from "@/modules/landing/auth/components/authLayout";
import { AuthField } from "@/modules/landing/auth/components/authField";
import { AuthCodeField } from "@/modules/landing/auth/components/authCodeField";
import { LoadingModal } from "@/common/components/loadingModal";
import { readableError } from "@/modules/landing/auth/authErrors";
import type {
  RecoverRequest,
  ResetPasswordRequest,
  VerifyEmailCodeRequest,
} from "@/modules/landing/auth/contracts/landing.request.contracts";
import recoveryImage from "@/assets/quanta-recovery.png";
import { clearActiveScope } from "@/common/storage/activeScope";

export function RecoverPage() {
  const navigate = useNavigate();
  const { signIn } = useSignIn();
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [form, setForm] = useState<RecoverRequest>({ email: "" });
  const [verification, setVerification] = useState<VerifyEmailCodeRequest>({
    code: "",
  });
  const [reset, setReset] = useState<ResetPasswordRequest>({
    password: "",
    confirmPassword: "",
  });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendAt, setResendAt] = useState(0);
  const [seconds, setSeconds] = useState(0);

  // 0 = empty, 1 = weak, 2 = fair, 3 = strong. Only a hint; Clerk enforces the real rules.
  const strength = reset.password
    ? 1 +
      Number(reset.password.length >= 8) +
      Number(reset.password.length >= 8 && /[A-Z]/.test(reset.password) && /[^a-z]/i.test(reset.password))
    : 0;

  // "Resend code (30s)": counts down to zero, then the link works again
  useEffect(() => {
    if (!resendAt) return;
    const interval = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((resendAt - Date.now()) / 1000));
      setSeconds(remaining);
      if (remaining === 0) window.clearInterval(interval);
    }, 250);
    return () => window.clearInterval(interval);
  }, [resendAt]);

  // Step 1: find the account and email the reset code
  async function handleSendCode() {
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const { error } = await signIn.create({ identifier: form.email.trim() });

      // An email with no account moves on to the code step like any other, on
      // purpose: a different answer for "no such email" would reveal which emails
      // have accounts. No code ever arrives for it, so it can't get past step 2.
      if (error && error.code !== "form_identifier_not_found") {
        setErrorMessage(
          readableError(error, "We couldn't start the recovery. Please try again."),
        );
        return;
      }

      if (!error) {
        const { error: sendError } = await signIn.resetPasswordEmailCode.sendCode();
        if (sendError) {
          setErrorMessage(
            readableError(sendError, "We couldn't send the code. Please try again."),
          );
          return;
        }
      }

      setResendAt(Date.now() + 30_000);
      setSeconds(30);
      setStep(1);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function sendNewCode() {
    setErrorMessage(null);
    setVerification({ code: "" });
    setIsSubmitting(true);

    try {
      const { error } = await signIn.resetPasswordEmailCode.sendCode();
      if (error) {
        setErrorMessage(
          readableError(error, "We couldn't send a new code. Please try again."),
        );
        return;
      }
      setResendAt(Date.now() + 30_000);
      setSeconds(30);
    } finally {
      setIsSubmitting(false);
    }
  }

  // Step 2: check the code
  async function handleVerifyCode() {
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const { error } = await signIn.resetPasswordEmailCode.verifyCode({
        code: verification.code.trim(),
      });
      if (error || signIn.status !== "needs_new_password") {
        setErrorMessage("That code didn't work. Check it and try again.");
        return;
      }

      setStep(2);
    } finally {
      setIsSubmitting(false);
    }
  }

  // Step 3: set the new password
  async function handleResetPassword() {
    setErrorMessage(null);

    if (reset.password !== reset.confirmPassword) {
      setErrorMessage("Your passwords don't match.");
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await signIn.resetPasswordEmailCode.submitPassword({
        password: reset.password,
        signOutOfOtherSessions: true,
      });
      if (error) {
        setErrorMessage(
          readableError(error, "We couldn't set that password. Please try a different one."),
        );
        return;
      }

      if (signIn.status !== "complete") {
        setErrorMessage("We couldn't finish the recovery. Please start again.");
        return;
      }

      setReset({ password: "", confirmPassword: "" });
      setStep(3);
    } finally {
      setIsSubmitting(false);
    }
  }

  // Step 4: the session is ready. Forget any workspace saved by a previous person on
  // this browser, start the session, and go to the workspace switcher.
  async function startSession() {
    clearActiveScope();

    await signIn.finalize({
      navigate: async ({ decorateUrl }) => {
        const url = decorateUrl("/");
        if (url.startsWith("http")) {
          window.location.href = url;
        } else {
          navigate(url);
        }
      },
    });
  }

  return (
    <>
      <AuthLayout
        side="left"
        image={recoveryImage}
        imageAlt="Warm work lights glowing inside a timber house frame at dusk"
        imagePosition="50% 43%"
        intro={
          <>
            <h2 className="text-[clamp(2rem,4.1vw,4rem)] font-semibold leading-[1.04] tracking-[-.055em]">
              We'll get you back in.
              <br />
              <span className="text-[#f4e0ad]">Sooner than you think.</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#ddd8ca] md:text-base">
              Your projects, recipes and quantities are safe.
            </p>
          </>
        }
      >
        {step === 0 ? (
          <>
            <div className="mb-4 flex items-center justify-between gap-3 font-mono text-xs font-medium tracking-[.12em]">
              <span className="text-[#f4e0ad]">RECOVER YOUR ACCOUNT</span>
              <span className="shrink-0 text-[#bdb9ab]">01 / 03</span>
            </div>
            <h1 className="text-[38px] font-semibold leading-[1.06] tracking-[-.055em] lg:text-[46px]">
              Forgot your password?
            </h1>
            <p className="mb-7 mt-4 text-sm leading-relaxed text-[#bdb9ab]">
              Enter your email and we'll send you a code.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendCode();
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

              <AuthField
                label="Email address"
                title="recover-email"
                type="email"
                autoComplete="email"
                placeholder="you@company.com"
                value={form.email}
                onChange={(value) => setForm({ email: value })}
              />

              <button
                type="submit"
                disabled={isSubmitting}
                className="relative flex min-h-12 w-full cursor-pointer items-center justify-center rounded-[2px] bg-[#f4e0ad] px-4 font-mono text-xs font-medium tracking-[.12em] text-[#151515] transition-colors hover:bg-[#fff0c9] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  "SENDING CODE…"
                ) : (
                  <>
                    SEND CODE
                    <span aria-hidden="true" className="absolute right-4 text-lg">
                      ↗
                    </span>
                  </>
                )}
              </button>
            </form>

            <button
              type="button"
              onClick={() => navigate("/login")}
              className="mt-3 inline-flex min-h-11 cursor-pointer items-center text-sm text-[#f4e0ad] underline decoration-[#8f805c] underline-offset-4 hover:decoration-[#f4e0ad]"
            >
              ← Back to log in
            </button>
          </>
        ) : step === 1 ? (
          <>
            <div className="mb-4 flex items-center justify-between gap-3 font-mono text-xs font-medium tracking-[.12em]">
              <span className="text-[#f4e0ad]">VERIFY YOUR EMAIL</span>
              <span className="shrink-0 text-[#bdb9ab]">02 / 03</span>
            </div>
            <h1 className="text-[38px] font-semibold leading-[1.06] tracking-[-.055em] lg:text-[46px]">
              Check your email
            </h1>
            <p className="mb-7 mt-4 break-words text-sm leading-relaxed text-[#bdb9ab]">
              Enter the six-digit code for{" "}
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
                title="recover-verification-code"
                invalid={Boolean(errorMessage)}
                value={verification.code}
                onChange={(value) => setVerification({ code: value })}
              />

              <button
                type="button"
                disabled={isSubmitting || seconds > 0}
                onClick={sendNewCode}
                className="inline-flex min-h-11 cursor-pointer items-center justify-self-start text-sm text-[#f4e0ad] underline decoration-[#8f805c] underline-offset-4 hover:decoration-[#f4e0ad] disabled:cursor-default disabled:text-[#bdb9ab] disabled:no-underline"
              >
                {seconds > 0 ? `Resend code (${seconds}s)` : "Resend code"}
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="relative flex min-h-12 w-full cursor-pointer items-center justify-center rounded-[2px] bg-[#f4e0ad] px-4 font-mono text-xs font-medium tracking-[.12em] text-[#151515] transition-colors hover:bg-[#fff0c9] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "VERIFYING…" : "VERIFY"}
              </button>
            </form>
          </>
        ) : step === 2 ? (
          <>
            <div className="mb-4 flex items-center justify-between gap-3 font-mono text-xs font-medium tracking-[.12em]">
              <span className="text-[#f4e0ad]">RESET YOUR PASSWORD</span>
              <span className="shrink-0 text-[#bdb9ab]">03 / 03</span>
            </div>
            <h1 className="text-[38px] font-semibold leading-[1.06] tracking-[-.055em] lg:text-[46px]">
              Choose a new password
            </h1>
            <p className="mb-7 mt-4 text-sm leading-relaxed text-[#bdb9ab]">
              Use at least 8 characters for your new password.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleResetPassword();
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

              <div>
                <AuthField
                  label="New password"
                  title="recover-new-password"
                  type="password"
                  autoComplete="new-password"
                  value={reset.password}
                  onChange={(value) => setReset((prev) => ({ ...prev, password: value }))}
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
              <AuthField
                label="Confirm password"
                title="recover-confirm-password"
                type="password"
                autoComplete="new-password"
                value={reset.confirmPassword}
                onChange={(value) => setReset((prev) => ({ ...prev, confirmPassword: value }))}
              />

              <button
                type="submit"
                disabled={isSubmitting}
                className="relative flex min-h-12 w-full cursor-pointer items-center justify-center rounded-[2px] bg-[#f4e0ad] px-4 font-mono text-xs font-medium tracking-[.12em] text-[#151515] transition-colors hover:bg-[#fff0c9] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  "RESETTING PASSWORD…"
                ) : (
                  <>
                    RESET PASSWORD
                    <span aria-hidden="true" className="absolute right-4 text-lg">
                      ↗
                    </span>
                  </>
                )}
              </button>
            </form>
          </>
        ) : (
          <>
            <div
              aria-hidden="true"
              className="mb-6 grid size-12 place-items-center rounded-[2px] bg-[#f4e0ad] text-2xl text-[#151515]"
            >
              ✓
            </div>
            <h1 className="text-[38px] font-semibold leading-[1.06] tracking-[-.055em] lg:text-[46px]">
              Password updated
            </h1>
            <p className="mb-7 mt-4 text-sm leading-relaxed text-[#bdb9ab]">
              You're back in. Your projects, recipes and quantities are right where you left them.
            </p>
            <button
              type="button"
              onClick={startSession}
              className="relative flex min-h-12 w-full cursor-pointer items-center justify-center rounded-[2px] bg-[#f4e0ad] px-4 font-mono text-xs font-medium tracking-[.12em] text-[#151515] transition-colors hover:bg-[#fff0c9]"
            >
              CONTINUE
              <span aria-hidden="true" className="absolute right-4 text-lg">
                ↗
              </span>
            </button>
          </>
        )}
      </AuthLayout>

      <LoadingModal
        show={isSubmitting}
        message={
          step === 0
            ? "Sending your code..."
            : step === 1
              ? "Verifying your code..."
              : "Updating your password..."
        }
      />
    </>
  );
}
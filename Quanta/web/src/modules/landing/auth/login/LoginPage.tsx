/*
 * login.page.tsx
 * What it does: the log in page. Left: a site photo with "Welcome back. Let's knock out these projects fast." Right: the log in
 * form, in up to two steps:
 *   1. email and password. Clerk checks them; this page never sees or stores them beyond the form.
 *   2. a code, only on a browser Clerk hasn't seen for this account. The password was right, but Clerk (its "Client Trust"
 *      protection) wants proof that the person also controls the email address before it trusts the new browser, so it emails a
 *      code. A stolen password alone is then not enough to get in.
 * Once Clerk is satisfied it starts a session. App then swaps the signed-out routes for the signed-in ones, which unmounts this
 * page, so there is no confirmation screen: the person goes straight to the workspace switcher (the signed-in "/") to pick the
 * company or personal workspace they want to work in.
 * What it's for: returning users getting back into their projects.
 */

import { useState } from "react";
import { useSignIn } from "@clerk/react";
import { useNavigate } from "react-router";
import { AuthLayout } from "@/modules/landing/auth/components/authLayout";
import { AuthField } from "@/modules/landing/auth/components/authField";
import { AuthCodeField } from "@/modules/landing/auth/components/authCodeField";
import { LoadingModal } from "@/common/components/loadingModal";
import type {
  LoginRequest,
  VerifyEmailCodeRequest,
} from "@/modules/landing/auth/contracts/landing.request.contracts";
import loginImage from "@/assets/quanta-login.png";
import { clearActiveScope } from "@/common/storage/activeScope";

export function LoginPage() {
  const navigate = useNavigate();
  const { signIn } = useSignIn();
  const [form, setForm] = useState<LoginRequest>({ email: "", password: "" });
  const [verification, setVerification] = useState<VerifyEmailCodeRequest>({
    code: "",
  });
  const [awaitingCode, setAwaitingCode] = useState<boolean>(false);
  const [loginFailed, setLoginFailed] = useState<boolean>(false);
  const [codeFailed, setCodeFailed] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  function updateField(field: keyof LoginRequest, value: string) {
    setForm((prev: any) => ({ ...prev, [field]: value }));
  }

  // The session is ready: forget any workspace saved by a previous person on this
  // browser, start the session, and go to the workspace switcher.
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

  // Step 1: check the email and password
  async function handleLogin() {
    setLoginFailed(false);
    setIsSubmitting(true);

    try {
      const { error } = await signIn.password({
        emailAddress: form.email.trim(),
        password: form.password,
      });

      // One generic failure message on purpose: a different message for "no such
      // email" and "wrong password" would reveal which emails have accounts.
      if (error) {
        setLoginFailed(true);
        return;
      }

      // Password accepted, but this browser is new to the account: Clerk wants an
      // emailed code before it will trust it. Send the code and ask for it.
      if (signIn.status === "needs_client_trust") {
        const { error: sendError } = await signIn.mfa.sendEmailCode();
        if (sendError) {
          setLoginFailed(true);
          return;
        }
        setAwaitingCode(true);
        return;
      }

      // Anything else unfinished (for example a second factor Quanta doesn't
      // support yet) is treated as a failed sign-in.
      if (signIn.status !== "complete") {
        setLoginFailed(true);
        return;
      }

      await startSession();
    } finally {
      setIsSubmitting(false);
    }
  }

  // Step 2: check the emailed code
  async function handleVerifyCode() {
    setCodeFailed(false);
    setIsSubmitting(true);

    try {
      const { error } = await signIn.mfa.verifyEmailCode({
        code: verification.code.trim(),
      });
      if (error || signIn.status !== "complete") {
        setCodeFailed(true);
        return;
      }

      await startSession();
    } finally {
      setIsSubmitting(false);
    }
  }

  async function sendNewCode() {
    setCodeFailed(false);
    setVerification({ code: "" });
    await signIn.mfa.sendEmailCode();
  }

  function backToPassword() {
    setAwaitingCode(false);
    setCodeFailed(false);
    setVerification({ code: "" });
  }

  return (
    <>
      <AuthLayout
        side="left"
        image={loginImage}
        imageAlt="Timber house frame and crane at a residential construction site at golden hour"
        imagePosition="50% 35%"
        intro={
          <>
            <h2 className="max-w-[590px] text-[clamp(1.65rem,3.95vw,3.75rem)] font-semibold leading-[1.05] tracking-[-.055em]">
              Welcome back.
              <br />
              <span className="text-[#f4e0ad]">Let's knock out these projects fast.</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#ddd8ca] lg:text-base">
              Your recipes and quantities are right where you left them.
            </p>
          </>
        }
      >
        {!awaitingCode ? (
          <>
            <p className="mb-3 flex items-center gap-3 font-mono text-xs font-medium tracking-[.12em] text-[#f4e0ad]">
              <span aria-hidden="true" className="h-px w-5 bg-[#f4e0ad]" />
              LOG IN
            </p>
            <h1 className="mb-7 text-[38px] font-semibold leading-[1.06] tracking-[-.055em] lg:text-[46px]">
              Log in to Quanta.
            </h1>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleLogin();
              }}
              className="grid gap-4"
            >
              {loginFailed ? (
                <p
                  role="alert"
                  className="border-l-2 border-[#ff9f95] bg-[#2b1d1c] px-3 py-2 text-sm text-[#ffc3bc]"
                >
                  Log in failed. Check your email and password and try again.
                </p>
              ) : null}

              <AuthField
                label="Email"
                title="login-email"
                type="email"
                autoComplete="email"
                placeholder="you@company.com"
                value={form.email}
                onChange={(value) => updateField("email", value)}
              />
              <div>
                <AuthField
                  label="Password"
                  title="login-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={(value) => updateField("password", value)}
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => navigate("/recover")}
                    className="inline-flex min-h-11 cursor-pointer items-center text-sm text-[#f4e0ad] underline decoration-[#8f805c] underline-offset-4 hover:decoration-[#f4e0ad]"
                  >
                    Forgot password?
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="relative flex min-h-12 w-full cursor-pointer items-center justify-center rounded-[2px] bg-[#f4e0ad] px-4 font-mono text-xs font-medium tracking-[.12em] text-[#151515] transition-colors hover:bg-[#fff0c9] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  "LOGGING IN…"
                ) : (
                  <>
                    LOG IN
                    <span aria-hidden="true" className="absolute right-4 text-lg">
                      ↗
                    </span>
                  </>
                )}
              </button>
            </form>

            <p className="mt-4 text-center text-sm text-[#bdb9ab]">
              New to Quanta?{" "}
              <button
                type="button"
                onClick={() => navigate("/register")}
                className="inline-flex min-h-11 cursor-pointer items-center text-[#f4e0ad] underline decoration-[#8f805c] underline-offset-4 hover:decoration-[#f4e0ad]"
              >
                Register
              </button>
            </p>
          </>
        ) : (
          <>
            <p className="mb-3 flex items-center gap-3 font-mono text-xs font-medium tracking-[.12em] text-[#f4e0ad]">
              <span aria-hidden="true" className="h-px w-5 bg-[#f4e0ad]" />
              VERIFY YOUR EMAIL
            </p>
            <h1 className="text-[38px] font-semibold leading-[1.06] tracking-[-.055em] lg:text-[46px]">
              Check your email
            </h1>
            <p className="mb-7 mt-4 break-words text-sm leading-relaxed text-[#bdb9ab]">
              This browser is new to your account. Enter the six-digit code we sent to{" "}
              <strong className="text-[#f2efe6]">{form.email.trim()}</strong>.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleVerifyCode();
              }}
              className="grid gap-4"
            >
              {codeFailed ? (
                <p
                  role="alert"
                  className="border-l-2 border-[#ff9f95] bg-[#2b1d1c] px-3 py-2 text-sm text-[#ffc3bc]"
                >
                  That code didn't work. Check it and try again.
                </p>
              ) : null}

              <AuthCodeField
                label="Verification code"
                title="login-verification-code"
                invalid={codeFailed}
                value={verification.code}
                onChange={(value) => setVerification({ code: value })}
              />

              <div className="flex items-center justify-between gap-2 text-sm">
                <button
                  type="button"
                  onClick={sendNewCode}
                  className="inline-flex min-h-11 cursor-pointer items-center text-[#f4e0ad] underline decoration-[#8f805c] underline-offset-4 hover:decoration-[#f4e0ad]"
                >
                  Send a new code
                </button>
                <button
                  type="button"
                  onClick={backToPassword}
                  className="inline-flex min-h-11 cursor-pointer items-center text-[#f4e0ad] underline decoration-[#8f805c] underline-offset-4 hover:decoration-[#f4e0ad]"
                >
                  Back
                </button>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="relative flex min-h-12 w-full cursor-pointer items-center justify-center rounded-[2px] bg-[#f4e0ad] px-4 font-mono text-xs font-medium tracking-[.12em] text-[#151515] transition-colors hover:bg-[#fff0c9] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "VERIFYING…" : "VERIFY AND LOG IN"}
              </button>
            </form>
          </>
        )}
      </AuthLayout>

      <LoadingModal
        show={isSubmitting}
        message={awaitingCode ? "Verifying your code..." : "Logging in..."}
      />
    </>
  );
}
// What a person types into the sign-in, sign-up and account recovery forms. These go to Clerk,
// not to our backend: Clerk checks the credentials and sends the verification email.

export type LoginRequest = {
  email: string;
  password: string;
};

export type RegisterRequest = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
};

// The code Clerk emails to confirm a new sign-up's address, a new browser, or a password reset
export type VerifyEmailCodeRequest = {
  code: string;
};

// Account recovery, step 1: the email address Clerk sends the reset code to
export type RecoverRequest = {
  email: string;
};

// Account recovery, step 3: the new password, typed twice
export type ResetPasswordRequest = {
  password: string;
  confirmPassword: string;
};
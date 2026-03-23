import type { WrapsEmail } from "@wraps.dev/email";

let _email: WrapsEmail;

// CJS build avoids "Dynamic require" error in the ESM build
const EMAIL_MODULE = "@wraps.dev/email/dist/index.js";

export async function getEmail() {
  if (!_email) {
    const { WrapsEmail } = await import(/* @vite-ignore */ EMAIL_MODULE);
    _email = new WrapsEmail({
      region: process.env.AWS_SES_REGION ?? "us-east-1",
    });
  }
  return _email;
}

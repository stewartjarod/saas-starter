import { WrapsEmail } from "@wraps.dev/email";

export const email = new WrapsEmail({
  region: process.env.AWS_SES_REGION ?? "us-east-1",
});

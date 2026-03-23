import { createFileRoute } from "@tanstack/react-router";
import { ForgotPasswordForm } from "../../components/forgot-password-form.js";

export const Route = createFileRoute("/_auth/forgot-password")({
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  return (
    <>
      <div className="space-y-1 text-center">
        <h1 className="font-semibold text-lg">Forgot your password?</h1>
        <p className="text-muted-foreground text-xs">
          Enter your email and we&apos;ll send you a reset link
        </p>
      </div>
      <ForgotPasswordForm />
    </>
  );
}

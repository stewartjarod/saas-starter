import { createFileRoute } from "@tanstack/react-router";
import { ResetPasswordForm } from "../../components/reset-password-form.js";

export const Route = createFileRoute("/_auth/reset-password")({
  validateSearch: (search: Record<string, unknown>) => ({
    token: typeof search.token === "string" ? search.token : undefined,
    error: typeof search.error === "string" ? search.error : undefined,
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const { token, error } = Route.useSearch();

  return (
    <>
      <div className="space-y-1 text-center">
        <h1 className="font-semibold text-lg">Reset your password</h1>
        <p className="text-muted-foreground text-xs">
          Enter your new password below
        </p>
      </div>
      <ResetPasswordForm error={error} token={token} />
    </>
  );
}

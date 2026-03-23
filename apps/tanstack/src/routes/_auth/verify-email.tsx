import { createFileRoute } from "@tanstack/react-router";
import { VerifyEmail } from "../../components/verify-email.js";

export const Route = createFileRoute("/_auth/verify-email")({
  validateSearch: (search: Record<string, unknown>) => ({
    email: typeof search.email === "string" ? search.email : undefined,
  }),
  component: VerifyEmailPage,
});

function VerifyEmailPage() {
  return (
    <>
      <div className="space-y-1 text-center">
        <h1 className="font-semibold text-lg">Verify your email</h1>
        <p className="text-muted-foreground text-xs">
          We sent you a verification link
        </p>
      </div>
      <VerifyEmail />
    </>
  );
}

import { ResetPasswordForm } from "@/components/reset-password-form";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; error?: string }>;
}) {
  const { token, error } = await searchParams;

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

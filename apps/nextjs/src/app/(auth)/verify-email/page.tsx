import { VerifyEmail } from "@/components/verify-email";

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const { email } = await searchParams;

  return (
    <>
      <div className="space-y-1 text-center">
        <h1 className="font-semibold text-lg">Verify your email</h1>
        <p className="text-muted-foreground text-xs">
          We sent you a verification link
        </p>
      </div>
      <VerifyEmail email={email} />
    </>
  );
}

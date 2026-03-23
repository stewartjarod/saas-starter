import { useSearch } from "@tanstack/react-router";
import { sendVerificationEmail } from "@workspace/auth/client";
import { Button } from "@workspace/ui/components/button";
import { useState } from "react";
import { toast } from "sonner";

export function VerifyEmail() {
  const { email } = useSearch({ strict: false });
  const [loading, setLoading] = useState(false);

  const handleResend = async () => {
    if (!email) {
      return;
    }
    setLoading(true);

    const { error } = await sendVerificationEmail({
      email,
      callbackURL: "/onboarding",
    });

    if (error) {
      toast.error(error.message ?? "Failed to resend verification email");
    } else {
      toast.success("Verification email sent");
    }

    setLoading(false);
  };

  return (
    <div className="grid gap-4 text-center">
      <p className="text-sm">
        Check your email for a verification link. Click the link to verify your
        email address and get started.
      </p>
      {email && (
        <p className="text-muted-foreground text-xs">
          Sent to <strong>{email}</strong>
        </p>
      )}
      <Button
        disabled={loading || !email}
        onClick={handleResend}
        variant="outline"
      >
        {loading ? "Sending..." : "Resend verification email"}
      </Button>
    </div>
  );
}

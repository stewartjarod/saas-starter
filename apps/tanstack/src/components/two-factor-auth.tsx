import { authClient, useSession } from "@workspace/auth/client";
import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import { ShieldCheck } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import type { FormEvent } from "react";
import { useState } from "react";
import { toast } from "sonner";

type TwoFactorStep =
  | "idle"
  | "password-prompt"
  | "qr-setup"
  | "verify"
  | "backup-codes"
  | "disabling";

export function TwoFactorAuth() {
  const { data: session } = useSession();
  const enabled = session?.user?.twoFactorEnabled ?? false;

  const [step, setStep] = useState<TwoFactorStep>("idle");
  const [loading, setLoading] = useState(false);
  const [totpURI, setTotpURI] = useState("");
  const [backupCodes, setBackupCodes] = useState<Array<string>>([]);

  const dialogOpen = step !== "idle";

  const handleClose = () => {
    setStep("idle");
    setTotpURI("");
    setBackupCodes([]);
  };

  const handlePasswordSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const password = formData.get("password") as string;

    const { data, error } = await authClient.twoFactor.enable({ password });

    setLoading(false);

    if (error) {
      toast.error(error.message ?? "Failed to enable 2FA");
      return;
    }

    if (data) {
      setTotpURI(data.totpURI);
      setBackupCodes(data.backupCodes);
      setStep("qr-setup");
    }
  };

  const handleVerifySubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const code = formData.get("code") as string;

    const { error } = await authClient.twoFactor.verifyTotp({ code });

    setLoading(false);

    if (error) {
      toast.error(error.message ?? "Invalid verification code");
      return;
    }

    setStep("backup-codes");
    toast.success("Two-factor authentication enabled");
  };

  const handleDisableSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const password = formData.get("password") as string;

    const { error } = await authClient.twoFactor.disable({ password });

    setLoading(false);

    if (error) {
      toast.error(error.message ?? "Failed to disable 2FA");
      return;
    }

    handleClose();
    toast.success("Two-factor authentication disabled");
  };

  const secret = totpURI.split("secret=")[1]?.split("&")[0] ?? "";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Two-Factor Authentication</CardTitle>
        <CardDescription>
          Add an extra layer of security to your account.
        </CardDescription>
        {enabled && <Badge>Enabled</Badge>}
      </CardHeader>
      <CardContent>
        {enabled ? (
          <Button onClick={() => setStep("disabling")} variant="destructive">
            Disable 2FA
          </Button>
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-6">
            <ShieldCheck className="h-8 w-8 text-muted-foreground" />
            <p className="text-muted-foreground text-sm">
              Enable two-factor authentication
            </p>
            <Button
              onClick={() => setStep("password-prompt")}
              variant="outline"
            >
              Enable 2FA
            </Button>
          </div>
        )}
      </CardContent>

      <Dialog onOpenChange={(open) => !open && handleClose()} open={dialogOpen}>
        <DialogContent>
          {step === "password-prompt" && (
            <form onSubmit={handlePasswordSubmit}>
              <DialogHeader>
                <DialogTitle>Enable Two-Factor Authentication</DialogTitle>
                <DialogDescription>
                  Enter your password to continue.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-2 py-4">
                <Label htmlFor="2fa-password">Password</Label>
                <Input
                  id="2fa-password"
                  name="password"
                  required
                  type="password"
                />
              </div>
              <DialogFooter>
                <Button disabled={loading} type="submit">
                  {loading ? "Verifying..." : "Continue"}
                </Button>
              </DialogFooter>
            </form>
          )}

          {step === "qr-setup" && (
            <>
              <DialogHeader>
                <DialogTitle>Scan QR Code</DialogTitle>
                <DialogDescription>
                  Scan this QR code with your authenticator app.
                </DialogDescription>
              </DialogHeader>
              <div className="flex flex-col items-center gap-4 py-4">
                <QRCodeSVG level="M" size={200} value={totpURI} />
                {secret && (
                  <div className="text-center">
                    <p className="text-muted-foreground text-xs">
                      Manual entry:
                    </p>
                    <code className="mt-1 block font-mono text-sm">
                      {secret}
                    </code>
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button onClick={() => setStep("verify")}>
                  I&apos;ve scanned it
                </Button>
              </DialogFooter>
            </>
          )}

          {step === "verify" && (
            <form onSubmit={handleVerifySubmit}>
              <DialogHeader>
                <DialogTitle>Verify Code</DialogTitle>
                <DialogDescription>
                  Enter the 6-digit code from your authenticator app.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-2 py-4">
                <Label htmlFor="2fa-code">Verification Code</Label>
                <Input
                  autoComplete="one-time-code"
                  id="2fa-code"
                  inputMode="numeric"
                  maxLength={6}
                  name="code"
                  pattern="[0-9]{6}"
                  required
                />
              </div>
              <DialogFooter>
                <Button disabled={loading} type="submit">
                  {loading ? "Verifying..." : "Verify"}
                </Button>
              </DialogFooter>
            </form>
          )}

          {step === "backup-codes" && (
            <>
              <DialogHeader>
                <DialogTitle>Backup Codes</DialogTitle>
                <DialogDescription>
                  Save these codes in a safe place. You can use them to sign in
                  if you lose access to your authenticator app.
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-2 py-4">
                {backupCodes.map((code) => (
                  <code
                    className="rounded bg-muted px-2 py-1 text-center font-mono text-xs"
                    key={code}
                  >
                    {code}
                  </code>
                ))}
              </div>
              <DialogFooter>
                <Button
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(
                        backupCodes.join("\n")
                      );
                      toast.success("Backup codes copied");
                    } catch {
                      toast.error("Failed to copy to clipboard");
                    }
                  }}
                  variant="outline"
                >
                  Copy all
                </Button>
                <Button onClick={handleClose}>Done</Button>
              </DialogFooter>
            </>
          )}

          {step === "disabling" && (
            <form onSubmit={handleDisableSubmit}>
              <DialogHeader>
                <DialogTitle>Disable Two-Factor Authentication</DialogTitle>
                <DialogDescription>
                  Enter your password to disable 2FA.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-2 py-4">
                <Label htmlFor="2fa-disable-password">Password</Label>
                <Input
                  id="2fa-disable-password"
                  name="password"
                  required
                  type="password"
                />
              </div>
              <DialogFooter>
                <Button disabled={loading} type="submit" variant="destructive">
                  {loading ? "Disabling..." : "Disable 2FA"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}

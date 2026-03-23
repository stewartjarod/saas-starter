import { ActiveSessions } from "@/components/active-sessions";
import { ChangePassword } from "@/components/change-password";
import { PasskeyManagement } from "@/components/passkey-management";
import { TwoFactorAuth } from "@/components/two-factor-auth";

export default function SecurityPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-semibold text-lg">Security</h1>
        <p className="text-muted-foreground text-sm">
          Manage your account security settings.
        </p>
      </div>
      <ChangePassword />
      <div className="grid grid-cols-2 gap-4">
        <PasskeyManagement />
        <TwoFactorAuth />
      </div>
      <ActiveSessions />
    </div>
  );
}

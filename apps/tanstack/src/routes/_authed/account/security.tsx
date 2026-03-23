import { createFileRoute } from "@tanstack/react-router";
import { ActiveSessions } from "../../../components/active-sessions.js";
import { ChangePassword } from "../../../components/change-password.js";
import { PasskeyManagement } from "../../../components/passkey-management.js";
import { TwoFactorAuth } from "../../../components/two-factor-auth.js";

export const Route = createFileRoute("/_authed/account/security")({
  component: SecurityPage,
});

function SecurityPage() {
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

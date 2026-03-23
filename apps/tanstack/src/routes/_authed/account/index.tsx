import { createFileRoute } from "@tanstack/react-router";
import { AvatarUpload } from "../../../components/avatar-upload.js";
import { ProfileForm } from "../../../components/profile-form.js";

export const Route = createFileRoute("/_authed/account/")({
  component: AccountPage,
});

function AccountPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-semibold text-lg">Account</h1>
        <p className="text-muted-foreground text-sm">
          Manage your profile and account settings.
        </p>
      </div>
      <AvatarUpload />
      <ProfileForm />
    </div>
  );
}

import { AvatarUpload } from "@/components/avatar-upload";
import { ProfileForm } from "@/components/profile-form";

export default function AccountPage() {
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

import { createFileRoute } from "@tanstack/react-router";
import { useSession } from "@workspace/auth/client";

export const Route = createFileRoute("/_authed/$orgSlug/dashboard/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  const { data: session } = useSession();

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-semibold text-lg">Settings</h1>
        <p className="text-muted-foreground text-sm">
          Manage your account settings.
        </p>
      </div>

      <div className="space-y-3 rounded-lg border p-4">
        <h2 className="font-medium text-sm">Account</h2>
        <div className="grid gap-1 text-sm">
          <p>
            <span className="text-muted-foreground">Name:</span>{" "}
            {session?.user?.name}
          </p>
          <p>
            <span className="text-muted-foreground">Email:</span>{" "}
            {session?.user?.email}
          </p>
        </div>
      </div>
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authed/dashboard/members")({
  component: MembersPage,
});

function MembersPage() {
  return (
    <div className="space-y-4">
      <h1 className="font-semibold text-lg">Members</h1>
      <p className="text-muted-foreground text-sm">
        Manage your team members and invitations.
      </p>
    </div>
  );
}

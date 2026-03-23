import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authed/$orgSlug/dashboard/")({
  component: DashboardOverview,
});

function DashboardOverview() {
  return (
    <div className="space-y-4">
      <h1 className="font-semibold text-lg">Dashboard</h1>
      <p className="text-muted-foreground text-sm">
        Welcome to your workspace.
      </p>
    </div>
  );
}

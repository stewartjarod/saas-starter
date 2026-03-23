import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/_authed/$orgSlug/settings")({
  component: SettingsLayout,
});

function SettingsLayout() {
  return <Outlet />;
}

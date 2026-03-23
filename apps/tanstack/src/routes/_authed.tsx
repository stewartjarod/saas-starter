import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { SidebarProvider } from "@workspace/ui/components/sidebar";
import { getSession, getSidebarState } from "../lib/auth.functions.js";

export const Route = createFileRoute("/_authed")({
  beforeLoad: async () => {
    const [session, sidebarOpen] = await Promise.all([
      getSession(),
      getSidebarState(),
    ]);

    if (!session) {
      throw redirect({ to: "/login" });
    }

    return { session, sidebarOpen };
  },
  component: AuthedLayout,
});

function AuthedLayout() {
  const { sidebarOpen } = Route.useRouteContext();

  return (
    <SidebarProvider defaultOpen={sidebarOpen}>
      <Outlet />
    </SidebarProvider>
  );
}

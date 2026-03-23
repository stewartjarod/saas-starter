import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import {
  organization,
  useActiveOrganization,
  useListOrganizations,
} from "@workspace/auth/client";
import {
  SidebarInset,
  SidebarProvider,
} from "@workspace/ui/components/sidebar";
import { useEffect } from "react";
import { AppSidebar } from "../../components/app-sidebar.js";
import { SiteHeader } from "../../components/site-header.js";

export const Route = createFileRoute("/_authed/$orgSlug")({
  component: OrgLayout,
});

function OrgLayout() {
  const { orgSlug } = Route.useParams();
  const { data: orgs } = useListOrganizations();
  const { data: activeOrg } = useActiveOrganization();
  const navigate = useNavigate();

  const targetOrg = orgs?.find((o) => o.slug === orgSlug);

  useEffect(() => {
    if (!orgs) {
      return;
    }

    if (!targetOrg) {
      if (orgs.length > 0) {
        navigate({
          to: "/$orgSlug",
          params: { orgSlug: orgs[0].slug },
          replace: true,
        });
      } else {
        navigate({ to: "/onboarding", replace: true });
      }
      return;
    }

    if (activeOrg?.id !== targetOrg.id) {
      organization.setActive({ organizationId: targetOrg.id });
    }
  }, [orgs, targetOrg, activeOrg, navigate]);

  if (!(orgs && targetOrg)) {
    return null;
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <SiteHeader />
        <main className="flex-1 p-4">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}

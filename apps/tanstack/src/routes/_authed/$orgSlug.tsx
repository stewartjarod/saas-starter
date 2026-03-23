import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import {
  organization,
  useActiveOrganization,
  useListOrganizations,
} from "@workspace/auth/client";
import { useEffect } from "react";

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
          to: "/$orgSlug/dashboard",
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

  return <Outlet />;
}

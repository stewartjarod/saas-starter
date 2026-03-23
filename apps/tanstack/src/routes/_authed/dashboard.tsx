import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  useActiveOrganization,
  useListOrganizations,
} from "@workspace/auth/client";
import { useEffect } from "react";

export const Route = createFileRoute("/_authed/dashboard")({
  component: DashboardRedirect,
});

function DashboardRedirect() {
  const { data: activeOrg } = useActiveOrganization();
  const { data: orgs } = useListOrganizations();
  const navigate = useNavigate();

  useEffect(() => {
    if (activeOrg?.slug) {
      navigate({
        to: "/$orgSlug/dashboard",
        params: { orgSlug: activeOrg.slug },
        replace: true,
      });
      return;
    }

    if (orgs) {
      if (orgs.length > 0) {
        navigate({
          to: "/$orgSlug/dashboard",
          params: { orgSlug: orgs[0].slug },
          replace: true,
        });
      } else {
        navigate({ to: "/onboarding", replace: true });
      }
    }
  }, [activeOrg, orgs, navigate]);

  return null;
}

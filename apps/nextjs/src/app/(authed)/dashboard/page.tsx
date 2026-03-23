"use client";

import {
  useActiveOrganization,
  useListOrganizations,
} from "@workspace/auth/client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function DashboardRedirect() {
  const { data: activeOrg } = useActiveOrganization();
  const { data: orgs } = useListOrganizations();
  const router = useRouter();

  useEffect(() => {
    if (activeOrg?.slug) {
      router.replace(`/${activeOrg.slug}/dashboard`);
      return;
    }

    if (orgs) {
      if (orgs.length > 0) {
        router.replace(`/${orgs[0].slug}/dashboard`);
      } else {
        router.replace("/onboarding");
      }
    }
  }, [activeOrg, orgs, router]);

  return null;
}

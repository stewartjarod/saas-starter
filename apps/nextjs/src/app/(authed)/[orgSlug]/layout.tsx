"use client";

import {
  organization,
  useActiveOrganization,
  useListOrganizations,
} from "@workspace/auth/client";
import {
  SidebarInset,
  SidebarProvider,
} from "@workspace/ui/components/sidebar";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { useSidebarDefaultOpen } from "@/lib/sidebar-cookie";

export default function OrgLayout({ children }: { children: React.ReactNode }) {
  const { orgSlug } = useParams<{ orgSlug: string }>();
  const { data: orgs } = useListOrganizations();
  const { data: activeOrg } = useActiveOrganization();
  const router = useRouter();
  const sidebarDefaultOpen = useSidebarDefaultOpen();

  const targetOrg = orgs?.find((o) => o.slug === orgSlug);

  useEffect(() => {
    if (!orgs) {
      return;
    }

    if (!targetOrg) {
      if (orgs.length > 0) {
        router.replace(`/${orgs[0].slug}`);
      } else {
        router.replace("/onboarding");
      }
      return;
    }

    if (activeOrg?.id !== targetOrg.id) {
      organization.setActive({ organizationId: targetOrg.id });
    }
  }, [orgs, targetOrg, activeOrg, router]);

  if (!(orgs && targetOrg)) {
    return null;
  }

  return (
    <SidebarProvider defaultOpen={sidebarDefaultOpen}>
      <AppSidebar />
      <SidebarInset>
        <SiteHeader />
        <main className="flex-1 p-4">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}

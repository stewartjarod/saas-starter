"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@workspace/ui/components/sidebar";
import { LayoutDashboard, Settings } from "lucide-react";
import { useParams } from "next/navigation";
import type { NavItem } from "./nav-main";
import { NavMain } from "./nav-main";
import { NavUser } from "./nav-user";
import { OrgSwitcher } from "./org-switcher";

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const { orgSlug } = useParams<{ orgSlug: string }>();

  const navItems: NavItem[] = [
    {
      title: "Dashboard",
      href: `/${orgSlug}`,
      icon: LayoutDashboard,
    },
    {
      title: "Settings",
      icon: Settings,
      items: [
        { title: "General", href: `/${orgSlug}/settings/general` },
        { title: "Members", href: `/${orgSlug}/settings/members` },
        { title: "Billing", href: `/${orgSlug}/settings/billing` },
      ],
    },
  ];

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <OrgSwitcher />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navItems} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@workspace/ui/components/sidebar";
import { CreditCard, LayoutDashboard, Settings, Users } from "lucide-react";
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
      href: `/${orgSlug}/dashboard`,
      icon: LayoutDashboard,
    },
    { title: "Members", href: `/${orgSlug}/dashboard/members`, icon: Users },
    {
      title: "Settings",
      href: `/${orgSlug}/dashboard/settings`,
      icon: Settings,
    },
    {
      title: "Billing",
      href: `/${orgSlug}/dashboard/billing`,
      icon: CreditCard,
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

import { useParams } from "@tanstack/react-router";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@workspace/ui/components/sidebar";
import { CreditCard, LayoutDashboard, Settings, Users } from "lucide-react";
import type { NavItem } from "./nav-main.js";
import { NavMain } from "./nav-main.js";
import { NavUser } from "./nav-user.js";
import { OrgSwitcher } from "./org-switcher.js";

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const { orgSlug } = useParams({ strict: false }) as { orgSlug?: string };

  const navItems: NavItem[] = [
    { title: "Dashboard", to: `/${orgSlug}`, icon: LayoutDashboard },
    { title: "Members", to: `/${orgSlug}/members`, icon: Users },
    { title: "Settings", to: `/${orgSlug}/settings`, icon: Settings },
    { title: "Billing", to: `/${orgSlug}/billing`, icon: CreditCard },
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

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

const navItems: NavItem[] = [
  { title: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
  { title: "Members", to: "/dashboard/members", icon: Users },
  { title: "Settings", to: "/dashboard/settings", icon: Settings },
  { title: "Billing", to: "/dashboard/billing", icon: CreditCard },
];

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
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

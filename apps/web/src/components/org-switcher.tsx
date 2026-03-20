import { useActiveOrganization } from "@workspace/auth/client";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@workspace/ui/components/sidebar";
import { ChevronsUpDown } from "lucide-react";

export function OrgSwitcher() {
  const { data: activeOrg } = useActiveOrganization();

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton className="h-auto py-1.5">
          <span className="flex size-6 shrink-0 items-center justify-center rounded bg-primary font-bold text-[10px] text-primary-foreground">
            {activeOrg?.name?.[0]?.toUpperCase() ?? "?"}
          </span>
          <span className="truncate font-medium">
            {activeOrg?.name ?? "Select workspace"}
          </span>
          <ChevronsUpDown className="ml-auto" />
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

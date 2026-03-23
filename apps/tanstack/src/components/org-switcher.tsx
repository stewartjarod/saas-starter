import { useNavigate } from "@tanstack/react-router";
import {
  organization,
  useActiveOrganization,
  useListOrganizations,
} from "@workspace/auth/client";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@workspace/ui/components/sidebar";
import { Check, ChevronsUpDown, Plus } from "lucide-react";

export function OrgSwitcher() {
  const { data: activeOrg } = useActiveOrganization();
  const { data: orgs } = useListOrganizations();
  const { isMobile } = useSidebar();
  const navigate = useNavigate();

  const handleSwitch = async (orgId: string) => {
    const target = orgs?.find((o) => o.id === orgId);
    await organization.setActive({ organizationId: orgId });
    navigate({
      to: "/$orgSlug",
      params: { orgSlug: target?.slug ?? orgId },
    });
  };

  const handleCreate = () => {
    navigate({ to: "/onboarding" });
  };

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                className="data-open:bg-sidebar-accent data-open:text-sidebar-accent-foreground"
                size="lg"
              />
            }
          >
            {activeOrg?.logo ? (
              <img
                alt={activeOrg.name}
                className="size-8 rounded-lg object-cover"
                src={activeOrg.logo}
              />
            ) : (
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <span className="font-bold text-sm">
                  {activeOrg?.name?.[0]?.toUpperCase() ?? "?"}
                </span>
              </div>
            )}
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-medium">
                {activeOrg?.name ?? "Select workspace"}
              </span>
            </div>
            <ChevronsUpDown className="ml-auto" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="w-56"
            side={isMobile ? "bottom" : "right"}
            sideOffset={4}
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            {orgs?.map((org) => (
              <DropdownMenuItem
                key={org.id}
                onClick={() => handleSwitch(org.id)}
              >
                {org.logo ? (
                  <img
                    alt={org.name}
                    className="size-6 rounded-md object-cover"
                    src={org.logo}
                  />
                ) : (
                  <div className="flex aspect-square size-6 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
                    <span className="font-bold text-xs">
                      {org.name[0]?.toUpperCase()}
                    </span>
                  </div>
                )}
                <span className="truncate">{org.name}</span>
                {activeOrg?.id === org.id && <Check className="ml-auto" />}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleCreate}>
              <Plus />
              Create workspace
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

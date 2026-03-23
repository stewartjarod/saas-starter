import { Link, useLocation } from "@tanstack/react-router";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@workspace/ui/components/collapsible";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@workspace/ui/components/hover-card";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@workspace/ui/components/sidebar";
import { ChevronRight, type LucideIcon } from "lucide-react";
import { useCallback, useEffect, useMemo } from "react";
import { useSidebarSections } from "../hooks/use-sidebar-sections.js";

export interface NavLinkItem {
  icon: LucideIcon;
  title: string;
  to: string;
}

export interface NavGroupItem {
  icon: LucideIcon;
  items: { title: string; to: string }[];
  title: string;
}

export type NavItem = NavLinkItem | NavGroupItem;

function isGroup(item: NavItem): item is NavGroupItem {
  return "items" in item;
}

export function NavMain({ items }: { items: NavItem[] }) {
  const { pathname } = useLocation();
  const { state, isMobile } = useSidebar();
  const isCollapsed = state === "collapsed" && !isMobile;

  const groupTitles = useMemo(
    () => items.filter(isGroup).map((item) => item.title),
    [items]
  );
  const { isSectionOpen, toggleSection, openSection, isHydrated } =
    useSidebarSections(groupTitles);

  const isGroupActive = useCallback(
    (group: NavGroupItem) =>
      group.items.some(
        (sub) => pathname === sub.to || pathname.startsWith(`${sub.to}/`)
      ),
    [pathname]
  );

  useEffect(() => {
    if (!isHydrated) {
      return;
    }
    for (const item of items) {
      if (isGroup(item) && isGroupActive(item)) {
        openSection(item.title);
      }
    }
  }, [isHydrated, items, openSection, isGroupActive]);

  const isSubItemActive = (to: string, siblings: { to: string }[]) => {
    if (pathname === to) {
      return true;
    }
    if (!pathname.startsWith(`${to}/`)) {
      return false;
    }
    const hasMoreSpecificMatch = siblings.some(
      (sibling) =>
        sibling.to !== to &&
        sibling.to.length > to.length &&
        (pathname === sibling.to || pathname.startsWith(`${sibling.to}/`))
    );
    return !hasMoreSpecificMatch;
  };

  return (
    <SidebarGroup>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) =>
            isGroup(item) ? (
              isCollapsed ? (
                <HoverCard key={item.title}>
                  <HoverCardTrigger
                    render={
                      <SidebarMenuItem>
                        <SidebarMenuButton isActive={isGroupActive(item)}>
                          <item.icon />
                          <span>{item.title}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    }
                  />
                  <HoverCardContent>
                    <div className="flex flex-col gap-1">
                      <div className="px-2 py-1.5 font-medium text-sm">
                        {item.title}
                      </div>
                      {item.items.map((sub) => (
                        <Link
                          className={`rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-accent hover:text-accent-foreground ${
                            isSubItemActive(sub.to, item.items)
                              ? "bg-accent font-medium text-accent-foreground"
                              : "text-muted-foreground"
                          }`}
                          key={sub.title}
                          to={sub.to}
                        >
                          {sub.title}
                        </Link>
                      ))}
                    </div>
                  </HoverCardContent>
                </HoverCard>
              ) : (
                <Collapsible
                  className="group/collapsible"
                  key={item.title}
                  onOpenChange={() => toggleSection(item.title)}
                  open={isSectionOpen(item.title)}
                >
                  <SidebarMenuItem>
                    <CollapsibleTrigger
                      render={<SidebarMenuButton tooltip={item.title} />}
                    >
                      <item.icon />
                      <span>{item.title}</span>
                      <ChevronRight className="ml-auto transition-transform duration-200 group-data-[open]/collapsible:rotate-90" />
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        {item.items.map((sub) => (
                          <SidebarMenuSubItem key={sub.title}>
                            <SidebarMenuSubButton
                              isActive={isSubItemActive(sub.to, item.items)}
                              render={<Link to={sub.to} />}
                            >
                              <span>{sub.title}</span>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        ))}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </SidebarMenuItem>
                </Collapsible>
              )
            ) : (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  isActive={pathname === item.to}
                  render={<Link to={item.to} />}
                  tooltip={item.title}
                >
                  <item.icon />
                  <span>{item.title}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          )}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

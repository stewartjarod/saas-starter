"use client";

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
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo } from "react";
import { useSidebarSections } from "@/hooks/use-sidebar-sections";

export interface NavLinkItem {
  href: string;
  icon: LucideIcon;
  title: string;
}

export interface NavGroupItem {
  icon: LucideIcon;
  items: { title: string; href: string }[];
  title: string;
}

export type NavItem = NavLinkItem | NavGroupItem;

function isGroup(item: NavItem): item is NavGroupItem {
  return "items" in item;
}

export function NavMain({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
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
        (sub) => pathname === sub.href || pathname.startsWith(`${sub.href}/`)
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

  const isSubItemActive = (href: string, siblings: { href: string }[]) => {
    if (pathname === href) {
      return true;
    }
    if (!pathname.startsWith(`${href}/`)) {
      return false;
    }
    const hasMoreSpecificMatch = siblings.some(
      (sibling) =>
        sibling.href !== href &&
        sibling.href.length > href.length &&
        (pathname === sibling.href || pathname.startsWith(`${sibling.href}/`))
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
                    nativeButton={false}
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
                            isSubItemActive(sub.href, item.items)
                              ? "bg-accent font-medium text-accent-foreground"
                              : "text-muted-foreground"
                          }`}
                          href={sub.href}
                          key={sub.title}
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
                              isActive={isSubItemActive(sub.href, item.items)}
                              render={<Link href={sub.href} />}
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
                  isActive={pathname === item.href}
                  render={<Link href={item.href} />}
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

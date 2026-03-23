"use client";

import { Separator } from "@workspace/ui/components/separator";
import { SidebarTrigger } from "@workspace/ui/components/sidebar";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { Fragment, useMemo } from "react";

const LEADING_SLASH = /^\//;

const ROUTE_LABELS: Record<string, string> = {
  settings: "Settings",
  general: "General",
  members: "Members",
  billing: "Billing",
};

function useBreadcrumbs() {
  const pathname = usePathname();
  const { orgSlug } = useParams<{ orgSlug: string }>();

  return useMemo(() => {
    if (!orgSlug) {
      return [];
    }

    const prefix = `/${orgSlug}`;
    if (!pathname.startsWith(prefix)) {
      return [];
    }

    const rest = pathname.slice(prefix.length).replace(LEADING_SLASH, "");
    if (!rest) {
      return [{ label: "Dashboard", href: prefix }];
    }

    const segments = rest.split("/");
    const crumbs: { label: string; href: string }[] = [];
    let path = prefix;

    for (const segment of segments) {
      path = `${path}/${segment}`;
      const label = ROUTE_LABELS[segment] ?? segment;
      crumbs.push({ label, href: path });
    }

    return crumbs;
  }, [pathname, orgSlug]);
}

export function SiteHeader() {
  const crumbs = useBreadcrumbs();

  return (
    <header className="flex h-10 shrink-0 items-center gap-2 border-b px-4">
      <SidebarTrigger className="-ml-1" />
      <Separator className="mr-2" orientation="vertical" />
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 text-sm"
      >
        {crumbs.map((crumb, i) => (
          <Fragment key={crumb.href}>
            {i > 0 && (
              <ChevronRight className="size-3.5 text-muted-foreground" />
            )}
            {i === crumbs.length - 1 ? (
              <span className="font-medium text-foreground">{crumb.label}</span>
            ) : (
              <Link
                className="text-muted-foreground transition-colors hover:text-foreground"
                href={crumb.href}
              >
                {crumb.label}
              </Link>
            )}
          </Fragment>
        ))}
      </nav>
    </header>
  );
}

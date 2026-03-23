"use client";

import { createContext, useContext } from "react";

const SidebarCookieContext = createContext(true);

export function SidebarCookieProvider({
  defaultOpen,
  children,
}: {
  defaultOpen: boolean;
  children: React.ReactNode;
}) {
  return (
    <SidebarCookieContext value={defaultOpen}>{children}</SidebarCookieContext>
  );
}

export function useSidebarDefaultOpen() {
  return useContext(SidebarCookieContext);
}

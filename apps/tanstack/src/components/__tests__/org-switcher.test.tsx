import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const mockSetActive = vi.fn();

vi.mock("@workspace/auth/client", () => ({
  useListOrganizations: vi.fn(() => ({
    data: [
      { id: "org-1", name: "Acme Inc", slug: "acme" },
      { id: "org-2", name: "Beta Corp", slug: "beta" },
    ],
  })),
  useActiveOrganization: vi.fn(() => ({
    data: { id: "org-1", name: "Acme Inc", slug: "acme" },
  })),
  organization: { setActive: mockSetActive, create: vi.fn() },
}));

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => vi.fn(),
}));

vi.mock("@workspace/ui/components/sidebar", () => ({
  SidebarMenu: ({ children }: { children: React.ReactNode }) => (
    <ul>{children}</ul>
  ),
  SidebarMenuItem: ({ children }: { children: React.ReactNode }) => (
    <li>{children}</li>
  ),
  SidebarMenuButton: ({
    children,
    ...props
  }: { children: React.ReactNode } & Record<string, unknown>) => (
    <button type="button" {...props}>
      {children}
    </button>
  ),
  useSidebar: () => ({ isMobile: false }),
}));

vi.mock("@workspace/ui/components/dropdown-menu", () => ({
  DropdownMenu: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  DropdownMenuGroup: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  DropdownMenuTrigger: ({
    children,
  }: { children: React.ReactNode } & Record<string, unknown>) => (
    <div>{children}</div>
  ),
  DropdownMenuContent: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  DropdownMenuItem: ({
    children,
    onClick,
  }: {
    children: React.ReactNode;
    onClick?: () => void;
  }) => (
    <button onClick={onClick} type="button">
      {children}
    </button>
  ),
  DropdownMenuLabel: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  DropdownMenuSeparator: () => <hr />,
}));

afterEach(cleanup);

describe("OrgSwitcher", () => {
  it("renders active organization name", async () => {
    const { OrgSwitcher } = await import("../../components/org-switcher.js");
    render(<OrgSwitcher />);

    expect(screen.getAllByText("Acme Inc").length).toBeGreaterThanOrEqual(1);
  });

  it("renders all organizations in dropdown", async () => {
    const { OrgSwitcher } = await import("../../components/org-switcher.js");
    render(<OrgSwitcher />);

    expect(screen.getAllByText("Acme Inc").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Beta Corp")).toBeDefined();
  });

  it("renders create workspace option", async () => {
    const { OrgSwitcher } = await import("../../components/org-switcher.js");
    render(<OrgSwitcher />);

    expect(screen.getByText("Create workspace")).toBeDefined();
  });
});

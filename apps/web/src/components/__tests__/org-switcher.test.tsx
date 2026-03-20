import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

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
  organization: { setActive: vi.fn(), create: vi.fn() },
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
  SidebarMenuButton: ({ children }: { children: React.ReactNode }) => (
    <button type="button">{children}</button>
  ),
}));

afterEach(cleanup);

describe("OrgSwitcher", () => {
  it("renders active organization name", async () => {
    const { OrgSwitcher } = await import("../../components/org-switcher.js");
    render(<OrgSwitcher />);

    expect(screen.getByText("Acme Inc")).toBeDefined();
  });
});

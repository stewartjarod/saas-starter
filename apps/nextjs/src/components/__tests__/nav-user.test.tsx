import { cleanup, render, screen } from "@testing-library/react";
import { cloneElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@workspace/auth/client", () => ({
  useSession: vi.fn(() => ({
    data: {
      user: {
        id: "u1",
        name: "Jane Doe",
        email: "jane@example.com",
        image: null,
      },
    },
  })),
  signOut: vi.fn(),
}));

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
    ...props
  }: {
    children: React.ReactNode;
    href: string;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("next-themes", () => ({
  useTheme: () => ({ theme: "system", setTheme: vi.fn() }),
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
  }: {
    children: React.ReactNode;
  }) => (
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
  DropdownMenuTrigger: ({
    children,
    render: renderProp,
  }: {
    children: React.ReactNode;
    render?: React.ReactElement;
  }) =>
    renderProp ? cloneElement(renderProp, {}, children) : <div>{children}</div>,
  DropdownMenuContent: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  DropdownMenuGroup: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  DropdownMenuItem: ({
    children,
    onClick,
    render: renderProp,
  }: {
    children: React.ReactNode;
    onClick?: () => void;
    render?: React.ReactElement;
  }) =>
    renderProp ? (
      cloneElement(renderProp, {}, children)
    ) : (
      <button onClick={onClick} type="button">
        {children}
      </button>
    ),
  DropdownMenuLabel: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  DropdownMenuSeparator: () => <hr />,
  DropdownMenuSub: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  DropdownMenuSubTrigger: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  DropdownMenuSubContent: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  DropdownMenuRadioGroup: ({
    children,
  }: {
    children: React.ReactNode;
    value?: string;
    onValueChange?: (v: string) => void;
  }) => <div>{children}</div>,
  DropdownMenuRadioItem: ({
    children,
  }: {
    children: React.ReactNode;
    value?: string;
  }) => <div>{children}</div>,
}));

vi.mock("@workspace/ui/components/avatar", () => ({
  Avatar: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  AvatarFallback: ({ children }: { children: React.ReactNode }) => (
    <span>{children}</span>
  ),
}));

afterEach(cleanup);

describe("NavUser", () => {
  it("renders dropdown trigger with user name, email, and avatar initials", async () => {
    const { NavUser } = await import("../../components/nav-user");
    render(<NavUser />);

    expect(screen.getAllByText("Jane Doe").length).toBeGreaterThan(0);
    expect(screen.getAllByText("jane@example.com").length).toBeGreaterThan(0);
    expect(screen.getAllByText("JD").length).toBeGreaterThan(0);
  });

  it("contains Account and Security links", async () => {
    const { NavUser } = await import("../../components/nav-user");
    render(<NavUser />);

    const accountLink = screen.getByText("Account");
    expect(accountLink).toBeDefined();
    expect(accountLink.closest("a")?.getAttribute("href")).toBe("/account");

    const securityLink = screen.getByText("Security");
    expect(securityLink).toBeDefined();
    expect(securityLink.closest("a")?.getAttribute("href")).toBe(
      "/account/security"
    );
  });

  it("sign out item calls signOut function", async () => {
    const { signOut } = await import("@workspace/auth/client");
    const { NavUser } = await import("../../components/nav-user");
    render(<NavUser />);

    const signOutItem = screen.getByText("Sign out");
    signOutItem.click();

    expect(signOut).toHaveBeenCalled();
  });
});

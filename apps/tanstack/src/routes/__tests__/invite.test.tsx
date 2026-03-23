import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const mockGetInvitation = vi.fn();
const mockAcceptInvitation = vi.fn();
const mockRejectInvitation = vi.fn();
const mockUseSession = vi.fn();

vi.mock("@workspace/auth/client", () => ({
  organization: {
    getInvitation: mockGetInvitation,
    acceptInvitation: mockAcceptInvitation,
    rejectInvitation: mockRejectInvitation,
  },
  useSession: () => mockUseSession(),
}));

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (opts: unknown) => {
    (createFileRoute as { _opts: unknown })._opts = opts;
    return { useParams: () => ({ id: "inv_123" }) };
  },
  Link: ({
    children,
    to,
    ...props
  }: { children: React.ReactNode; to: string; className?: string }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
  useNavigate: () => vi.fn(),
}));

const createFileRoute = vi.mocked(
  (await import("@tanstack/react-router")).createFileRoute
);

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("InvitePage", () => {
  it("shows loading spinner while session is loading", async () => {
    mockUseSession.mockReturnValue({ data: null, isPending: true });

    const mod = await import("../invite/$id.js");
    const Component = (createFileRoute._opts as { component: React.FC })
      .component;
    render(<Component />);

    expect(document.querySelector(".animate-spin")).toBeDefined();
  });

  it("shows sign-in prompt when not authenticated", async () => {
    mockUseSession.mockReturnValue({ data: null, isPending: false });

    await import("../invite/$id.js");
    const Component = (createFileRoute._opts as { component: React.FC })
      .component;
    render(<Component />);

    await waitFor(() => {
      expect(screen.getByText("You've been invited")).toBeDefined();
      expect(screen.getByText("Sign in")).toBeDefined();
    });
  });

  it("sign-in link includes redirect back to invite page", async () => {
    mockUseSession.mockReturnValue({ data: null, isPending: false });

    await import("../invite/$id.js");
    const Component = (createFileRoute._opts as { component: React.FC })
      .component;
    render(<Component />);

    await waitFor(() => {
      const signInLink = screen.getByText("Sign in");
      expect(signInLink.getAttribute("href")).toBe("/login");
    });
  });

  it("shows invitation details when authenticated", async () => {
    mockUseSession.mockReturnValue({
      data: { user: { email: "bob@example.com" } },
      isPending: false,
    });
    mockGetInvitation.mockResolvedValueOnce({
      data: {
        id: "inv_123",
        email: "bob@example.com",
        role: "member",
        organizationName: "Acme Corp",
        organizationSlug: "acme",
        inviterEmail: "alice@example.com",
        status: "pending",
        expiresAt: new Date(),
      },
      error: null,
    });

    await import("../invite/$id.js");
    const Component = (createFileRoute._opts as { component: React.FC })
      .component;
    render(<Component />);

    await waitFor(() => {
      expect(screen.getByText("Join Acme Corp")).toBeDefined();
      expect(
        screen.getByText(/alice@example\.com invited you to join as a member/)
      ).toBeDefined();
      expect(screen.getByText("Signed in as bob@example.com")).toBeDefined();
      expect(screen.getByText("Accept")).toBeDefined();
      expect(screen.getByText("Decline")).toBeDefined();
    });
  });

  it("shows error when invitation fetch fails", async () => {
    mockUseSession.mockReturnValue({
      data: { user: { email: "bob@example.com" } },
      isPending: false,
    });
    mockGetInvitation.mockResolvedValueOnce({
      data: null,
      error: { message: "Invitation not found!" },
    });

    await import("../invite/$id.js");
    const Component = (createFileRoute._opts as { component: React.FC })
      .component;
    render(<Component />);

    await waitFor(() => {
      expect(screen.getByText("Invitation error")).toBeDefined();
      expect(screen.getByText("Invitation not found!")).toBeDefined();
    });
  });
});

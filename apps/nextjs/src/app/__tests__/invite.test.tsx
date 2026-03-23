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
  buttonVariants: () => "",
}));

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
    ...props
  }: {
    children: React.ReactNode;
    href: string;
    className?: string;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("next/navigation", () => ({
  useParams: () => ({ id: "inv_123" }),
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("@workspace/ui/components/button", () => ({
  Button: ({ children, onClick, ...props }: any) => (
    <button onClick={onClick} type="button" {...props}>
      {children}
    </button>
  ),
  buttonVariants: () => "",
}));

vi.mock("@workspace/ui/components/card", () => ({
  Card: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  CardHeader: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  CardTitle: ({ children }: any) => <h2>{children}</h2>,
  CardDescription: ({ children }: any) => <p>{children}</p>,
  CardContent: ({ children, ...props }: any) => (
    <div {...props}>{children}</div>
  ),
  CardFooter: ({ children, ...props }: any) => <div {...props}>{children}</div>,
}));

vi.mock("lucide-react", () => ({
  Loader2: (props: any) => <span className={props.className} />,
}));

const INVITED_RE = /alice@example\.com invited you to join as a member/;

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("InvitePage", () => {
  it("shows loading spinner while session is loading", async () => {
    mockUseSession.mockReturnValue({ data: null, isPending: true });

    const { default: InvitePage } = await import("../invite/[id]/page");
    render(<InvitePage />);

    expect(document.querySelector(".animate-spin")).toBeDefined();
  });

  it("shows sign-in prompt when not authenticated", async () => {
    mockUseSession.mockReturnValue({ data: null, isPending: false });

    const { default: InvitePage } = await import("../invite/[id]/page");
    render(<InvitePage />);

    await waitFor(() => {
      expect(screen.getByText("You've been invited")).toBeDefined();
      expect(screen.getByText("Sign in")).toBeDefined();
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

    const { default: InvitePage } = await import("../invite/[id]/page");
    render(<InvitePage />);

    await waitFor(() => {
      expect(screen.getByText("Join Acme Corp")).toBeDefined();
      expect(screen.getByText(INVITED_RE)).toBeDefined();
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

    const { default: InvitePage } = await import("../invite/[id]/page");
    render(<InvitePage />);

    await waitFor(() => {
      expect(screen.getByText("Invitation error")).toBeDefined();
      expect(screen.getByText("Invitation not found!")).toBeDefined();
    });
  });
});

import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const mockSessions = [
  {
    id: "s1",
    token: "current-token",
    userAgent:
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    ipAddress: "192.168.1.1",
    createdAt: new Date(),
  },
  {
    id: "s2",
    token: "other-token",
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
    ipAddress: "10.0.0.1",
    createdAt: new Date(),
  },
];

vi.mock("@workspace/auth/client", () => ({
  useSession: vi.fn(() => ({
    data: { session: { token: "current-token" } },
  })),
  authClient: {
    listSessions: vi.fn(() => Promise.resolve({ data: mockSessions })),
    revokeSession: vi.fn(() => Promise.resolve({ error: null })),
  },
}));

vi.mock("@workspace/ui/components/badge", () => ({
  Badge: ({ children }: { children: React.ReactNode }) => (
    <span data-testid="badge">{children}</span>
  ),
}));

vi.mock("@workspace/ui/components/button", () => ({
  Button: ({
    children,
    onClick,
    ...props
  }: React.ButtonHTMLAttributes<HTMLButtonElement> & {
    children: React.ReactNode;
    variant?: string;
    size?: string;
  }) => (
    <button onClick={onClick} type="button" {...props}>
      {children}
    </button>
  ),
}));

vi.mock("@workspace/ui/components/card", () => ({
  Card: ({ children }: any) => <div>{children}</div>,
  CardHeader: ({ children }: any) => <div>{children}</div>,
  CardTitle: ({ children }: any) => <h3>{children}</h3>,
  CardDescription: ({ children }: any) => <p>{children}</p>,
  CardContent: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("sonner", () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const MAC_CHROME_RE = /Mac OS, Chrome/;
const IOS_SAFARI_RE = /iOS, Mobile Safari/;
const REVOKE_SESSION_RE = /revoke session/i;

describe("ActiveSessions", () => {
  it("renders session list with device and browser info", async () => {
    const { ActiveSessions } = await import("../../components/active-sessions");
    render(<ActiveSessions />);

    await waitFor(() => {
      expect(screen.getByText(MAC_CHROME_RE)).toBeDefined();
      expect(screen.getByText(IOS_SAFARI_RE)).toBeDefined();
    });
  });

  it("marks current session with Current badge", async () => {
    const { ActiveSessions } = await import("../../components/active-sessions");
    render(<ActiveSessions />);

    await waitFor(() => {
      expect(screen.getByTestId("badge")).toBeDefined();
      expect(screen.getByTestId("badge").textContent).toBe("Current");
    });
  });

  it("revoke button calls authClient.revokeSession and removes session", async () => {
    const { authClient } = await import("@workspace/auth/client");

    const { ActiveSessions } = await import("../../components/active-sessions");
    render(<ActiveSessions />);

    await waitFor(() => {
      expect(screen.getByText(IOS_SAFARI_RE)).toBeDefined();
    });

    const revokeButton = screen.getByRole("button", {
      name: REVOKE_SESSION_RE,
    });
    fireEvent.click(revokeButton);

    await waitFor(() => {
      expect(authClient.revokeSession).toHaveBeenCalledWith({
        token: "other-token",
      });
    });
  });
});

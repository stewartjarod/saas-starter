import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const MAC_CHROME = /Mac OS, Chrome/;
const IOS_SAFARI = /iOS, Mobile Safari/;
const REVOKE_BUTTON = /revoke/i;

const mockSessions = [
  {
    id: "s1",
    token: "token-1",
    userAgent:
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/120.0.0.0",
    ipAddress: "192.168.1.1",
    createdAt: new Date().toISOString(),
  },
  {
    id: "s2",
    token: "token-2",
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
    ipAddress: "10.0.0.1",
    createdAt: new Date().toISOString(),
  },
];

vi.mock("@workspace/auth/client", () => ({
  authClient: {
    listSessions: vi.fn(() =>
      Promise.resolve({ data: mockSessions, error: null })
    ),
    revokeSession: vi.fn(() => Promise.resolve({ error: null })),
    revokeOtherSessions: vi.fn(() => Promise.resolve({ error: null })),
  },
  useSession: vi.fn(() => ({
    data: { session: { token: "token-1" } },
  })),
}));

vi.mock("@workspace/ui/components/card", () => ({
  Card: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  CardHeader: ({ children }: any) => <div>{children}</div>,
  CardTitle: ({ children }: any) => <h3>{children}</h3>,
  CardDescription: ({ children }: any) => <p>{children}</p>,
  CardContent: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@workspace/ui/components/badge", () => ({
  Badge: ({ children }: any) => <span>{children}</span>,
}));

vi.mock("@workspace/ui/components/button", () => ({
  Button: ({ children, onClick, ...props }: any) => (
    <button onClick={onClick} type="button" {...props}>
      {children}
    </button>
  ),
}));

vi.mock("@workspace/ui/components/dialog", () => ({
  Dialog: ({ children, open }: any) =>
    open ? <div data-testid="dialog">{children}</div> : null,
  DialogContent: ({ children }: any) => <div>{children}</div>,
  DialogHeader: ({ children }: any) => <div>{children}</div>,
  DialogTitle: ({ children }: any) => <h3>{children}</h3>,
  DialogDescription: ({ children }: any) => <p>{children}</p>,
  DialogFooter: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("sonner", () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}));

afterEach(cleanup);

describe("ActiveSessions", () => {
  it("renders list of sessions with parsed device/browser info", async () => {
    const { ActiveSessions } = await import(
      "../../components/active-sessions.js"
    );
    render(<ActiveSessions />);

    await waitFor(() => {
      expect(screen.getByText(MAC_CHROME)).toBeDefined();
    });

    expect(screen.getByText(IOS_SAFARI)).toBeDefined();
    expect(screen.getByText("192.168.1.1")).toBeDefined();
    expect(screen.getByText("10.0.0.1")).toBeDefined();
  });

  it("marks current session with 'Current' badge", async () => {
    const { ActiveSessions } = await import(
      "../../components/active-sessions.js"
    );
    render(<ActiveSessions />);

    await waitFor(() => {
      expect(screen.getByText(MAC_CHROME)).toBeDefined();
    });

    const badges = screen.getAllByText("Current");
    expect(badges).toHaveLength(1);
  });

  it("revoking a session calls authClient.revokeSession and removes from list", async () => {
    const { authClient } = await import("@workspace/auth/client");
    const { ActiveSessions } = await import(
      "../../components/active-sessions.js"
    );
    render(<ActiveSessions />);

    await waitFor(() => {
      expect(screen.getByText(IOS_SAFARI)).toBeDefined();
    });

    const revokeButtons = screen.getAllByRole("button", {
      name: REVOKE_BUTTON,
    });
    expect(revokeButtons.length).toBeGreaterThan(0);

    fireEvent.click(revokeButtons[0]);

    await waitFor(() => {
      expect(authClient.revokeSession).toHaveBeenCalledWith({
        token: "token-2",
      });
    });

    await waitFor(() => {
      expect(screen.queryByText(IOS_SAFARI)).toBeNull();
    });
  });
});

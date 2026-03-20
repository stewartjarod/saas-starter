import { describe, expect, it, vi } from "vitest";

const mockGetSession = vi.fn();

vi.mock("@workspace/auth/server", () => ({
  auth: {
    api: {
      getSession: mockGetSession,
    },
  },
}));

vi.mock("@tanstack/react-start/server", () => ({
  getRequestHeaders: vi.fn(() => new Headers()),
}));

// TanStack Start server functions involve three packages in the call chain:
// @tanstack/react-start -> @tanstack/start-client-core -> @tanstack/start-server-core
// The server-core module wraps functions with SSR RPC that expects __executeServer.
// Mock all three to bypass the runtime entirely.
const mockCreateServerFn = (_opts: { method: string }) => ({
  handler: (fn: (...args: unknown[]) => unknown) => fn,
});

vi.mock("@tanstack/start-server-core", () => ({
  createSsrRpc: vi.fn((fn: (...args: unknown[]) => unknown) => fn),
}));

vi.mock("@tanstack/start-client-core", () => ({
  createServerFn: mockCreateServerFn,
}));

vi.mock("@tanstack/react-start", () => ({
  createServerFn: mockCreateServerFn,
}));

describe("auth server functions", () => {
  it("getSession returns null when no valid session", async () => {
    mockGetSession.mockResolvedValueOnce(null);

    const { getSession } = await import("../auth.functions.js");
    const session = await getSession();

    expect(session).toBeNull();
    expect(mockGetSession).toHaveBeenCalled();
  });

  it("getSession returns session object when valid session exists", async () => {
    const mockSession = {
      user: { id: "user-1", name: "Test User", email: "test@test.com" },
      session: { id: "session-1", userId: "user-1" },
    };
    mockGetSession.mockResolvedValueOnce(mockSession);

    const { getSession } = await import("../auth.functions.js");
    const session = await getSession();

    expect(session).toEqual(mockSession);
  });
});

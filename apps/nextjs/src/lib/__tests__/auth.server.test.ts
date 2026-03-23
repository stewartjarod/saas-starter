import { describe, expect, it, vi } from "vitest";

const mockGetSession = vi.fn();

vi.mock("@workspace/auth/server-next", () => ({
  auth: {
    api: {
      getSession: mockGetSession,
    },
  },
}));

vi.mock("next/headers", () => ({
  headers: vi.fn(() => Promise.resolve(new Headers())),
}));

describe("auth server functions", () => {
  it("getSession returns null when no valid session", async () => {
    mockGetSession.mockResolvedValueOnce(null);

    const { getSession } = await import("../auth");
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

    const { getSession } = await import("../auth");
    const session = await getSession();

    expect(session).toEqual(mockSession);
  });
});

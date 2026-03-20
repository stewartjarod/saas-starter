import { describe, expect, it, vi } from "vitest";

vi.mock("@workspace/db/client", () => ({
  db: {},
}));

vi.mock("stripe", () => ({
  default: vi.fn(() => ({
    customers: {},
    subscriptions: {},
    checkout: { sessions: {} },
    webhooks: { constructEvent: vi.fn() },
  })),
}));

describe("auth server", () => {
  it("initializes and exposes expected API methods", async () => {
    const { auth } = await import("../server.js");

    expect(auth).toBeDefined();
    expect(auth.api).toBeDefined();
    expect(typeof auth.api.getSession).toBe("function");
    expect(typeof auth.api.signInEmail).toBe("function");
    expect(typeof auth.handler).toBe("function");
  });
});

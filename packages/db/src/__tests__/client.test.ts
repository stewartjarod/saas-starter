import { describe, expect, it, vi } from "vitest";

vi.mock("@neondatabase/serverless", () => ({
  neon: vi.fn(() => vi.fn()),
  Pool: vi.fn(),
}));

describe("db client", () => {
  it("exports a drizzle instance without error", async () => {
    const { db } = await import("../client.js");

    expect(db).toBeDefined();
    expect(typeof db.select).toBe("function");
    expect(typeof db.insert).toBe("function");
    expect(typeof db.update).toBe("function");
    expect(typeof db.delete).toBe("function");
  });
});

import { describe, expect, it } from "vitest";

describe("auth client", () => {
  it("exports expected hooks and methods", async () => {
    const mod = await import("../client.js");

    expect(mod.authClient).toBeDefined();
    expect(mod.signIn).toBeDefined();
    expect(mod.signUp).toBeDefined();
    expect(mod.signOut).toBeDefined();
    expect(mod.useSession).toBeDefined();
    expect(mod.organization).toBeDefined();
    expect(mod.useListOrganizations).toBeDefined();
    expect(mod.useActiveOrganization).toBeDefined();
  });
});

import { describe, expect, it } from "vitest";
import { ac, roles } from "../permissions";

describe("permissions", () => {
  it("owner can authorize organization delete", () => {
    expect(roles.owner.authorize({ organization: ["delete"] }).success).toBe(
      true
    );
  });

  it("admin cannot authorize organization delete", () => {
    expect(roles.admin.authorize({ organization: ["delete"] }).success).toBe(
      false
    );
  });

  it("member cannot authorize invitation create", () => {
    expect(roles.member.authorize({ invitation: ["create"] }).success).toBe(
      false
    );
  });

  it("admin can authorize billing manage", () => {
    expect(roles.admin.authorize({ billing: ["manage"] }).success).toBe(true);
  });

  it("member cannot authorize billing manage", () => {
    expect(roles.member.authorize({ billing: ["manage"] }).success).toBe(false);
  });

  it("custom statements include all default statements", () => {
    expect(ac.statements).toHaveProperty("organization");
    expect(ac.statements).toHaveProperty("member");
    expect(ac.statements).toHaveProperty("invitation");
    expect(ac.statements).toHaveProperty("billing");
  });
});

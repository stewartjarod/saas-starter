import { createAccessControl } from "better-auth/plugins/access";
import {
  adminAc,
  defaultStatements,
  memberAc,
  ownerAc,
} from "better-auth/plugins/organization/access";

/**
 * Add custom resource permissions here. Extend defaultStatements with
 * your own resources and actions, then grant them to roles below.
 */
const statements = {
  ...defaultStatements,
  billing: ["manage"],
} as const;

export const ac = createAccessControl(statements);

export const roles = {
  owner: ac.newRole({
    ...ownerAc.statements,
    billing: ["manage"],
  }),
  admin: ac.newRole({
    ...adminAc.statements,
    billing: ["manage"],
  }),
  member: ac.newRole({
    ...memberAc.statements,
    billing: [],
  }),
};

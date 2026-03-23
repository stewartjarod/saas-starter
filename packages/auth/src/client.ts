import { passkeyClient } from "@better-auth/passkey/client";
import { stripeClient } from "@better-auth/stripe/client";
import {
  organizationClient,
  twoFactorClient,
} from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import { ac, roles } from "./permissions";

export const authClient = createAuthClient({
  plugins: [
    organizationClient({ ac, roles }),
    stripeClient({ subscription: true }),
    passkeyClient(),
    twoFactorClient(),
  ],
});

export const {
  signIn,
  signUp,
  signOut,
  sendVerificationEmail,
  useSession,
  organization,
  useListOrganizations,
  useActiveOrganization,
} = authClient;

export function usePermission(
  permissions: Parameters<
    typeof authClient.organization.checkRolePermission
  >[0]["permissions"]
) {
  const { data: activeOrg } = useActiveOrganization();
  const { data: session } = useSession();
  const role = activeOrg?.members?.find(
    (m) => m.userId === session?.user?.id
  )?.role;
  if (!role) {
    return false;
  }
  return authClient.organization.checkRolePermission({ role, permissions });
}

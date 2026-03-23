import { createFileRoute } from "@tanstack/react-router";
import { authClient, useActiveOrganization } from "@workspace/auth/client";
import { Button } from "@workspace/ui/components/button";
import { toast } from "sonner";

export const Route = createFileRoute("/_authed/$orgSlug/dashboard/billing")({
  component: BillingPage,
});

function BillingPage() {
  const { data: activeOrg } = useActiveOrganization();
  const { orgSlug } = Route.useParams();

  const handleUpgrade = async () => {
    const { error } = await authClient.subscription.upgrade({
      plan: "pro",
      referenceId: activeOrg?.id ?? "",
      successUrl: `${window.location.origin}/${orgSlug}/dashboard/billing`,
      cancelUrl: `${window.location.origin}/${orgSlug}/dashboard/billing`,
    });

    if (error) {
      toast.error(error.message ?? "Failed to start checkout");
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="font-semibold text-lg">Billing</h1>
      <p className="text-muted-foreground text-sm">
        Manage your subscription and billing details.
      </p>
      <div className="space-y-3 rounded-lg border p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-sm">Current plan</p>
            <p className="text-muted-foreground text-xs">Free</p>
          </div>
          <Button disabled={!activeOrg?.id} onClick={handleUpgrade}>
            Upgrade to Pro
          </Button>
        </div>
      </div>
    </div>
  );
}

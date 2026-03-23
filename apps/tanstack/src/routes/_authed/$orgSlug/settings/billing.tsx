import { createFileRoute } from "@tanstack/react-router";
import { authClient, useActiveOrganization } from "@workspace/auth/client";
import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authed/$orgSlug/settings/billing")({
  component: BillingPage,
});

function BillingPage() {
  const { data: activeOrg } = useActiveOrganization();
  const { orgSlug } = Route.useParams();
  const [subscription, setSubscription] = useState<{
    plan: string;
    status: string;
    periodEnd?: string | null;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!activeOrg?.id) {
      return;
    }
    authClient.subscription
      .list({
        query: { referenceId: activeOrg.id, customerType: "organization" },
      })
      .then(({ data }) => {
        if (data && data.length > 0) {
          setSubscription(data[0]);
        }
      })
      .finally(() => setLoading(false));
  }, [activeOrg?.id]);

  const isProActive =
    subscription?.plan === "pro" &&
    (subscription.status === "active" || subscription.status === "trialing");

  const handleUpgrade = async () => {
    const { error } = await authClient.subscription.upgrade({
      plan: "pro",
      referenceId: activeOrg?.id ?? "",
      successUrl: `${window.location.origin}/${orgSlug}/settings/billing`,
      cancelUrl: `${window.location.origin}/${orgSlug}/settings/billing`,
    });

    if (error) {
      toast.error(error.message ?? "Failed to start checkout");
    }
  };

  const planName = isProActive ? "Pro" : "Free";
  const statusLabel = subscription?.status ?? "active";

  return (
    <div className="space-y-4">
      <h1 className="font-semibold text-lg">Billing</h1>
      <p className="text-muted-foreground text-sm">
        Manage your subscription and billing details.
      </p>
      <div className="space-y-3 rounded-lg border p-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="font-medium text-sm">Current plan</p>
            <div className="flex items-center gap-2">
              <p className="text-muted-foreground text-xs">{planName}</p>
              {isProActive && (
                <Badge className="text-xs" variant="secondary">
                  {statusLabel}
                </Badge>
              )}
            </div>
            {isProActive && subscription?.periodEnd && (
              <p className="text-muted-foreground text-xs">
                Renews {new Date(subscription.periodEnd).toLocaleDateString()}
              </p>
            )}
          </div>
          {!(loading || isProActive) && (
            <Button disabled={!activeOrg?.id} onClick={handleUpgrade}>
              Upgrade to Pro
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

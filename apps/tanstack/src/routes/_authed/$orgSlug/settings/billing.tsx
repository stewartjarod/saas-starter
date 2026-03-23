import { createFileRoute } from "@tanstack/react-router";
import {
  authClient,
  useActiveOrganization,
  useSession,
} from "@workspace/auth/client";
import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
import { Separator } from "@workspace/ui/components/separator";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { Check, CreditCard, ExternalLink, Loader2, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authed/$orgSlug/settings/billing")({
  component: BillingPage,
});

interface Subscription {
  cancelAtPeriodEnd?: boolean;
  periodEnd?: string | null;
  plan: string;
  status: string;
}

const FREE_FEATURES = [
  "Up to 5 team members",
  "Basic analytics",
  "Community support",
  "1 GB storage",
];

const PRO_FEATURES = [
  "Unlimited team members",
  "Advanced analytics",
  "Priority support",
  "100 GB storage",
  "Custom integrations",
  "API access",
];

const STATUS_VARIANTS: Record<
  string,
  "default" | "secondary" | "outline" | "destructive"
> = {
  active: "default",
  trialing: "secondary",
  past_due: "destructive",
  canceled: "outline",
  incomplete: "outline",
  unpaid: "destructive",
  paused: "outline",
};

const STATUS_LABELS: Record<string, string> = {
  active: "Active",
  trialing: "Trial",
  past_due: "Past due",
  canceled: "Canceled",
  incomplete: "Incomplete",
  unpaid: "Unpaid",
  paused: "Paused",
};

function BillingPage() {
  const { data: activeOrg } = useActiveOrganization();
  const { data: session } = useSession();
  const { orgSlug } = Route.useParams();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const members = activeOrg?.members ?? [];
  const currentMember = members.find((m) => m.userId === session?.user?.id);
  const isAdminOrOwner =
    currentMember?.role === "admin" || currentMember?.role === "owner";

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
          const sub = data[0];
          setSubscription({
            plan: sub.plan,
            status: sub.status,
            periodEnd: sub.periodEnd?.toISOString() ?? null,
            cancelAtPeriodEnd: sub.cancelAtPeriodEnd ?? false,
          });
        }
      })
      .finally(() => setLoading(false));
  }, [activeOrg?.id]);

  const isProActive =
    subscription?.plan === "pro" &&
    (subscription.status === "active" || subscription.status === "trialing");

  const isCanceledButActive =
    isProActive && subscription?.cancelAtPeriodEnd === true;

  const billingUrl = `${window.location.origin}/${orgSlug}/settings/billing`;

  const handleUpgrade = async () => {
    setActionLoading("upgrade");
    const { error } = await authClient.subscription.upgrade({
      plan: "pro",
      referenceId: activeOrg?.id ?? "",
      successUrl: billingUrl,
      cancelUrl: billingUrl,
    });
    if (error) {
      toast.error(error.message ?? "Failed to start checkout");
    }
    setActionLoading(null);
  };

  const handleCancel = async () => {
    setActionLoading("cancel");
    const { error } = await authClient.subscription.cancel({
      referenceId: activeOrg?.id ?? "",
      customerType: "organization",
      returnUrl: billingUrl,
    });
    if (error) {
      toast.error(error.message ?? "Failed to cancel subscription");
    }
    setActionLoading(null);
  };

  const handleRestore = async () => {
    setActionLoading("restore");
    const { error } = await authClient.subscription.restore({
      referenceId: activeOrg?.id ?? "",
      customerType: "organization",
    });
    if (error) {
      toast.error(error.message ?? "Failed to restore subscription");
    } else {
      setSubscription((prev) =>
        prev ? { ...prev, cancelAtPeriodEnd: false } : prev
      );
      toast.success("Subscription restored");
    }
    setActionLoading(null);
  };

  const handlePortal = async () => {
    setActionLoading("portal");
    const { error } = await authClient.subscription.billingPortal({
      referenceId: activeOrg?.id ?? "",
      customerType: "organization",
      returnUrl: billingUrl,
    });
    if (error) {
      toast.error(error.message ?? "Failed to open billing portal");
    }
    setActionLoading(null);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-6 w-24" />
          <Skeleton className="mt-2 h-4 w-64" />
        </div>
        <Skeleton className="h-32" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-semibold text-lg">Billing</h1>
        <p className="text-muted-foreground text-sm">
          Manage your subscription and billing details.
        </p>
      </div>

      {/* Current plan summary */}
      {subscription && isProActive && (
        <Card size="sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="size-4" />
              Current plan
            </CardTitle>
            <CardDescription>
              Pro plan
              {subscription.periodEnd &&
                (isCanceledButActive
                  ? ` — cancels ${new Date(subscription.periodEnd).toLocaleDateString()}`
                  : ` — renews ${new Date(subscription.periodEnd).toLocaleDateString()}`)}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            <Badge variant={STATUS_VARIANTS[subscription.status] ?? "outline"}>
              {STATUS_LABELS[subscription.status] ?? subscription.status}
            </Badge>
            {isCanceledButActive && (
              <Badge variant="outline">Canceling at period end</Badge>
            )}
          </CardContent>
          {isAdminOrOwner && (
            <CardFooter className="flex gap-2 border-t">
              {isCanceledButActive ? (
                <ActionButton
                  actionLoading={actionLoading}
                  id="restore"
                  onClick={handleRestore}
                  variant="outline"
                >
                  Restore subscription
                </ActionButton>
              ) : (
                <ActionButton
                  actionLoading={actionLoading}
                  id="cancel"
                  onClick={handleCancel}
                  variant="outline"
                >
                  Cancel subscription
                </ActionButton>
              )}
              <ActionButton
                actionLoading={actionLoading}
                icon={<ExternalLink className="mr-1.5 size-3.5" />}
                id="portal"
                onClick={handlePortal}
                variant="outline"
              >
                Manage billing
              </ActionButton>
            </CardFooter>
          )}
        </Card>
      )}

      {/* Plan comparison */}
      <div className="grid gap-4 sm:grid-cols-2">
        <PlanCard
          current={!isProActive}
          features={FREE_FEATURES}
          name="Free"
          price="$0"
        />
        <PlanCard
          current={isProActive}
          features={PRO_FEATURES}
          highlighted
          name="Pro"
          price="$20"
        >
          {!isProActive && isAdminOrOwner && (
            <Button
              className="w-full"
              disabled={actionLoading !== null || !activeOrg?.id}
              onClick={handleUpgrade}
              size="sm"
            >
              {actionLoading === "upgrade" ? (
                <Loader2 className="mr-1.5 size-3.5 animate-spin" />
              ) : (
                <Zap className="mr-1.5 size-3.5" />
              )}
              Upgrade to Pro
            </Button>
          )}
        </PlanCard>
      </div>
    </div>
  );
}

function ActionButton({
  id,
  actionLoading,
  onClick,
  variant,
  icon,
  children,
}: {
  id: string;
  actionLoading: string | null;
  onClick: () => void;
  variant: "outline" | "default";
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  const isLoading = actionLoading === id;
  return (
    <Button
      disabled={actionLoading !== null}
      onClick={onClick}
      size="sm"
      variant={variant}
    >
      {isLoading ? <Loader2 className="mr-1.5 size-3.5 animate-spin" /> : icon}
      {children}
    </Button>
  );
}

function PlanCard({
  name,
  price,
  features,
  current,
  highlighted,
  children,
}: {
  name: string;
  price: string;
  features: string[];
  current?: boolean;
  highlighted?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <Card className={highlighted ? "ring-2 ring-primary" : undefined} size="sm">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          {name}
          {current && <Badge variant="secondary">Current</Badge>}
        </CardTitle>
        <CardDescription>
          <span className="font-semibold text-foreground text-lg">{price}</span>
          <span className="text-muted-foreground"> / month</span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Separator className="mb-3" />
        <ul className="space-y-2">
          {features.map((feature) => (
            <li className="flex items-center gap-2 text-sm" key={feature}>
              <Check className="size-3.5 shrink-0 text-primary" />
              {feature}
            </li>
          ))}
        </ul>
      </CardContent>
      {children && <CardFooter className="border-t">{children}</CardFooter>}
    </Card>
  );
}

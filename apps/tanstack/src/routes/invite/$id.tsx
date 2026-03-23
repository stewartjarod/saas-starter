import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { organization, useSession } from "@workspace/auth/client";
import { Button, buttonVariants } from "@workspace/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/invite/$id")({
  component: InvitePage,
});

interface Invitation {
  email: string;
  expiresAt: Date;
  id: string;
  inviterEmail: string;
  organizationName: string;
  organizationSlug: string;
  role: string;
  status: string;
}

function InvitePage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { data: session, isPending: sessionLoading } = useSession();
  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);
  const [declining, setDeclining] = useState(false);

  useEffect(() => {
    if (sessionLoading) {
      return;
    }
    if (!session) {
      setLoading(false);
      return;
    }

    organization
      .getInvitation({ query: { id } })
      .then(({ data, error: err }) => {
        if (err || !data) {
          setError(err?.message ?? "Invitation not found or has expired.");
        } else {
          setInvitation(data as Invitation);
        }
        setLoading(false);
      });
  }, [id, session, sessionLoading]);

  const handleAccept = async () => {
    setAccepting(true);
    const { data, error: err } = await organization.acceptInvitation({
      invitationId: id,
    });
    if (err || !data) {
      setError(err?.message ?? "Failed to accept invitation.");
      setAccepting(false);
      return;
    }
    navigate({ to: `/${invitation?.organizationSlug ?? "dashboard"}` });
  };

  const handleDecline = async () => {
    setDeclining(true);
    const { error: err } = await organization.rejectInvitation({
      invitationId: id,
    });
    if (err) {
      setError(err.message ?? "Failed to decline invitation.");
      setDeclining(false);
      return;
    }
    navigate({ to: "/dashboard" });
  };

  if (sessionLoading || loading) {
    return (
      <div className="flex min-h-svh items-center justify-center p-6">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex min-h-svh items-center justify-center p-6">
        <Card className="w-full max-w-sm">
          <CardHeader className="text-center">
            <CardTitle>You've been invited</CardTitle>
            <CardDescription>
              Sign in to view and accept this invitation.
            </CardDescription>
          </CardHeader>
          <CardFooter className="flex flex-col gap-2">
            <Link
              className={buttonVariants({ className: "w-full" })}
              search={{ redirect: `/invite/${id}` }}
              to="/login"
            >
              Sign in
            </Link>
            <p className="text-center text-muted-foreground text-xs">
              Don&apos;t have an account?{" "}
              <Link
                className="text-primary underline underline-offset-4"
                search={{ redirect: `/invite/${id}` }}
                to="/signup"
              >
                Sign up
              </Link>
            </p>
          </CardFooter>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-svh items-center justify-center p-6">
        <Card className="w-full max-w-sm">
          <CardHeader className="text-center">
            <CardTitle>Invitation error</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardFooter>
            <Link
              className={buttonVariants({
                variant: "outline",
                className: "w-full",
              })}
              to="/dashboard"
            >
              Go to dashboard
            </Link>
          </CardFooter>
        </Card>
      </div>
    );
  }

  if (!invitation) {
    return null;
  }

  return (
    <div className="flex min-h-svh items-center justify-center p-6">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle>Join {invitation.organizationName}</CardTitle>
          <CardDescription>
            {invitation.inviterEmail} invited you to join as{" "}
            {invitation.role === "owner" ? "an" : "a"} {invitation.role}.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center text-muted-foreground text-sm">
          Signed in as {session.user.email}
        </CardContent>
        <CardFooter className="flex gap-2">
          <Button
            className="flex-1"
            disabled={accepting || declining}
            onClick={handleDecline}
            variant="outline"
          >
            {declining ? "Declining..." : "Decline"}
          </Button>
          <Button
            className="flex-1"
            disabled={accepting || declining}
            onClick={handleAccept}
          >
            {accepting ? "Accepting..." : "Accept"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

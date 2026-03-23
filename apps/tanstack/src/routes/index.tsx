import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { Button } from "@workspace/ui/components/button";
import { getSession } from "../lib/auth.functions.js";

export const Route = createFileRoute("/")({
  beforeLoad: async () => {
    const session = await getSession();
    if (session) {
      throw redirect({ to: "/dashboard" });
    }
  },
  component: LandingPage,
});

function LandingPage() {
  return (
    <div className="flex min-h-svh items-center justify-center p-6">
      <div className="space-y-6 text-center">
        <h1 className="font-bold text-2xl">SaaS Starter</h1>
        <p className="text-muted-foreground text-sm">
          Authentication, organizations, and billing — ready to go.
        </p>
        <div className="flex justify-center gap-3">
          <Button asChild>
            <Link to="/login">Sign in</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/signup">Sign up</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

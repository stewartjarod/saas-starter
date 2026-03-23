import { buttonVariants } from "@workspace/ui/components/button";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const session = await getSession();
  if (session) {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-svh items-center justify-center p-6">
      <div className="space-y-6 text-center">
        <h1 className="font-bold text-2xl">SaaS Starter</h1>
        <p className="text-muted-foreground text-sm">
          Authentication, organizations, and billing — ready to go.
        </p>
        <div className="flex justify-center gap-3">
          <Link className={buttonVariants()} href="/login">
            Sign in
          </Link>
          <Link
            className={buttonVariants({ variant: "outline" })}
            href="/signup"
          >
            Sign up
          </Link>
        </div>
      </div>
    </div>
  );
}

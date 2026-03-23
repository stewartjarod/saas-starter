import { createFileRoute } from "@tanstack/react-router";
import { OnboardingForm } from "../../components/onboarding-form.js";

export const Route = createFileRoute("/_authed/onboarding")({
  component: OnboardingPage,
});

function OnboardingPage() {
  return (
    <div className="flex min-h-svh items-center justify-center p-6">
      <div className="w-full max-w-sm space-y-6">
        <div className="space-y-1 text-center">
          <h1 className="font-semibold text-lg">Create your workspace</h1>
          <p className="text-muted-foreground text-xs">
            Set up your team to get started
          </p>
        </div>
        <OnboardingForm />
      </div>
    </div>
  );
}

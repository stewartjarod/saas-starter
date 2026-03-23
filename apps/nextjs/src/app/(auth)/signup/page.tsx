import { SignupForm } from "@/components/signup-form";

export default function SignupPage() {
  return (
    <>
      <div className="space-y-1 text-center">
        <h1 className="font-semibold text-lg">Create an account</h1>
        <p className="text-muted-foreground text-xs">
          Get started with your workspace
        </p>
      </div>
      <SignupForm />
    </>
  );
}

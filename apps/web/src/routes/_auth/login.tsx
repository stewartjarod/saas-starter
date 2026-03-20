import { createFileRoute } from "@tanstack/react-router";
import { LoginForm } from "../../components/login-form.js";

export const Route = createFileRoute("/_auth/login")({
  component: LoginPage,
});

function LoginPage() {
  return (
    <>
      <div className="space-y-1 text-center">
        <h1 className="font-semibold text-lg">Welcome back</h1>
        <p className="text-muted-foreground text-xs">Sign in to your account</p>
      </div>
      <LoginForm />
    </>
  );
}

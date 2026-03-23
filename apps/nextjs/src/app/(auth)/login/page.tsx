import { LoginForm } from "@/components/login-form";

export default function LoginPage() {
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

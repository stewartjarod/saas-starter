"use client";

import { authClient, signIn } from "@workspace/auth/client";
import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import { Separator } from "@workspace/ui/components/separator";
import { Fingerprint } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { FormEvent } from "react";
import { useState } from "react";
import { toast } from "sonner";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") ?? "/dashboard";
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    const { error } = await signIn.email({ email, password });

    if (error) {
      toast.error(error.message ?? "Failed to sign in");
      setLoading(false);
      return;
    }

    router.push(redirectTo);
  };

  return (
    <form className="grid gap-4" onSubmit={handleSubmit}>
      <div className="grid gap-2">
        <Label htmlFor="email">Email</Label>
        <Input
          autoComplete="email"
          id="email"
          name="email"
          placeholder="you@example.com"
          required
          type="email"
        />
      </div>
      <div className="grid gap-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Password</Label>
          <Link
            className="text-muted-foreground text-xs underline underline-offset-4 hover:text-primary"
            href="/forgot-password"
          >
            Forgot password?
          </Link>
        </div>
        <Input
          autoComplete="current-password"
          id="password"
          name="password"
          required
          type="password"
        />
      </div>
      <Button disabled={loading} type="submit">
        {loading ? "Signing in..." : "Sign in"}
      </Button>
      <div className="relative">
        <Separator />
        <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-background px-2 text-[10px] text-muted-foreground">
          or
        </span>
      </div>
      <Button
        disabled={loading}
        onClick={async () => {
          const { error } = await authClient.signIn.passkey();
          if (error) {
            toast.error(error.message ?? "Passkey sign-in failed");
            return;
          }
          router.push(redirectTo);
        }}
        type="button"
        variant="outline"
      >
        <Fingerprint />
        Sign in with passkey
      </Button>
      <p className="text-center text-muted-foreground text-xs">
        Don&apos;t have an account?{" "}
        <Link
          className="text-primary underline underline-offset-4"
          href="/signup"
        >
          Sign up
        </Link>
      </p>
    </form>
  );
}

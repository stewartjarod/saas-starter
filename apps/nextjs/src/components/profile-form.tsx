"use client";

import { authClient, useSession } from "@workspace/auth/client";
import { Button } from "@workspace/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import type { FormEvent } from "react";
import { useState } from "react";
import { toast } from "sonner";

export function ProfileForm() {
  const { data: session, refetch } = useSession();
  const [loading, setLoading] = useState(false);
  const user = session?.user;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;

    if (!name.trim()) {
      toast.error("Name cannot be empty");
      return;
    }

    setLoading(true);
    const { error } = await authClient.updateUser({ name: name.trim() });

    if (error) {
      toast.error(error.message ?? "Failed to update profile");
      setLoading(false);
      return;
    }

    await refetch();
    setLoading(false);
    toast.success("Profile updated");
  };

  if (!user) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>Your personal information</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="grid gap-4" onSubmit={handleSubmit}>
          <div className="grid gap-2">
            <Label htmlFor="name">Name</Label>
            <Input
              defaultValue={user.name}
              id="name"
              key={user.name}
              name="name"
              required
              type="text"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input defaultValue={user.email} disabled id="email" type="email" />
            <p className="text-muted-foreground text-xs">
              Contact support to change your email address.
            </p>
          </div>
          <div>
            <Button disabled={loading} type="submit">
              {loading ? "Saving..." : "Save"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

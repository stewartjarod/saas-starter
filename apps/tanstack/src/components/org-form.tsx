import { useNavigate } from "@tanstack/react-router";
import { organization, useActiveOrganization } from "@workspace/auth/client";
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

export function OrgForm() {
  const { data: activeOrg } = useActiveOrganization();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = (formData.get("name") as string).trim();
    const slug = (formData.get("slug") as string).trim();

    if (!name) {
      toast.error("Name cannot be empty");
      return;
    }

    if (!slug) {
      toast.error("Slug cannot be empty");
      return;
    }

    setLoading(true);
    const { error } = await organization.update({ data: { name, slug } });

    if (error) {
      toast.error(error.message ?? "Failed to update organization");
      setLoading(false);
      return;
    }

    setLoading(false);
    toast.success("Organization updated");

    if (slug !== activeOrg?.slug) {
      navigate({
        to: "/$orgSlug/settings/general",
        params: { orgSlug: slug },
        replace: true,
      });
    }
  };

  if (!activeOrg) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Organization</CardTitle>
        <CardDescription>Your workspace details</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="grid gap-4" onSubmit={handleSubmit}>
          <div className="grid gap-2">
            <Label htmlFor="org-name">Name</Label>
            <Input
              defaultValue={activeOrg.name}
              id="org-name"
              key={`name-${activeOrg.id}-${activeOrg.name}`}
              name="name"
              required
              type="text"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="org-slug">Slug</Label>
            <Input
              defaultValue={activeOrg.slug}
              id="org-slug"
              key={`slug-${activeOrg.id}-${activeOrg.slug}`}
              name="slug"
              required
              type="text"
            />
            <p className="text-muted-foreground text-xs">
              Used in URLs. Lowercase letters, numbers, and hyphens only.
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

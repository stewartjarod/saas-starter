import { useNavigate } from "@tanstack/react-router";
import { organization } from "@workspace/auth/client";
import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import type { FormEvent } from "react";
import { useState } from "react";
import { toast } from "sonner";

type Step = "workspace" | "invite";

export function OnboardingForm() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>("workspace");
  const [orgId, setOrgId] = useState<string | null>(null);
  const [orgSlug, setOrgSlug] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [inviteEmails, setInviteEmails] = useState([""]);

  const handleCreateWorkspace = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const name = formData.get("workspace-name") as string;
    const slug = name
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");

    const { data, error } = await organization.create({ name, slug });

    if (error) {
      toast.error(error.message ?? "Failed to create workspace");
      setLoading(false);
      return;
    }

    setOrgId(data?.id ?? null);
    setOrgSlug(slug);
    setStep("invite");
    setLoading(false);
  };

  const handleInvite = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const emails = inviteEmails.filter((email) => email.trim() !== "");

    for (const email of emails) {
      await organization.inviteMember({
        email: email.trim(),
        role: "member",
        organizationId: orgId as string,
      });
    }

    toast.success("Workspace created!");
    navigate({
      to: "/$orgSlug/dashboard",
      params: { orgSlug: orgSlug as string },
    });
  };

  const handleSkipInvite = () => {
    navigate({
      to: "/$orgSlug/dashboard",
      params: { orgSlug: orgSlug as string },
    });
  };

  if (step === "workspace") {
    return (
      <form className="grid gap-4" onSubmit={handleCreateWorkspace}>
        <div className="grid gap-2">
          <Label htmlFor="workspace-name">Workspace name</Label>
          <Input
            id="workspace-name"
            name="workspace-name"
            placeholder="My Company"
            required
            type="text"
          />
        </div>
        <Button disabled={loading} type="submit">
          {loading ? "Creating..." : "Continue"}
        </Button>
      </form>
    );
  }

  return (
    <form className="grid gap-4" onSubmit={handleInvite}>
      <p className="text-muted-foreground text-sm">
        Invite team members to your workspace (optional)
      </p>
      {inviteEmails.map((email, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: invite emails have no stable ID
        <div className="grid gap-2" key={`invite-${index}`}>
          <Label htmlFor={`invite-email-${index}`}>Email</Label>
          <Input
            id={`invite-email-${index}`}
            onChange={(e) => {
              const next = [...inviteEmails];
              next[index] = e.target.value;
              setInviteEmails(next);
            }}
            placeholder="teammate@example.com"
            type="email"
            value={email}
          />
        </div>
      ))}
      <Button
        onClick={() => setInviteEmails([...inviteEmails, ""])}
        type="button"
        variant="outline"
      >
        Add another
      </Button>
      <div className="flex gap-2">
        <Button
          className="flex-1"
          onClick={handleSkipInvite}
          type="button"
          variant="ghost"
        >
          Skip
        </Button>
        <Button className="flex-1" disabled={loading} type="submit">
          {loading ? "Sending..." : "Send invites"}
        </Button>
      </div>
    </form>
  );
}

import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  organization,
  useActiveOrganization,
  useSession,
} from "@workspace/auth/client";
import { Button } from "@workspace/ui/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { OrgForm } from "../../../../components/org-form.js";
import { OrgLogoUpload } from "../../../../components/org-logo-upload.js";

export const Route = createFileRoute("/_authed/$orgSlug/settings/general")({
  component: GeneralSettingsPage,
});

function GeneralSettingsPage() {
  const { data: activeOrg } = useActiveOrganization();
  const { data: session } = useSession();

  const currentMember = activeOrg?.members?.find(
    (m) => m.userId === session?.user?.id
  );
  const isOwner = currentMember?.role === "owner";

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-semibold text-lg">General</h1>
        <p className="text-muted-foreground text-sm">
          Manage your organization settings.
        </p>
      </div>
      <OrgLogoUpload />
      <OrgForm />
      {isOwner && <DeleteWorkspaceSection organizationId={activeOrg?.id} />}
    </div>
  );
}

function DeleteWorkspaceSection({
  organizationId,
}: {
  organizationId?: string;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleDelete = async () => {
    if (!organizationId) {
      return;
    }
    setLoading(true);
    await organization.delete({ organizationId });
    navigate({ to: "/" });
  };

  return (
    <div className="space-y-3 rounded-lg border border-destructive/20 p-4">
      <div className="space-y-1">
        <h2 className="font-medium text-destructive text-sm">
          Delete Workspace
        </h2>
        <p className="text-muted-foreground text-xs">
          Permanently delete this workspace and all of its data. This action
          cannot be undone.
        </p>
      </div>
      <Button onClick={() => setOpen(true)} variant="destructive">
        Delete workspace
      </Button>
      <Dialog onOpenChange={setOpen} open={open}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete workspace</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this workspace? All data will be
              permanently removed. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Don't delete workspace
            </DialogClose>
            <Button
              disabled={loading}
              onClick={handleDelete}
              variant="destructive"
            >
              {loading && <Loader2 className="animate-spin" />}
              Yes, delete workspace
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { authClient, signOut } from "@workspace/auth/client";
import { Button } from "@workspace/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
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
import { OnboardingForm } from "../../components/onboarding-form.js";

export const Route = createFileRoute("/_authed/onboarding")({
  component: OnboardingPage,
});

function OnboardingPage() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6">
      <Card className="w-full max-w-md text-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-lg">Create your workspace</CardTitle>
          <CardDescription>Set up your team to get started</CardDescription>
        </CardHeader>
        <CardContent>
          <OnboardingForm />
        </CardContent>
        <CardFooter className="justify-center">
          <DeleteAccountButton />
        </CardFooter>
      </Card>
    </div>
  );
}

function DeleteAccountButton() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleDelete = async () => {
    setLoading(true);
    const { error } = await authClient.deleteUser({});
    if (error) {
      setLoading(false);
      return;
    }
    await signOut();
    navigate({ to: "/login", replace: true });
  };

  return (
    <>
      <button
        className="text-muted-foreground text-xs hover:text-destructive"
        onClick={() => setOpen(true)}
        type="button"
      >
        Delete my account
      </button>
      <Dialog onOpenChange={setOpen} open={open}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete account</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete your account? All data will be
              permanently removed. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancel
            </DialogClose>
            <Button
              disabled={loading}
              onClick={handleDelete}
              variant="destructive"
            >
              {loading && <Loader2 className="animate-spin" />}
              Yes, delete account
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

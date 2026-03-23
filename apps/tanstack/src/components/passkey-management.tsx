import { authClient } from "@workspace/auth/client";
import { Button } from "@workspace/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import { Fingerprint, Plus } from "lucide-react";
import type { FormEvent } from "react";
import { useState } from "react";
import { toast } from "sonner";

export function PasskeyManagement() {
  const { data: passkeys } = authClient.useListPasskeys();
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const hasPasskeys = passkeys && passkeys.length > 0;

  const handleAdd = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;

    setLoading(true);
    const { error } = await authClient.passkey.addPasskey({ name });
    setLoading(false);

    if (error) {
      toast.error(error.message ?? "Failed to add passkey");
      return;
    }

    toast.success("Passkey added successfully");
    setAddDialogOpen(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Passkeys</CardTitle>
        <CardDescription>
          Manage your passkeys for passwordless sign-in.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {hasPasskeys ? (
          <div className="space-y-3">
            {passkeys.map((passkey) => (
              <div
                className="flex items-center gap-3 rounded-lg border p-3"
                key={passkey.id}
              >
                <Fingerprint className="h-5 w-5 text-muted-foreground" />
                <div className="flex-1">
                  <p className="font-medium text-sm">{passkey.name}</p>
                </div>
              </div>
            ))}
            <Button onClick={() => setAddDialogOpen(true)} variant="outline">
              <Plus className="h-4 w-4" />
              Add passkey
            </Button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-6">
            <Fingerprint className="h-8 w-8 text-muted-foreground" />
            <p className="text-muted-foreground text-sm">
              Add your first passkey
            </p>
            <Button onClick={() => setAddDialogOpen(true)} variant="outline">
              Add passkey
            </Button>
          </div>
        )}

        <Dialog onOpenChange={setAddDialogOpen} open={addDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add passkey</DialogTitle>
              <DialogDescription>
                Give your passkey a name to identify it later.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAdd}>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="passkey-name">Name</Label>
                  <Input
                    id="passkey-name"
                    name="name"
                    placeholder="e.g. MacBook Pro"
                    required
                  />
                </div>
              </div>
              <DialogFooter>
                <Button disabled={loading} type="submit">
                  {loading ? "Saving..." : "Save"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import {
  organization,
  useActiveOrganization,
  useSession,
} from "@workspace/auth/client";
import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar";
import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@workspace/ui/components/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import {
  Crown,
  Loader2,
  Mail,
  MoreHorizontal,
  Plus,
  Shield,
  ShieldCheck,
  X,
} from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/_authed/$orgSlug/dashboard/members")({
  component: MembersPage,
});

const ROLES = ["member", "admin", "owner"] as const;
type Role = (typeof ROLES)[number];

const ROLE_LABELS: Record<Role, string> = {
  member: "Member",
  admin: "Admin",
  owner: "Owner",
};

function roleIcon(role: string) {
  switch (role) {
    case "owner":
      return <Crown className="size-3" />;
    case "admin":
      return <ShieldCheck className="size-3" />;
    default:
      return <Shield className="size-3" />;
  }
}

function roleBadgeVariant(role: string) {
  switch (role) {
    case "owner":
      return "default" as const;
    case "admin":
      return "secondary" as const;
    default:
      return "outline" as const;
  }
}

function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function MembersPage() {
  const { data: activeOrg, refetch } = useActiveOrganization();
  const { data: session } = useSession();

  const members = activeOrg?.members ?? [];
  const invitations = (activeOrg?.invitations ?? []).filter(
    (inv) => inv.status === "pending"
  );

  const currentMember = members.find((m) => m.userId === session?.user?.id);
  const isAdminOrOwner =
    currentMember?.role === "admin" || currentMember?.role === "owner";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="font-semibold text-lg">Members</h1>
          <p className="text-muted-foreground text-sm">
            Manage your team members and invitations.
          </p>
        </div>
        {isAdminOrOwner && <InviteMemberDialog onSuccess={refetch} />}
      </div>

      <div className="space-y-1">
        {members.map((member) => (
          <MemberRow
            currentUserId={session?.user?.id}
            isAdminOrOwner={isAdminOrOwner}
            key={member.id}
            member={member}
            onUpdate={refetch}
          />
        ))}
      </div>

      {invitations.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-medium text-sm">Pending Invitations</h2>
          <div className="space-y-1">
            {invitations.map((inv) => (
              <InvitationRow
                invitation={inv}
                isAdminOrOwner={isAdminOrOwner}
                key={inv.id}
                onCancel={refetch}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function MemberRow({
  member,
  currentUserId,
  isAdminOrOwner,
  onUpdate,
}: {
  member: {
    id: string;
    userId: string;
    role: string;
    user: { id: string; name: string; email: string; image?: string | null };
  };
  currentUserId?: string;
  isAdminOrOwner?: boolean;
  onUpdate: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const isCurrentUser = member.userId === currentUserId;
  const canManage = isAdminOrOwner && !isCurrentUser && member.role !== "owner";

  const handleRoleChange = async (role: Role) => {
    setLoading(true);
    await organization.updateMemberRole({
      memberId: member.id,
      role,
    });
    onUpdate();
    setLoading(false);
  };

  const handleRemove = async () => {
    setLoading(true);
    await organization.removeMember({
      memberIdOrEmail: member.id,
    });
    onUpdate();
    setLoading(false);
  };

  return (
    <div className="flex items-center justify-between rounded-lg border p-3">
      <div className="flex items-center gap-3">
        <Avatar className="size-8">
          <AvatarFallback className="text-xs">
            {initials(member.user.name)}
          </AvatarFallback>
        </Avatar>
        <div className="grid gap-0.5">
          <span className="font-medium text-sm">
            {member.user.name}
            {isCurrentUser && (
              <span className="ml-1 text-muted-foreground text-xs">(you)</span>
            )}
          </span>
          <span className="text-muted-foreground text-xs">
            {member.user.email}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Badge variant={roleBadgeVariant(member.role)}>
          {roleIcon(member.role)}
          {ROLE_LABELS[member.role as Role] ?? member.role}
        </Badge>
        {canManage && (
          <DropdownMenu>
            <DropdownMenuTrigger
              disabled={loading}
              render={<Button size="icon-sm" variant="ghost" />}
            >
              {loading ? (
                <Loader2 className="animate-spin" />
              ) : (
                <MoreHorizontal />
              )}
              <span className="sr-only">Actions</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {ROLES.filter((r) => r !== member.role && r !== "owner").map(
                (role) => (
                  <DropdownMenuItem
                    key={role}
                    onClick={() => handleRoleChange(role)}
                  >
                    {roleIcon(role)}
                    Make {ROLE_LABELS[role]}
                  </DropdownMenuItem>
                )
              )}
              <DropdownMenuSeparator />
              <RemoveMemberDialog
                name={member.user.name}
                onConfirm={handleRemove}
              />
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </div>
  );
}

function RemoveMemberDialog({
  name,
  onConfirm,
}: {
  name: string;
  onConfirm: () => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog onOpenChange={setOpen} open={open}>
      <DialogTrigger
        onClick={() => setOpen(true)}
        render={<DropdownMenuItem closeOnClick={false} />}
      >
        <X className="size-3.5 text-destructive" />
        <span className="text-destructive">Remove</span>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Remove member</DialogTitle>
          <DialogDescription>
            Are you sure you want to remove {name} from this organization? They
            will lose access immediately.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            Cancel
          </DialogClose>
          <Button
            onClick={() => {
              onConfirm();
              setOpen(false);
            }}
            variant="destructive"
          >
            Remove
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function InvitationRow({
  invitation,
  isAdminOrOwner,
  onCancel,
}: {
  invitation: {
    id: string;
    email: string;
    role: string | null;
    status: string;
    expiresAt: Date;
  };
  isAdminOrOwner?: boolean;
  onCancel: () => void;
}) {
  const [loading, setLoading] = useState(false);

  const handleCancel = async () => {
    setLoading(true);
    await organization.cancelInvitation({ invitationId: invitation.id });
    onCancel();
    setLoading(false);
  };

  return (
    <div className="flex items-center justify-between rounded-lg border border-dashed p-3">
      <div className="flex items-center gap-3">
        <div className="flex size-8 items-center justify-center rounded-full bg-muted">
          <Mail className="size-3.5 text-muted-foreground" />
        </div>
        <div className="grid gap-0.5">
          <span className="font-medium text-sm">{invitation.email}</span>
          <span className="text-muted-foreground text-xs">
            Invited as {ROLE_LABELS[(invitation.role as Role) ?? "member"]}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Badge variant="outline">Pending</Badge>
        {isAdminOrOwner && (
          <Button
            disabled={loading}
            onClick={handleCancel}
            size="icon-sm"
            variant="ghost"
          >
            {loading ? <Loader2 className="animate-spin" /> : <X />}
            <span className="sr-only">Cancel invitation</span>
          </Button>
        )}
      </div>
    </div>
  );
}

function InviteMemberDialog({ onSuccess }: { onSuccess: () => void }) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("member");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await organization.inviteMember({
      email,
      role,
    });

    if (result.error) {
      setError(result.error.message ?? "Failed to send invitation");
      setLoading(false);
      return;
    }

    setEmail("");
    setRole("member");
    setLoading(false);
    setOpen(false);
    onSuccess();
  };

  return (
    <Dialog
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) {
          setEmail("");
          setRole("member");
          setError("");
        }
      }}
      open={open}
    >
      <DialogTrigger render={<Button />}>
        <Plus />
        Invite
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite member</DialogTitle>
          <DialogDescription>
            Send an invitation to join your organization.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="invite-email">Email</Label>
            <Input
              id="invite-email"
              onChange={(e) => setEmail(e.target.value)}
              placeholder="colleague@company.com"
              required
              type="email"
              value={email}
            />
          </div>
          <div className="space-y-2">
            <Label>Role</Label>
            <Select onValueChange={(val) => setRole(val as Role)} value={role}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="member">Member</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {error && <p className="text-destructive text-xs">{error}</p>}
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancel
            </DialogClose>
            <Button disabled={loading} type="submit">
              {loading && <Loader2 className="animate-spin" />}
              Send Invitation
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

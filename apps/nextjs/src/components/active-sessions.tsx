"use client";

import { authClient, useSession } from "@workspace/auth/client";
import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
import { Laptop, Smartphone, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { UAParser } from "ua-parser-js";

interface Session {
  createdAt: Date;
  id: string;
  ipAddress: string | null;
  token: string;
  userAgent: string | null;
}

export function ActiveSessions() {
  const { data: sessionData } = useSession();
  const currentToken = sessionData?.session?.token;
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  useEffect(() => {
    authClient.listSessions().then(({ data }) => {
      if (data) {
        setSessions(data as Session[]);
      }
      setLoading(false);
    });
  }, []);

  const handleRevoke = async (token: string) => {
    setRevokingId(token);
    const { error } = await authClient.revokeSession({ token });
    if (error) {
      toast.error("Failed to revoke session");
      setRevokingId(null);
      return;
    }
    setSessions((prev) => prev.filter((s) => s.token !== token));
    toast.success("Session revoked");
    setRevokingId(null);
  };

  if (loading) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Active Sessions</CardTitle>
        <CardDescription>
          Devices that are currently signed in to your account.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {sessions.map((s) => {
            const ua = new UAParser(s.userAgent || "");
            const os = ua.getOS().name ?? "Unknown";
            const browser = ua.getBrowser().name ?? "Unknown";
            const deviceType = ua.getDevice().type;
            const DeviceIcon = deviceType === "mobile" ? Smartphone : Laptop;

            return (
              <div className="flex items-center justify-between" key={s.id}>
                <div className="flex items-center gap-3">
                  <DeviceIcon className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium text-sm">
                      {os}, {browser}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      {s.ipAddress}
                    </p>
                  </div>
                  {s.token === currentToken && <Badge>Current</Badge>}
                </div>
                {s.token !== currentToken && (
                  <Button
                    disabled={revokingId === s.token}
                    onClick={() => handleRevoke(s.token)}
                    size="icon"
                    variant="ghost"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span className="sr-only">Revoke session</span>
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

"use client";

import { authClient, useSession } from "@workspace/auth/client";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@workspace/ui/components/avatar";
import { Button } from "@workspace/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
import { Camera } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function resizeImage(file: File, maxSize: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const reader = new FileReader();

    reader.onload = (e) => {
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;

    img.onload = () => {
      const canvas = document.createElement("canvas");
      const size = Math.min(img.width, img.height);
      const sx = (img.width - size) / 2;
      const sy = (img.height - size) / 2;

      canvas.width = maxSize;
      canvas.height = maxSize;

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Failed to get canvas context"));
        return;
      }

      ctx.drawImage(img, sx, sy, size, size, 0, 0, maxSize, maxSize);
      resolve(canvas.toDataURL("image/webp", 0.8));
    };
    img.onerror = reject;

    reader.readAsDataURL(file);
  });
}

export function AvatarUpload() {
  const { data: session, refetch } = useSession();
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const user = session?.user;

  if (!user) {
    return null;
  }

  const currentImage = preview ?? user.image;
  const initials = getInitials(user.name);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be less than 5MB");
      return;
    }

    setLoading(true);
    try {
      const dataUrl = await resizeImage(file, 256);
      setPreview(dataUrl);

      const { error } = await authClient.updateUser({ image: dataUrl });
      if (error) {
        toast.error(error.message ?? "Failed to update avatar");
        setPreview(null);
        return;
      }

      await refetch();
      toast.success("Avatar updated");
    } catch {
      toast.error("Failed to process image");
      setPreview(null);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async () => {
    setLoading(true);
    const { error } = await authClient.updateUser({ image: "" });
    if (error) {
      toast.error(error.message ?? "Failed to remove avatar");
      setLoading(false);
      return;
    }

    setPreview(null);
    await refetch();
    setLoading(false);
    toast.success("Avatar removed");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Avatar</CardTitle>
        <CardDescription>
          Click the avatar to upload a new image
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4">
          <button
            className="group relative cursor-pointer rounded-full"
            disabled={loading}
            onClick={() => inputRef.current?.click()}
            type="button"
          >
            <Avatar className="size-16" size="lg">
              {currentImage ? (
                <AvatarImage alt={user.name} src={currentImage} />
              ) : null}
              <AvatarFallback className="text-lg">{initials}</AvatarFallback>
            </Avatar>
            <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
              <Camera className="size-5 text-white" />
            </div>
          </button>
          <input
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
            ref={inputRef}
            type="file"
          />
          <div className="flex gap-2">
            <Button
              disabled={loading}
              onClick={() => inputRef.current?.click()}
              size="sm"
              variant="outline"
            >
              {loading ? "Uploading..." : "Upload"}
            </Button>
            {currentImage ? (
              <Button
                disabled={loading}
                onClick={handleRemove}
                size="sm"
                variant="ghost"
              >
                Remove
              </Button>
            ) : null}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

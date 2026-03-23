import "@workspace/ui/globals.css";
import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import { PostHogProvider } from "./posthog-provider";

export const metadata: Metadata = {
  title: "SaaS Starter",
  description: "Authentication, organizations, and billing — ready to go.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <PostHogProvider>{children}</PostHogProvider>
        </ThemeProvider>
        <Toaster />
      </body>
    </html>
  );
}

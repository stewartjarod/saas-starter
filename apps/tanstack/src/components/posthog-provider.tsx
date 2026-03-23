import posthog from "posthog-js";
import { PostHogProvider as PHProvider } from "posthog-js/react";
import { useEffect, useState } from "react";

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  const [client, setClient] = useState<typeof posthog | null>(null);

  useEffect(() => {
    const key = import.meta.env.VITE_POSTHOG_KEY;
    if (!key) {
      return;
    }

    const ph = posthog.init(key, {
      api_host: "/ingest",
      ui_host: "https://us.posthog.com",
      persistence: "memory",
      autocapture: true,
    });

    if (ph) {
      setClient(ph);
    }
  }, []);

  if (!client) {
    return <>{children}</>;
  }

  return <PHProvider client={client}>{children}</PHProvider>;
}

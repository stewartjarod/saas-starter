import { auth } from "@workspace/auth/server-next";
import { headers } from "next/headers";

export async function getSession() {
  const reqHeaders = await headers();
  return auth.api.getSession({ headers: reqHeaders });
}

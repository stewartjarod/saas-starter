import type { authClient } from "./client.js";
import type { auth } from "./server.js";

export type Session = typeof auth.$Infer.Session;
export type ActiveOrganization = typeof authClient.$Infer.ActiveOrganization;

import { passkey } from "@better-auth/passkey";
import { stripe } from "@better-auth/stripe";
import { db } from "@workspace/db/client";
// biome-ignore lint/performance/noNamespaceImport: drizzle adapter requires full schema namespace
import * as schema from "@workspace/db/schema";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { organization, twoFactor } from "better-auth/plugins";
import { tanstackStartCookies } from "better-auth/tanstack-start";
import Stripe from "stripe";

const stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: "2025-04-30.basil",
});

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: {
    enabled: true,
  },
  plugins: [
    organization(),
    stripe({
      stripeClient,
      stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET as string,
      subscription: {
        enabled: true,
        plans: [
          {
            name: "free",
            priceId: "price_free",
          },
          {
            name: "pro",
            priceId: process.env.STRIPE_PRO_PRICE_ID ?? "price_pro",
          },
        ],
        organization: {
          enabled: true,
        },
      },
    }),
    passkey(),
    twoFactor({ issuer: "SaaS Starter" }),
    tanstackStartCookies(),
  ],
});

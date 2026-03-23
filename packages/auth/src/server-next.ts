import { passkey } from "@better-auth/passkey";
import { stripe } from "@better-auth/stripe";
import { db } from "@workspace/db/client";
// biome-ignore lint/performance/noNamespaceImport: drizzle adapter requires full schema namespace
import * as schema from "@workspace/db/schema";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { organization, twoFactor } from "better-auth/plugins";
import Stripe from "stripe";

const getStripeClient = () =>
  new Stripe(process.env.STRIPE_SECRET_KEY as string, {
    apiVersion: "2026-02-25.clover",
  });

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: {
    enabled: true,
  },
  plugins: [
    organization({
      sendInvitationEmail: async ({
        organization: org,
        invitation,
        inviter,
      }) => {
        const appUrl = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
        const acceptUrl = `${appUrl}/invite/${invitation.id}`;
        const inviterName = inviter.user.name ?? inviter.user.email;

        const { getEmail } = await import(
          /* webpackIgnore: true */ "@workspace/email"
        );
        const email = await getEmail();
        await email.send({
          from: {
            email: process.env.EMAIL_FROM ?? "noreply@example.com",
            name: process.env.EMAIL_FROM_NAME ?? "SaaS Starter",
          },
          to: invitation.email,
          subject: `${inviterName} invited you to join ${org.name}`,
          html: `<p>${inviterName} has invited you to join <strong>${org.name}</strong> as a ${invitation.role}.</p>
<p><a href="${acceptUrl}">Accept Invitation</a></p>
<p>This invitation expires in 48 hours.</p>`,
          tags: { type: "invitation", organizationId: org.id },
        });
      },
    }),
    stripe({
      stripeClient: getStripeClient(),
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
    nextCookies(),
  ],
});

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
import { ac, roles } from "./permissions.js";

const stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: "2026-02-25.clover",
});

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  user: { deleteUser: { enabled: true } },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    async sendVerificationEmail({ user, url }) {
      const fromEmail = process.env.EMAIL_FROM ?? "noreply@example.com";
      const fromName = process.env.EMAIL_FROM_NAME ?? "SaaS Starter";

      const { getEmail } = await import(/* @vite-ignore */ "@workspace/email");
      const email = await getEmail();
      email.send({
        from: { email: fromEmail, name: fromName },
        to: user.email,
        subject: "Verify your email address",
        html: `<p>Hi ${user.name},</p>
<p>Please verify your email address to get started.</p>
<p><a href="${url}">Verify Email</a></p>
<p>This link expires in 1 hour. If you didn't create an account, you can safely ignore this email.</p>`,
        tags: { type: "email-verification", userId: user.id },
      });
    },
  },
  emailAndPassword: {
    enabled: true,
    async sendResetPassword({ user, url }) {
      const fromEmail = process.env.EMAIL_FROM ?? "noreply@example.com";
      const fromName = process.env.EMAIL_FROM_NAME ?? "SaaS Starter";

      const { getEmail } = await import(/* @vite-ignore */ "@workspace/email");
      const email = await getEmail();
      await email.send({
        from: { email: fromEmail, name: fromName },
        to: user.email,
        subject: "Reset your password",
        html: `<p>Hi ${user.name},</p>
<p>We received a request to reset your password.</p>
<p><a href="${url}">Reset Password</a></p>
<p>This link expires in 1 hour. If you didn't request this, you can safely ignore this email.</p>`,
        tags: { type: "password-reset", userId: user.id },
      });
    },
  },
  plugins: [
    organization({
      ac,
      roles,
      sendInvitationEmail: async ({
        organization: org,
        invitation,
        inviter,
      }) => {
        const appUrl = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
        const acceptUrl = `${appUrl}/invite/${invitation.id}`;
        const inviterName = inviter.user.name ?? inviter.user.email;

        const { getEmail } = await import(
          /* @vite-ignore */ "@workspace/email"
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
        authorizeReference: async ({ user, referenceId, action }, ctx) => {
          const member = await ctx.context.adapter.findOne({
            model: "member",
            where: [
              { field: "organizationId", value: referenceId },
              { field: "userId", value: user.id },
            ],
          });
          if (!member) {
            return false;
          }
          const { role } = member as { role: string };
          if (
            action === "upgrade-subscription" ||
            action === "cancel-subscription"
          ) {
            return role === "owner" || role === "admin";
          }
          return true;
        },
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

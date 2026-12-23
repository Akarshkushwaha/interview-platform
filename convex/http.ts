import type { WebhookEvent } from "@clerk/nextjs/server";
import { httpRouter } from "convex/server";
import { Webhook } from "svix";
import { internal } from "./_generated/api";
import { httpAction } from "./_generated/server";

const http = httpRouter();

http.route({
  path: "/clerk-webhook",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const secret = process.env.CLERK_WEBHOOK_SECRET;
    if (!secret) {
      console.error("CLERK_WEBHOOK_SECRET is not set");
      return new Response("Webhook is not configured", { status: 500 });
    }

    // The signature covers the exact bytes Clerk sent, so verify before parsing.
    const body = await request.text();
    let event: WebhookEvent;
    try {
      event = new Webhook(secret).verify(body, {
        "svix-id": request.headers.get("svix-id") ?? "",
        "svix-timestamp": request.headers.get("svix-timestamp") ?? "",
        "svix-signature": request.headers.get("svix-signature") ?? "",
      }) as WebhookEvent;
    } catch {
      return new Response("Invalid signature", { status: 400 });
    }

    if (event.type === "user.created" || event.type === "user.updated") {
      const { id, email_addresses, primary_email_address_id, first_name, last_name, image_url } = event.data;
      const primary =
        email_addresses.find((address) => address.id === primary_email_address_id) ?? email_addresses[0];
      await ctx.runMutation(internal.users.syncFromWebhook, {
        clerkId: id,
        name: `${first_name ?? ""} ${last_name ?? ""}`.trim(),
        email: primary?.email_address ?? "",
        emailVerified: primary?.verification?.status === "verified",
        image: image_url,
      });
    } else if (event.type === "user.deleted" && event.data.id) {
      await ctx.runMutation(internal.users.deleteFromWebhook, { clerkId: event.data.id });
    }

    return new Response(null, { status: 200 });
  }),
});

export default http;

import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { fail, link, requireUser, text } from "./lib/auth";

// A profile belongs to one person. No function here takes a user as an argument.

/** The caller's own profile, with everything the year of solving is drawn from. */
export const mine = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    const rows = await ctx.db
      .query("practice")
      .withIndex("by_user_question", (q) => q.eq("userId", user.clerkId))
      .collect();
    const days = await ctx.db
      .query("practiceDays")
      .withIndex("by_user_day", (q) => q.eq("userId", user.clerkId))
      .order("desc")
      .take(1000);
    return {
      about: user.about ?? {},
      solved: rows.flatMap((r) => (r.solvedAt === undefined ? [] : [{ id: r.questionId, at: r.solvedAt }])),
      days: days.map((d) => ({ day: d.day, questionIds: d.questionIds })),
    };
  },
});

/** Like link(), but forgives a missing https:// and can insist on one site. */
function site(value: string, label: string, host?: string) {
  const trimmed = value.trim();
  const url = link(trimmed && !/^[a-z][a-z\d+.-]*:/i.test(trimmed) ? `https://${trimmed}` : trimmed, label);
  if (!url) return undefined;
  const { hostname, username } = new URL(url);
  // "https://linkedin.com@evil.example" looks like one site and opens another.
  if (username || !hostname.includes(".")) fail(`${label} is not a valid web address.`);
  if (host && hostname !== host && !hostname.endsWith(`.${host}`)) fail(`${label} must be a ${host} address.`);
  return url;
}

export const save = mutation({
  args: {
    headline: v.string(),
    location: v.string(),
    bio: v.string(),
    linkedin: v.string(),
    github: v.string(),
    website: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    await ctx.db.patch(user._id, {
      about: {
        headline: text(args.headline, "Headline", 100) || undefined,
        location: text(args.location, "Location", 80) || undefined,
        bio: text(args.bio, "Bio", 600) || undefined,
        linkedin: site(args.linkedin, "LinkedIn link", "linkedin.com"),
        github: site(args.github, "GitHub link", "github.com"),
        website: site(args.website, "Portfolio link"),
      },
    });
  },
});

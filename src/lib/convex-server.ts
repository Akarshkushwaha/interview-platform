import "server-only";
import { auth } from "@clerk/nextjs/server";

/** A Convex token for the signed-in person, for calls made from the Next.js server. */
export async function convexToken() {
  const { userId, getToken } = await auth();
  if (!userId) throw new Error("Please sign in.");
  const token = await getToken({ template: "convex" });
  if (!token) throw new Error("Could not verify your session.");
  return { userId, token };
}

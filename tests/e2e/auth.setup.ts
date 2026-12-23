import { mkdirSync } from "node:fs";
import { clerk, clerkSetup } from "@clerk/testing/playwright";
import { expect, test as setup } from "@playwright/test";
import { stateFile, USERS, type UserKey } from "./users";

const API = "https://api.clerk.com/v1";

async function ensureUser({ email, first, last }: (typeof USERS)[UserKey]) {
  // Never create test accounts in a live instance.
  if (!process.env.CLERK_SECRET_KEY?.startsWith("sk_test_")) throw new Error("Browser tests need Clerk test keys.");
  const headers = { Authorization: `Bearer ${process.env.CLERK_SECRET_KEY}`, "Content-Type": "application/json" };
  const found = await fetch(`${API}/users?email_address=${encodeURIComponent(email)}`, { headers }).then((r) => r.json());
  if (found.length > 0) return;
  const created = await fetch(`${API}/users`, {
    method: "POST",
    headers,
    body: JSON.stringify({ email_address: [email], first_name: first, last_name: last, password: crypto.randomUUID() }),
  });
  if (!created.ok) throw new Error(`Could not create ${email}: ${await created.text()}`);
}

for (const key of Object.keys(USERS) as UserKey[]) {
  setup(`sign in ${key}`, async ({ page }) => {
    mkdirSync("tests/e2e/.auth", { recursive: true });
    await clerkSetup();
    const user = USERS[key];
    await ensureUser(user);
    await page.goto("/");
    await clerk.signIn({ page, emailAddress: user.email });
    await page.goto("/home");

    const picker = page.getByRole("radiogroup", { name: "Your role" });
    const home = page.getByRole("heading", { name: "Coming up" });
    await expect(picker.or(home)).toBeVisible({ timeout: 30_000 });
    if (await picker.isVisible()) {
      await page.getByRole("radio", { name: user.role === "interviewer" ? /I run interviews/ : /being interviewed/ }).click();
      await page.getByRole("button", { name: "Continue" }).click();
    }
    await expect(home).toBeVisible({ timeout: 30_000 });
    await page.context().storageState({ path: stateFile(key) });
  });
}

import { expect, test } from "@playwright/test";
import { localDay } from "../../src/lib/streak";
import { openAs } from "./users";

test("edit the profile, see it kept, and nobody else sees it", async ({ browser }) => {
  const { page, problems } = await openAs(browser, "candidate");
  await page.goto("/home");
  await page.getByRole("link", { name: "Profile" }).click();
  await expect(page.getByRole("heading", { name: /^Casey/, level: 1 })).toBeVisible();

  const mark = `Bio ${Date.now()}`;
  await page.getByRole("button", { name: "Edit profile" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Headline").fill("Student and backend developer");
  await dialog.getByLabel("Location").fill("Bareilly, India");
  await dialog.getByLabel("Bio").fill(mark);
  await dialog.getByLabel("GitHub").fill("github.com/octocat");
  await dialog.getByLabel("Portfolio").fill("example.com");
  await dialog.getByLabel("LinkedIn").fill("https://example.com/in/casey");
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(dialog.getByRole("alert")).toContainText("linkedin.com");
  // Convex also logs the refusal we just asked for. That one message is expected, any other is not.
  await expect.poll(() => problems.length).toBe(1);
  expect(problems.pop()).toContain("must be a linkedin.com address");
  await dialog.getByLabel("LinkedIn").fill("linkedin.com/in/casey");
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(dialog).toBeHidden();

  await page.reload();
  await expect(page.getByText(mark)).toBeVisible();
  await expect(page.getByRole("link", { name: "LinkedIn" })).toHaveAttribute("href", "https://linkedin.com/in/casey");
  await expect(page.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", "https://github.com/octocat");
  await expect(page.getByRole("link", { name: "Portfolio" })).toHaveAttribute("href", "https://example.com/");

  const stranger = await openAs(browser, "stranger");
  await stranger.page.goto("/profile");
  await expect(stranger.page.getByRole("heading", { name: /^Sam/, level: 1 })).toBeVisible();
  await expect(stranger.page.getByText(mark)).toBeHidden();
  expect(problems).toEqual([]);
  expect(stranger.problems).toEqual([]);
});

test("the heat map answers to the mouse, the keyboard and the year", async ({ browser }) => {
  const { page, problems } = await openAs(browser, "candidate");
  await page.goto("/profile");
  const today = page.locator(`[data-day="${localDay()}"]`);
  await expect(today).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-day]")).toHaveCount(365);

  await today.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(today).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator('[data-day][aria-pressed="true"]')).toBeFocused();
  await today.click();
  await expect(today).toHaveAttribute("aria-pressed", "true");

  const year = localDay().slice(0, 4);
  await page.getByRole("button", { name: year, exact: true }).click();
  await expect(page.getByTestId("heat-total")).toContainText(`in ${year}`);
  await expect(page.locator(`[data-day="${year}-01-01"]`)).toBeVisible();
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.screenshot({ path: "tests/e2e/.shots/profile-candidate-1024.png", fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(problems).toEqual([]);
});

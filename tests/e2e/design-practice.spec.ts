import { expect, type Page, test } from "@playwright/test";
import { openAs } from "./users";

const board = (page: Page) => page.locator(".excalidraw");

test("practise a design alone: requirements, parts and notes are kept and private", async ({ browser }) => {
  const { page, problems } = await openAs(browser, "candidate");
  await page.goto("/practice");
  await page.getByRole("link", { name: "System design" }).click();
  await page.getByRole("link", { name: /^URL shortener/ }).click();
  await expect(page.getByRole("heading", { name: "Design: URL shortener" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Functional requirements", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Non-functional requirements" })).toBeVisible();
  await expect(board(page)).toBeVisible({ timeout: 45_000 });
  await page.getByRole("button", { name: "Client", exact: true }).click();
  await page.screenshot({ path: "tests/e2e/.shots/design-practice-split.png" });

  const mark = `plan ${Date.now()}`;
  await page.getByRole("tab", { name: "Notes" }).click();
  await page.locator(".monaco-editor .view-lines").click();
  await page.keyboard.press("Control+A");
  await page.keyboard.type(mark);
  await page.waitForTimeout(1500);
  await page.reload();
  await page.getByRole("tab", { name: "Notes" }).click();
  await expect(page.locator(".view-lines")).toContainText(mark.replaceAll(" ", "\u00a0"), { timeout: 45_000 });

  await page.getByRole("button", { name: "Board", exact: true }).click();
  await expect(page.getByRole("tab", { name: "Notes" })).toBeHidden();
  await page.screenshot({ path: "tests/e2e/.shots/design-practice-board.png" });
  await page.getByRole("button", { name: "Text", exact: true }).click();
  await expect(page.getByRole("tab", { name: "Notes" })).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("tab", { name: "Problem" }).click();
  await page.screenshot({ path: "tests/e2e/.shots/design-practice-phone.png" });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

  const stranger = await openAs(browser, "stranger");
  await stranger.page.goto("/practice/design/url-shortener");
  await stranger.page.getByRole("tab", { name: "Notes" }).click();
  await expect(stranger.page.locator(".view-lines")).toBeVisible({ timeout: 45_000 });
  await expect(stranger.page.locator(".view-lines")).not.toContainText(mark.replaceAll(" ", "\u00a0"));
  expect(problems).toEqual([]);
  expect(stranger.problems).toEqual([]);
});

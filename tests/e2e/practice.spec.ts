import { expect, type Page, test } from "@playwright/test";
import { CODING_QUESTIONS } from "../../src/constants";
import { localDay } from "../../src/lib/streak";
import { answers } from "../unit/answers/arrays";
import { openAs } from "./users";

const question = CODING_QUESTIONS.find((q) => q.id === "two-sum")!;
const number = async (page: Page, id: string) => Number(await page.getByTestId(id).locator("p").first().innerText());

async function type(page: Page, code: string) {
  await page.locator(".monaco-editor .view-lines").click();
  await page.keyboard.press("Control+A");
  await page.evaluate((text) => navigator.clipboard.writeText(text), code);
  await page.keyboard.press("Control+V");
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
}
const ready = (page: Page) => expect(page.locator('[data-testid="editor"][data-ready="true"]')).toBeVisible({ timeout: 45_000 });

test("solve a question alone, keep it, and nobody else sees it", async ({ browser }) => {
  const { page, problems } = await openAs(browser, "candidate");
  await page.goto("/home");
  await page.getByRole("link", { name: "Practice" }).click();
  await expect(page.getByRole("heading", { name: "Practice", level: 1 })).toBeVisible();

  await page.getByRole("searchbox").fill("two sum");
  await page.getByRole("link", { name: new RegExp(`^${question.title}`) }).first().click();
  await ready(page);
  await page.getByRole("combobox", { name: "Language" }).click();
  await page.getByRole("option", { name: "JavaScript" }).click();
  await ready(page);

  // A wrong answer is reported and does not count as solved by itself.
  await page.getByRole("button", { name: "Start again" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Start again" }).click();
  await expect(page.locator(".view-lines")).toContainText("Write your solution here");
  await page.getByRole("button", { name: "Run" }).click();
  await expect(page.getByTestId("run-result")).toContainText(`0 of ${question.tests.length} tests pass`);

  const mark = `kept ${Date.now()}`;
  await type(page, `// ${mark}\nconst ${question.entry.js} = ${answers["two-sum"].toString()};`);
  await page.getByRole("button", { name: "Run" }).click();
  await expect(page.getByTestId("run-result")).toContainText(`${question.tests.length} of ${question.tests.length} tests pass`);
  await expect(page.locator("header").getByText("Solved")).toBeVisible();
  await page.screenshot({ path: "tests/e2e/.shots/practice-solve.png" });

  await page.reload();
  await ready(page);
  await expect(page.locator(".view-lines")).toContainText(mark.replace(" ", "\u00a0"));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await expect(page.getByRole("heading", { name: question.title, exact: true })).toBeVisible();
  await page.getByRole("tab", { name: "Code" }).click();
  await expect(page.locator(".view-lines")).toContainText(mark.replace(" ", "\u00a0"));
  await page.screenshot({ path: "tests/e2e/.shots/practice-solve-phone.png" });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await page.setViewportSize({ width: 1440, height: 900 });
  // Turning a tablet or resizing the window swaps the layout. The code has to come along.
  await expect(page.locator(".view-lines")).toContainText(mark.replace(" ", "\u00a0"));

  await page.getByRole("link", { name: "All questions" }).click();
  await expect(page.getByTestId("streak")).toBeVisible();
  expect(await number(page, "streak")).toBeGreaterThan(0);
  expect(await number(page, "solved")).toBeGreaterThan(0);
  await expect(page.getByText("Today is done.")).toBeVisible();
  await page.getByRole("searchbox").fill("two sum");
  await expect(page.getByRole("link", { name: new RegExp(`^${question.title} ?, solved`) })).toBeVisible();
  await page.screenshot({ path: "tests/e2e/.shots/practice-list.png" });

  // The same solve is on today's square of the profile.
  await page.getByRole("link", { name: "Profile" }).click();
  await expect(page.getByTestId("heat-day").getByRole("link", { name: question.title, exact: true })).toBeVisible();
  await expect(page.locator(`[data-day="${localDay()}"]`)).not.toHaveAttribute("data-count", "0");
  await page.screenshot({ path: "tests/e2e/.shots/profile-candidate.png", fullPage: true });
  await page.goBack();
  await page.getByRole("searchbox").fill("two sum");
  await page.getByRole("button", { name: "Hide solved" }).click();
  await expect(page.getByRole("link", { name: new RegExp(`^${question.title} ?, solved`) })).toBeHidden();

  const stranger = await openAs(browser, "stranger");
  await stranger.page.goto(`/practice/${question.id}`);
  await ready(stranger.page);
  await expect(stranger.page.locator(".view-lines")).toContainText("function");
  await expect(stranger.page.locator(".view-lines")).not.toContainText(mark.replace(" ", "\u00a0"));
  await expect(stranger.page.locator("header").getByText("Solved")).toBeHidden();
  expect(problems).toEqual([]);
  expect(stranger.problems).toEqual([]);
});

test("next, the picker and an unknown question", async ({ browser }) => {
  const { page } = await openAs(browser, "host");
  await page.goto("/practice/two-sum");
  await ready(page);
  await page.getByRole("link", { name: /^Next/ }).click();
  await expect(page).not.toHaveURL(/two-sum$/);
  await ready(page);
  await page.getByRole("button", { name: "Question", exact: true }).click();
  await page.getByRole("searchbox").fill("kruskal");
  await page.getByRole("searchbox").press("Enter");
  await expect(page).not.toHaveURL(/two-sum$/);
  await ready(page);
  await page.goto("/practice/not-a-question");
  await expect(page.locator('[data-testid="editor"]')).toHaveCount(0);
});

test("C++ can be written and the notepad keeps plain notes", async ({ browser }) => {
  const { page, problems } = await openAs(browser, "host");
  const pick = async (name: string) => {
    await page.getByRole("combobox", { name: "Language" }).click();
    await page.getByRole("option", { name, exact: true }).click();
    await ready(page);
  };
  await page.goto("/practice/mirror-tree");
  await ready(page);
  await pick("C++");
  await expect(page.locator(".view-lines")).toContainText("struct");
  await expect(page.getByText("C++ can be edited here, but not run")).toBeVisible();
  await page.screenshot({ path: "tests/e2e/.shots/practice-cpp.png" });

  await pick("Notepad");
  await expect(page.getByRole("button", { name: "Run" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Start again" })).toHaveCount(0);
  await page.screenshot({ path: "tests/e2e/.shots/notepad-empty.png" });
  const mark = `note${Date.now()}`;
  await page.getByTestId("editor").click();
  await page.keyboard.press("Control+A");
  await page.keyboard.type(`${mark} swap the two children, then do the same for each child.`);
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
  await expect(page.getByText("Press Run")).toHaveCount(0);
  await page.screenshot({ path: "tests/e2e/.shots/notepad.png" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("tab", { name: "Notes" }).click();
  await expect(page.getByRole("tab", { name: "Results" })).toHaveCount(0);
  await expect(page.locator(".view-lines")).toContainText(mark);
  await page.screenshot({ path: "tests/e2e/.shots/notepad-phone.png" });
  await page.setViewportSize({ width: 1440, height: 900 });

  // The next visit opens on the last language used, and the notes are still on their page.
  await page.reload();
  await ready(page);
  await expect(page.getByRole("combobox", { name: "Language" })).toContainText("C++");
  await pick("Notepad");
  await expect(page.locator(".view-lines")).toContainText(mark);
  expect(problems).toEqual([]);
});

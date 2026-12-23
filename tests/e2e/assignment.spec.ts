import { expect, test } from "@playwright/test";
import { openAs, USERS } from "./users";

test("an assignment, from task to interview", async ({ browser }) => {
  test.setTimeout(150_000);
  const title = `Take-home ${Date.now()}`;
  const host = await openAs(browser, "host");
  const candidate = await openAs(browser, "candidate");

  await host.page.goto("/assignments/new");
  await host.page.getByRole("button", { name: /Log summary/ }).click();
  await host.page.getByLabel("Title").fill(title);
  await host.page.getByLabel("Candidate email").fill(USERS.candidate.email);
  await host.page.getByRole("button", { name: "Send assignment" }).click();
  await host.page.waitForURL(/\/assignments\/(?!new)/);
  const path = new URL(host.page.url()).pathname;
  await expect(host.page.getByRole("heading", { name: /^Waiting for/ })).toBeVisible();

  await candidate.page.goto("/assignments");
  await candidate.page.getByRole("link", { name: new RegExp(title) }).click();
  await expect(candidate.page.getByTestId("editor")).toHaveAttribute("data-ready", "true", { timeout: 40_000 });
  await candidate.page.locator(".monaco-editor .view-lines").first().click();
  await candidate.page.keyboard.type("console.log('my take-home')");
  await expect(candidate.page.getByText("Saved", { exact: true })).toBeVisible();
  await candidate.page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(candidate.page.getByTestId("run-result")).toContainText("my take-home");
  await candidate.page.getByRole("tab", { name: "Design board" }).click();
  await expect(candidate.page.getByTestId("board")).toHaveAttribute("data-ready", "true");
  await candidate.page.getByRole("button", { name: "Service" }).click();

  await candidate.page.getByLabel(/Repository link/).fill("http://insecure.example.com");
  await expect(candidate.page.getByText("Repository link must start with https://")).toBeVisible();
  await candidate.page.getByLabel(/Repository link/).fill("https://github.com/example/take-home");
  await candidate.page.getByLabel(/Summary/).fill("Kept it to one file.");
  await candidate.page.screenshot({ path: "tests/e2e/.shots/assignment-work.png", fullPage: true });

  // Nothing is visible to the host before it is submitted
  await expect(host.page.getByText("Kept it to one file.")).toHaveCount(0);
  await candidate.page.getByRole("button", { name: "Submit work" }).click();
  await candidate.page.getByRole("dialog").getByRole("button", { name: "Submit work" }).click();
  await expect(candidate.page.getByText("Your work is in")).toBeVisible();

  await expect(host.page.getByText("Kept it to one file.")).toBeVisible();
  await expect(host.page.locator(".monaco-editor .view-lines").first()).toContainText("take-home", { timeout: 30_000 });
  await host.page.getByRole("radio", { name: /^4/ }).click();
  await host.page.getByLabel("Notes", { exact: true }).fill("Ask about large files");
  await host.page.getByRole("button", { name: "Save review" }).click();
  await expect(host.page.getByText("Review saved")).toBeVisible();
  await host.page.screenshot({ path: "tests/e2e/.shots/assignment-review.png", fullPage: true });

  await host.page.getByRole("link", { name: "Schedule interview on this" }).click();
  await expect(host.page.getByLabel("Title")).toHaveValue(`${title}: walkthrough`);
  await host.page.getByRole("button", { name: "Book interview" }).click();
  await expect(host.page.getByRole("listitem").filter({ hasText: `${title}: walkthrough` })).toBeVisible();

  await host.page.goto(path);
  await host.page.getByRole("link", { name: "Open the interview" }).click();
  await host.page.getByRole("button", { name: "Join the room" }).click({ timeout: 40_000 });
  await expect(host.page.getByRole("tab", { name: "Assignment" })).toHaveAttribute("aria-selected", "true");
  await expect(host.page.locator(".monaco-editor .view-lines").first()).toContainText("take-home", { timeout: 30_000 });
  await expect(host.page.getByRole("heading", { name: title })).toBeVisible();
  await host.page.getByRole("tab", { name: "Submitted board" }).click();
  await expect(host.page.getByTestId("board")).toHaveAttribute("data-ready", "true");

  const stranger = await openAs(browser, "stranger");
  await stranger.page.goto(path);
  await expect(stranger.page.getByText("This assignment is not available")).toBeVisible();
});

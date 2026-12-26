import { expect, type Page, test } from "@playwright/test";
import { book, join, openAs, pick } from "./users";

const drawn = (page: Page) => page.evaluate(() => document.querySelectorAll(".excalidraw canvas").length);

test("the interviewer asks a question of their own and the candidate solves it", async ({ browser }) => {
  const [host, candidate] = [await openAs(browser, "host"), await openAs(browser, "candidate")];
  const path = await book(host.page, `Own question ${Date.now()}`);
  await Promise.all([join(host.page, path), join(candidate.page, path)]);

  await host.page.getByRole("button", { name: "Ask your own" }).click();
  await expect(candidate.page.getByText(/Your interviewer is writing the question/).first()).toBeVisible();
  await expect(host.page.getByTestId("question")).toHaveAttribute("data-ready", "true");
  await host.page.getByTestId("question").click();
  await host.page.keyboard.type("Print the word ready ten times.");
  const asked = candidate.page.getByTestId("question").locator(".view-lines");
  await expect(asked).toContainText(/Print.the.word.ready.ten.times/);

  // The candidate cannot reword it.
  await candidate.page.getByTestId("question").click();
  await candidate.page.keyboard.type("no");
  await expect(asked).not.toContainText("no");

  await pick(candidate.page, "Language", "JavaScript");
  await expect(candidate.page.getByTestId("editor")).toHaveAttribute("data-ready", "true");
  await candidate.page.getByTestId("editor").click();
  await candidate.page.keyboard.press("Control+End");
  await candidate.page.keyboard.type('console.log("ready ".repeat(10))');
  await candidate.page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(host.page.getByTestId("run-result")).toContainText("ready ready ready");
  await host.page.screenshot({ path: "tests/e2e/.shots/own-host.png" });
  await candidate.page.screenshot({ path: "tests/e2e/.shots/own-candidate.png" });

  await host.page.getByRole("tab", { name: "Design" }).click();
  // The old stage slides out before it goes.
  for (const { page } of [host, candidate]) await expect(page.getByTestId("question")).toHaveCount(1);
  await expect(host.page.getByTestId("board")).toHaveAttribute("data-ready", "true");
  await expect(host.page.getByTestId("question")).toHaveAttribute("data-ready", "true");
  await host.page.getByTestId("question").click();
  await host.page.keyboard.type("Design a parking app.");
  await expect(candidate.page.getByTestId("question").locator(".view-lines")).toContainText(/Design.a.parking.app/);
  await expect(candidate.page.getByTestId("board")).toHaveAttribute("data-ready", "true");
  await candidate.page.getByRole("button", { name: "All parts" }).click();
  await candidate.page.getByRole("button", { name: /^Microservices/ }).click();
  await candidate.page.getByRole("searchbox", { name: "Search parts" }).fill("circuit");
  await candidate.page.getByRole("button", { name: /^Circuit breaker/ }).click();
  await candidate.page.getByLabel("Add your own part").fill("Parking gate sensor");
  await candidate.page.getByRole("button", { name: "Add this part" }).click();
  await expect(candidate.page.getByLabel("Add your own part")).toHaveValue("");
  expect(await drawn(host.page)).toBeGreaterThan(0);
  await candidate.page.getByRole("searchbox", { name: "Search parts" }).fill("");
  await host.page.waitForTimeout(1500);
  await candidate.page.screenshot({ path: "tests/e2e/.shots/parts-candidate.png" });
  await host.page.screenshot({ path: "tests/e2e/.shots/parts-host.png" });
  await candidate.page.setViewportSize({ width: 390, height: 844 });
  await candidate.page.waitForTimeout(600);
  await candidate.page.screenshot({ path: "tests/e2e/.shots/parts-phone.png" });
  await candidate.page.getByRole("button", { name: /^Sharded database/ }).click();
  await expect(candidate.page.getByRole("searchbox", { name: "Search parts" })).toHaveCount(0);

  // Afterwards, the review shows the question next to the answer.
  await host.page.getByRole("button", { name: "End", exact: true }).click();
  await host.page.getByRole("button", { name: "End interview" }).click();
  await host.page.waitForURL(/\/review\//);
  await expect(host.page.getByRole("tab", { name: "Question: Your own question" })).toBeVisible();
  await host.page.getByRole("tab", { name: "Question: Your own question" }).click();
  await expect(host.page.locator(".view-lines")).toContainText(/Print.the.word.ready/);
  expect([...host.problems, ...candidate.problems]).toEqual([]);
});

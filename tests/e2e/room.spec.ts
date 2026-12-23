import { expect, type Page, test } from "@playwright/test";
import { localParts, openAs, USERS } from "./users";

const SOLUTION = [
  "function twoSum(nums, target) {",
  "const seen = new Map();",
  "for (let i = 0; i < nums.length; i++) {",
  "if (seen.has(target - nums[i])) return [seen.get(target - nums[i]), i];",
  "seen.set(nums[i], i);",
].join("\n");

const editorText = (page: Page) =>
  page.locator(".monaco-editor .view-lines").first().innerText().then((t) => t.replace(/\u00a0/g, " "));

async function schedule(host: Page, title: string) {
  await host.goto("/schedule");
  const when = localParts(5);
  await host.getByLabel("Title").fill(title);
  await host.getByLabel("Candidate email").fill(USERS.candidate.email);
  await host.getByLabel("Date", { exact: true }).fill(when.date);
  await host.getByLabel("Start", { exact: true }).fill(when.time);
  await host.getByRole("button", { name: "Book interview" }).click();
  const row = host.getByRole("listitem").filter({ hasText: title });
  await expect(row).toBeVisible();
  const href = await row.getByRole("link", { name: "Join" }).getAttribute("href");
  return href!;
}

test("a full interview, from booking to decision", async ({ browser }) => {
  test.setTimeout(170_000);
  const title = `Full round ${Date.now()}`;
  const host = await openAs(browser, "host");
  const candidate = await openAs(browser, "candidate");
  const stranger = await openAs(browser, "stranger");
  const cdnFonts: string[] = [];
  host.page.on("requestfinished", (r) => r.url().includes("esm.sh") && cdnFonts.push(r.url()));
  const path = await schedule(host.page, title);

  await test.step("the candidate finds it on their home page", async () => {
    await candidate.page.goto("/home");
    await expect(candidate.page.getByRole("listitem").filter({ hasText: title }).getByRole("link", { name: "Join" })).toBeVisible();
  });

  await test.step("someone else is turned away", async () => {
    await stranger.page.goto(path);
    await expect(stranger.page.getByRole("heading", { name: "You are not on this interview" })).toBeVisible();
  });

  await test.step("both join with video", async () => {
    await Promise.all(
      [host.page, candidate.page].map(async (page) => {
        await page.goto(path);
        await page.getByRole("button", { name: "Join the room" }).click({ timeout: 40_000 });
        await expect(page.getByTestId("editor")).toHaveAttribute("data-ready", "true", { timeout: 40_000 });
      })
    );
    for (const { page } of [host, candidate]) await expect(page.getByTestId("video-tile")).toHaveCount(2, { timeout: 40_000 });
    await expect(host.page.getByTestId("people")).toContainText("Casey Candidate");
    await expect(candidate.page.getByTestId("people")).toContainText("Hana Host");
  });

  await test.step("the candidate gets no interviewer controls", async () => {
    for (const name of ["End", "Notes and feedback", "Record this interview", "Start timer"]) {
      await expect(candidate.page.getByRole("button", { name, exact: true })).toHaveCount(0);
      await expect(host.page.getByRole("button", { name, exact: true })).toHaveCount(1);
    }
  });

  await test.step("typing on each side reaches the other", async () => {
    await candidate.page.locator(".monaco-editor .view-lines").first().click();
    await candidate.page.keyboard.press("Control+A");
    await candidate.page.keyboard.press("Delete");
    // Pasting avoids the editor adding its own brackets while a test types.
    await candidate.page.evaluate((text) => navigator.clipboard.writeText(text), `${SOLUTION}\n}\n}\n`);
    await candidate.page.keyboard.press("Control+V");
    await expect.poll(() => editorText(host.page)).toContain("seen.set(nums[i], i);");

    await host.page.locator(".monaco-editor .view-lines").first().click();
    await host.page.keyboard.press("Control+End");
    await host.page.keyboard.type("// hello from the host");
    await expect.poll(() => editorText(candidate.page)).toContain("// hello from the host");
    await expect(candidate.page.locator("[class*=yRemoteSelectionHead-]").first()).toBeAttached();
  });

  await test.step("a run shows its results to both", async () => {
    await candidate.page.getByRole("button", { name: "Run", exact: true }).click();
    for (const { page } of [host, candidate]) {
      await expect(page.getByTestId("run-result")).toContainText("4 of 4 tests pass");
      await expect(page.getByTestId("run-result")).toContainText("run by Casey Candidate");
    }
  });

  await test.step("the timer runs for both", async () => {
    await host.page.getByRole("button", { name: "Start timer" }).click();
    await expect(candidate.page.getByRole("timer")).toBeVisible();
    await host.page.getByRole("button", { name: "Pause timer" }).click();
  });

  await test.step("the board is shared", async () => {
    await host.page.getByRole("tab", { name: "Design" }).click();
    for (const { page } of [host, candidate]) await expect(page.getByTestId("board")).toHaveAttribute("data-ready", "true");
    await candidate.page.getByRole("button", { name: "Database" }).click();
    await host.page.getByRole("button", { name: "Queue" }).click();
    // Excalidraw paints to a canvas, so compare how much of each canvas is drawn on.
    const inked = (page: Page) =>
      page.locator("canvas.excalidraw__canvas.static").evaluate((canvas: HTMLCanvasElement) => {
        const { data } = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height);
        const base = data.slice(0, 3).join();
        let count = 0;
        for (let i = 0; i < data.length; i += 4) if (data.slice(i, i + 3).join() !== base) count++;
        return count;
      });
    await expect.poll(async () => {
      const [a, b] = await Promise.all([inked(host.page), inked(candidate.page)]);
      return a > 1500 && b > 1500 && Math.abs(a - b) / a < 0.35;
    }, { timeout: 20_000 }).toBe(true);
    await host.page.screenshot({ path: "tests/e2e/.shots/room-design.png" });
  });

  await test.step("returning to code keeps the work", async () => {
    await host.page.getByRole("tab", { name: "Code" }).click();
    await expect.poll(() => editorText(candidate.page)).toContain("hello from the host");
    await host.page.getByRole("button", { name: "Notes and feedback" }).click();
    await host.page.getByLabel("Private notes").fill("Strong on maps");
    await expect(host.page.getByText("Saved, only you can read these")).toBeVisible();
    await host.page.screenshot({ path: "tests/e2e/.shots/room-code.png" });
    await candidate.page.screenshot({ path: "tests/e2e/.shots/room-candidate.png" });
  });

  await test.step("a refresh loses nothing", async () => {
    await candidate.page.reload();
    await candidate.page.getByRole("button", { name: "Join the room" }).click({ timeout: 40_000 });
    await expect.poll(() => editorText(candidate.page), { timeout: 30_000 }).toContain("hello from the host");
  });

  await test.step("ending moves both to the review", async () => {
    await host.page.getByRole("button", { name: "End", exact: true }).click();
    await host.page.getByRole("button", { name: "End interview" }).click();
    for (const { page } of [host, candidate]) await page.waitForURL(/\/review\//, { timeout: 30_000 });
    await expect.poll(() => editorText(candidate.page), { timeout: 30_000 }).toContain("hello from the host");
    await expect(candidate.page.getByRole("heading", { name: "Feedback" })).toHaveCount(0);
    await expect(host.page.getByLabel("Private notes")).toHaveValue("Strong on maps");
  });

  await test.step("the host leaves feedback and decides, unseen by the candidate", async () => {
    await host.page.getByRole("radio", { name: /Strong yes/ }).click();
    await host.page.getByLabel("Feedback", { exact: true }).fill("Clear thinker");
    await host.page.getByRole("button", { name: "Save feedback" }).click();
    await expect(host.page.getByText("Clear thinker")).toBeVisible();
    await host.page.getByRole("button", { name: "Pass", exact: true }).click();
    await expect(host.page.getByText("Passed", { exact: true })).toBeVisible();
    await expect(candidate.page.getByText("Done", { exact: true })).toBeVisible();
    await host.page.screenshot({ path: "tests/e2e/.shots/review.png", fullPage: true });
  });

  expect(cdnFonts, "board fonts come from this site").toEqual([]);
  const real = [...host.problems, ...candidate.problems].filter((p) => !/Failed to load resource.*(404|400)/.test(p));
  expect(real).toEqual([]);
});

test("an instant room, its invite link, and cancelling", async ({ browser }) => {
  const host = await openAs(browser, "host");
  const candidate = await openAs(browser, "candidate");
  await host.page.goto("/home");
  await host.page.getByRole("button", { name: "Start a room now" }).click();
  await host.page.waitForURL(/\/meeting\//);
  await host.page.getByRole("button", { name: "Copy invite link" }).click();
  const link = await host.page.evaluate(() => navigator.clipboard.readText());
  expect(link).toMatch(/\/invite\/[0-9a-f]{64}$/);

  await candidate.page.goto("/home");
  await candidate.page.getByLabel("Have a link?").fill("not a link");
  await candidate.page.getByRole("button", { name: "Join", exact: true }).click();
  await expect(candidate.page.getByText("That does not look like a CodeSync link.")).toBeVisible();
  await candidate.page.getByLabel("Have a link?").fill(`${link}/?from=mail`);
  await candidate.page.getByRole("button", { name: "Join", exact: true }).click();
  await candidate.page.getByRole("button", { name: "Accept invitation" }).click();
  await candidate.page.waitForURL(/\/meeting\//);
  await expect(host.page.getByText("Casey Candidate")).toBeVisible();

  const stranger = await openAs(browser, "stranger");
  await stranger.page.goto(link);
  await stranger.page.getByRole("button", { name: "Accept invitation" }).click();
  await expect(stranger.page.getByText(/already been used/)).toBeVisible();

  // Close it from the list, and see the candidate's lobby react.
  const id = host.page.url().split("/").pop()!;
  await host.page.goto("/home");
  const row = host.page.getByRole("listitem").filter({ has: host.page.locator(`a[href="/meeting/${id}"]`) }).last();
  await row.getByRole("button", { name: /^More for/ }).click();
  await host.page.getByRole("menuitem", { name: "Cancel interview" }).click();
  await host.page.getByRole("button", { name: "Cancel interview" }).click();
  await expect(candidate.page.getByRole("heading", { name: "This interview was cancelled" })).toBeVisible();
});

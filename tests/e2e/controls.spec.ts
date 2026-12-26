import { CODING_QUESTIONS, DESIGN_PROMPTS } from "../../src/constants";
import { expect, type Page, test } from "@playwright/test";
import { localParts, openAs, USERS } from "./users";

async function book(host: Page, title: string) {
  await host.goto("/schedule");
  const when = localParts(5);
  await host.getByLabel("Title").fill(title);
  await host.getByLabel("Candidate email").fill(USERS.candidate.email);
  await host.getByLabel("Date", { exact: true }).fill(when.date);
  await host.getByLabel("Start", { exact: true }).fill(when.time);
  await host.getByRole("button", { name: "Book interview" }).click();
  const row = host.getByRole("listitem").filter({ hasText: title });
  await expect(row).toBeVisible();
  return (await row.getByRole("link", { name: "Join" }).getAttribute("href"))!;
}

async function pick(page: Page, label: string, option: string | RegExp) {
  await page.getByRole("combobox", { name: label }).click();
  await page.getByRole("option", { name: option, exact: true }).click();
}

const join = async (page: Page, path: string) => {
  await page.goto(path);
  await page.getByRole("button", { name: "Join the room" }).click({ timeout: 40_000 });
  await expect(page.getByTestId("editor")).toHaveAttribute("data-ready", "true", { timeout: 40_000 });
};

test("editing an interview, then marking it done", async ({ browser }) => {
  const title = `Edit me ${Date.now()}`;
  const { page } = await openAs(browser, "host");
  await book(page, title);

  // A blank title is refused.
  await page.goto("/schedule");
  await page.getByLabel("Title").fill("   ");
  await page.getByLabel("Candidate email").fill(USERS.candidate.email);
  await page.getByRole("button", { name: "Book interview" }).click();
  await expect(page.getByText(/title/i).filter({ hasText: /need|required|enter|add/i }).first()).toBeVisible();

  await page.goto("/home");
  const row = (text: string) => page.getByRole("listitem").filter({ hasText: text });
  await row(title).getByRole("button", { name: /^More for/ }).click();
  await page.getByRole("menuitem", { name: "Edit or reschedule" }).click();
  const dialog = page.getByRole("dialog");
  const later = localParts(26 * 60);
  await dialog.getByLabel("Title").fill(`${title} moved`);
  await dialog.getByLabel("Date", { exact: true }).fill(later.date);
  await dialog.getByLabel("Start", { exact: true }).fill(later.time);
  await dialog.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Interview updated")).toBeVisible();
  await expect(row(`${title} moved`).getByRole("link", { name: "Open lobby" })).toBeVisible();

  await row(title).getByRole("button", { name: /^More for/ }).click();
  await page.getByRole("menuitem", { name: "Mark as done" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Mark as done" }).click();
  await expect(page.getByText("Interview closed")).toBeVisible();
  await page.goto("/dashboard");
  await expect(row(`${title} moved`).getByRole("link", { name: "Review" })).toBeVisible();
});

test("extending and withdrawing an assignment", async ({ browser }) => {
  const title = `Withdraw me ${Date.now()}`;
  const host = await openAs(browser, "host");
  const candidate = await openAs(browser, "candidate");
  await host.page.goto("/assignments/new");
  await host.page.getByRole("button", { name: /Log summary/ }).click();
  await host.page.getByLabel("Title").fill(title);
  await host.page.getByLabel("Candidate email").fill(USERS.candidate.email);
  await host.page.getByRole("button", { name: "Send assignment" }).click();
  await host.page.waitForURL(/\/assignments\/(?!new)/);
  const path = new URL(host.page.url()).pathname;

  await candidate.page.goto(path);
  await expect(candidate.page.getByRole("button", { name: "Submit work" })).toBeVisible({ timeout: 30_000 });

  const later = localParts(20 * 24 * 60);
  const day = String(Number(later.date.slice(-2)));
  await host.page.getByLabel("Change the deadline").fill(`${later.date}T${later.time}`);
  await host.page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(host.page.getByText("Deadline changed")).toBeVisible();
  await expect(candidate.page.getByText(new RegExp(`Due .*\\b${day}\\b`))).toBeVisible();

  await host.page.getByRole("button", { name: "Withdraw assignment" }).click();
  await host.page.getByRole("dialog").getByRole("button", { name: "Withdraw assignment" }).click();
  await expect(host.page.getByText("Assignment withdrawn")).toBeVisible();
  await expect(candidate.page.getByRole("button", { name: "Submit work" })).toHaveCount(0);
});

test("every control in the room", async ({ browser }) => {
  test.setTimeout(110_000);
  const host = (await openAs(browser, "host")).page;
  const candidate = (await openAs(browser, "candidate")).page;
  // Lose the "recording started" message on its way to the candidate. They must still be told.
  let lost = 0;
  await candidate.routeWebSocket(/stream-io-api\.com/, (ws) => {
    ws.connectToServer().onMessage((message) => {
      if (String(message).includes('"call.recording_started"')) lost++;
      else ws.send(message);
    });
  });
  const path = await book(host, `Controls ${Date.now()}`);
  await Promise.all([join(host, path), join(candidate, path)]);
  for (const page of [host, candidate]) await expect(page.getByTestId("video-tile")).toHaveCount(2, { timeout: 40_000 });

  await test.step("question and language", async () => {
    await host.getByRole("button", { name: "Question", exact: true }).click();
    const chooser = host.getByRole("dialog", { name: "Choose a question" });
    await expect(chooser.getByRole("status")).toHaveText(`${CODING_QUESTIONS.length} to choose from`);
    await chooser.getByRole("button", { name: "Hard", exact: true }).click();
    await expect(chooser.getByRole("listitem").filter({ hasText: "Easy" })).toHaveCount(0);
    await chooser.getByRole("button", { name: "All", exact: true }).click();
    await chooser.getByRole("searchbox").fill("stacks paren");
    await chooser.getByRole("button", { name: /Valid Paren/ }).click();
    await expect(chooser).toHaveCount(0);
    await expect(candidate.getByRole("heading", { name: /Valid Paren/ })).toBeVisible();
    await host.getByRole("button", { name: "Question", exact: true }).click();
    // Its widely known name, which is not its title.
    await chooser.getByRole("searchbox").fill("invert binary");
    await chooser.getByRole("searchbox").press("Enter");
    await expect(candidate.getByRole("heading", { name: "Mirror a Tree" })).toBeVisible();
    await pick(host, "Language", "Java");
    await expect(candidate.getByText("Java can be edited here, but not run")).toBeVisible();
    await expect(candidate.getByRole("button", { name: "Run", exact: true })).toBeDisabled();
    await pick(candidate, "Language", "TypeScript");
    await expect(host.getByRole("combobox", { name: "Language" })).toContainText("TypeScript");
    await expect(host.getByTestId("editor")).toHaveAttribute("data-ready", "true");
    await host.getByRole("button", { name: "Run", exact: true }).click();
    await expect(candidate.getByTestId("run-result")).toContainText(/of \d+ tests pass/);
  });

  await test.step("timer", async () => {
    await pick(host, "Timer length", "45 min");
    await expect(host.getByRole("timer")).toContainText("45:00");
    await host.getByRole("button", { name: "Start timer" }).click();
    await expect(candidate.getByRole("timer")).toContainText("44:");
    await host.getByRole("button", { name: "Reset timer" }).click();
    await expect(candidate.getByRole("timer")).toHaveCount(0);
  });

  await test.step("microphone and camera", async () => {
    await candidate.getByRole("button", { name: "Turn microphone off" }).click();
    await expect(host.getByLabel("Muted")).toBeVisible();
    await candidate.getByRole("button", { name: "Turn microphone on" }).click();
    await expect(host.getByLabel("Muted")).toHaveCount(0);
    await candidate.getByRole("button", { name: "Turn camera off" }).click();
    await expect(host.getByTestId("video-tile").getByText("CC", { exact: true })).toBeVisible();
    await candidate.getByRole("button", { name: "Turn camera on" }).click();
    await expect(host.getByTestId("video-tile").getByText("CC", { exact: true })).toHaveCount(0);
  });

  await test.step("video position", async () => {
    const move = async (to: string) => {
      await host.getByRole("button", { name: "Video position" }).click();
      await host.getByRole("menuitem", { name: to }).click();
    };
    const top = async () => (await host.getByTestId("video-tile").first().boundingBox())!.y;
    await move("Video along the bottom");
    await expect.poll(top).toBeGreaterThan(600);
    await host.screenshot({ path: "tests/e2e/.shots/room-bottom.png" });
    await move("Hide video, keep sound");
    await expect(host.getByTestId("video-tile")).toHaveCount(0);
    await move("Video on the right");
    await expect.poll(top).toBeLessThan(200);
  });

  await test.step("screen share", async () => {
    await candidate.getByRole("button", { name: "Share your screen" }).click();
    await host.getByRole("button", { name: "Enlarge shared screen" }).click();
    await expect(host.getByRole("button", { name: "Shrink" })).toBeVisible();
    await host.getByRole("button", { name: "Shrink" }).click();
    await candidate.getByRole("button", { name: "Stop sharing your screen" }).click();
    await expect(host.getByRole("button", { name: "Enlarge shared screen" })).toHaveCount(0);
  });

  await test.step("recording", async () => {
    await host.getByRole("button", { name: "Record this interview" }).click();
    await expect(candidate.getByText("Recording", { exact: true })).toBeVisible({ timeout: 30_000 });
    expect(lost).toBeGreaterThan(0);
    await host.getByRole("button", { name: "Stop recording" }).click();
    await expect(candidate.getByText("Recording", { exact: true })).toHaveCount(0, { timeout: 30_000 });
  });

  await test.step("design prompt, with follow-ups only for the interviewer", async () => {
    await host.getByRole("tab", { name: "Design" }).click();
    await host.getByRole("button", { name: "Design prompt", exact: true }).click();
    const chooser = host.getByRole("dialog", { name: "Choose a design prompt" });
    await expect(chooser.getByRole("status")).toHaveText(`${DESIGN_PROMPTS.length} to choose from`);
    await chooser.getByRole("searchbox").fill("payment");
    await chooser.getByRole("searchbox").press("Enter");
    await expect(candidate.getByText("A customer is never charged twice")).toBeVisible();
    await expect(host.getByText("Follow-ups, only you see these")).toBeVisible();
    await expect(candidate.getByTestId("board")).toHaveAttribute("data-ready", "true");
    await expect(candidate.getByText("Follow-ups, only you see these")).toHaveCount(0);
    await host.screenshot({ path: "tests/e2e/.shots/room-prompt.png" });
  });

  await test.step("the room fits a phone", async () => {
    await candidate.setViewportSize({ width: 390, height: 844 });
    await candidate.waitForTimeout(800);
    await candidate.screenshot({ path: "tests/e2e/.shots/room-phone-design.png" });
    await host.getByRole("tab", { name: "Code" }).click();
    await expect(candidate.getByTestId("editor")).toHaveAttribute("data-ready", "true");
    await candidate.waitForTimeout(500);
    await candidate.screenshot({ path: "tests/e2e/.shots/room-phone-code.png" });
    for (const name of ["Leave", "Turn microphone off", "Video position"]) {
      const box = (await candidate.getByRole("button", { name }).boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(390);
    }
  });

  await test.step("leaving keeps the interview open", async () => {
    await candidate.getByRole("button", { name: "Leave" }).click();
    await candidate.waitForURL(/\/home/);
    await expect(host.getByTestId("people")).toContainText("Waiting for the candidate", { timeout: 40_000 });
  });
});

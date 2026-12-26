import { expect, type Page, test } from "@playwright/test";
import { openAs, type UserKey, watch } from "./users";

const PAGES: { path: string; heading: RegExp; user: UserKey }[] = [
  { path: "/home", heading: /Coming up/, user: "host" },
  { path: "/home", heading: /Coming up/, user: "candidate" },
  { path: "/schedule", heading: /Schedule an interview/, user: "host" },
  { path: "/dashboard", heading: /^Decisions/, user: "host" },
  { path: "/assignments", heading: /Assignments/, user: "host" },
  { path: "/assignments/new", heading: /Set an assignment/, user: "host" },
  { path: "/practice", heading: /^Practice/, user: "host" },
  { path: "/profile", heading: /^Hana/, user: "host" },
  { path: "/recordings", heading: /Recordings/, user: "host" },
];

/** Waits for videos or the empty message. The error screen has neither, so a crash fails here. */
async function recordingsLoaded(page: Page) {
  const videos = page.locator("main video");
  await expect(videos.first().or(page.getByText("No recordings", { exact: true }))).toBeVisible({ timeout: 45_000 });
  return videos;
}

for (const { path, heading, user } of PAGES) {
  test(`${path} as ${user}: both themes, phone and desktop`, async ({ browser }) => {
    const { page, problems } = await openAs(browser, user);
    await page.goto(path);
    await expect(page.getByRole("heading", { name: heading }).first()).toBeVisible({ timeout: 30_000 });
    if (path === "/recordings") await recordingsLoaded(page);
    const name = `${path.slice(1).replace("/", "-")}-${user}`;
    await page.screenshot({ path: `tests/e2e/.shots/${name}-dark.png` });
    await page.getByRole("button", { name: "Switch between light and dark" }).click();
    await page.screenshot({ path: `tests/e2e/.shots/${name}-light.png` });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: `tests/e2e/.shots/${name}-phone.png` });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(problems).toEqual([]);
  });
}

test("a recording plays for the host and is not listed for a stranger", async ({ browser }) => {
  const host = await openAs(browser, "host");
  await host.page.goto("/recordings");
  const videos = await recordingsLoaded(host.page);
  // A new database has none, and making one takes a real call. controls.spec.ts records one.
  test.skip((await videos.count()) === 0, "The host has no recordings to play");

  const video = videos.first();
  await video.evaluate((v: HTMLVideoElement) => {
    v.muted = true;
    return v.play();
  });
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(0.2);
  expect(host.problems).toEqual([]);

  const titles = await host.page.locator("main li h3").allInnerTexts();
  const stranger = await openAs(browser, "stranger");
  await stranger.page.goto("/recordings");
  await recordingsLoaded(stranger.page);
  const seen = await stranger.page.locator("main li h3").allInnerTexts();
  expect(seen.filter((title) => titles.includes(title))).toEqual([]);
  expect(stranger.problems).toEqual([]);
});

test("landing page", async ({ page }) => {
  const problems = watch(page);
  await page.goto("/");
  await expect(page.locator("canvas")).toBeVisible();
  await page.waitForTimeout(2500);
  await page.screenshot({ path: "tests/e2e/.shots/landing-1.png" });
  for (let i = 2; i <= 5; i++) {
    await page.mouse.wheel(0, 850);
    await page.waitForTimeout(i === 3 ? 5000 : 2200);
    await page.screenshot({ path: `tests/e2e/.shots/landing-${i}.png` });
  }
  await page.getByRole("button", { name: "Switch between light and dark" }).click();
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(1500);
  await page.screenshot({ path: "tests/e2e/.shots/landing-light.png" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: "tests/e2e/.shots/landing-phone.png" });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(problems).toEqual([]);
});

test("sign-in page and a candidate on an interviewer page", async ({ page, browser }) => {
  await page.goto("/sign-in");
  await expect(page.getByRole("button", { name: "Continue", exact: true })).toBeVisible({ timeout: 30_000 });
  await page.screenshot({ path: "tests/e2e/.shots/sign-in.png" });
  const candidate = await openAs(browser, "candidate");
  await candidate.page.goto("/schedule");
  await expect(candidate.page.getByText("This page is for interviewers")).toBeVisible();
});

test("a failed login request is tried again without a reload", async ({ browser }) => {
  const { page } = await openAs(browser, "host");
  let refused = 0;
  let loads = 0;
  page.on("domcontentloaded", () => loads++);
  const tokens = /\/tokens\/convex/;
  await page.route(tokens, (route) => {
    refused++;
    return route.fulfill({ status: 429, json: { errors: [{ code: "too_many_requests", message: "Too many requests" }] } });
  });
  await page.goto("/home");
  // More than one full round of asking has to fail, or this would pass without the retry.
  await expect.poll(() => refused, { timeout: 30_000 }).toBeGreaterThan(8);
  await expect(page.getByText("We are still trying.")).toBeVisible({ timeout: 30_000 });
  await page.unroute(tokens);
  await expect(page.getByRole("heading", { name: "Coming up" })).toBeVisible({ timeout: 40_000 });
  expect(loads).toBe(1);
});

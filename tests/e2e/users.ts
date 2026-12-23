import path from "node:path";
import type { Browser, Page } from "@playwright/test";

// "+clerk_test" addresses never receive real email.
export const USERS = {
  host: { email: "codesync-host+clerk_test@example.com", first: "Hana", last: "Host", role: "interviewer" },
  candidate: { email: "codesync-candidate+clerk_test@example.com", first: "Casey", last: "Candidate", role: "candidate" },
  stranger: { email: "codesync-stranger+clerk_test@example.com", first: "Sam", last: "Stranger", role: "interviewer" },
} as const;
export type UserKey = keyof typeof USERS;

export const stateFile = (key: UserKey) => path.join("tests/e2e/.auth", `${key}.json`);

/** Opens a page as one of the users and collects anything the browser complains about. */
export async function openAs(browser: Browser, key: UserKey, options: { width?: number; height?: number } = {}) {
  const context = await browser.newContext({
    storageState: stateFile(key),
    permissions: ["camera", "microphone", "clipboard-read", "clipboard-write"],
    viewport: { width: options.width ?? 1440, height: options.height ?? 900 },
  });
  const page = await context.newPage();
  return { page, problems: watch(page), context };
}

export function watch(page: Page) {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    // Chrome's notice about a dependency's old "unload" listener. Nothing is broken by it.
    if (/Permissions policy violation: unload/.test(message.text())) return;
    if (message.type() === "error") problems.push(`console: ${message.text()}`);
  });
  return problems;
}

/** datetime for a form, minutes from now, in local time */
export function localParts(minutesAhead: number) {
  const d = new Date(Date.now() + minutesAhead * 60_000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
  };
}

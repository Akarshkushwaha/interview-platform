import { StreamClient } from "@stream-io/node-sdk";
import { expect, test } from "@playwright/test";
import { openAs } from "./users";

test("signed-out visitors reach only the public pages", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Think out loud/ })).toBeVisible();
  for (const path of ["/home", "/dashboard", "/schedule", "/recordings", "/assignments", "/meeting/x", "/review/x"]) {
    await page.goto(path);
    await expect(page, path).toHaveURL(/\/sign-in/);
  }
});

test("Stream itself refuses someone who is not a member of the call", async () => {
  const key = process.env.NEXT_PUBLIC_STREAM_API_KEY!;
  const server = new StreamClient(key, process.env.STREAM_SECRET_KEY!, { timeout: 15_000 });
  const [member, outsider] = ["e2e-member", "e2e-outsider"];
  await server.upsertUsers([{ id: member }, { id: outsider }]);
  const id = crypto.randomUUID();
  await server.video.call("interview", id).getOrCreate({
    data: { created_by_id: member, members: [{ user_id: member, role: "call_member" }] },
  });

  // Ask Stream directly, the way someone bypassing the app would.
  const ask = (userId: string, path: string, method = "GET") =>
    fetch(`https://video.stream-io-api.com/api/v2/video/call/interview/${path}?api_key=${key}`, {
      method,
      headers: {
        Authorization: server.generateUserToken({ user_id: userId, iat: Math.floor(Date.now() / 1000) - 60 }),
        "stream-auth-type": "jwt",
        "Content-Type": "application/json",
      },
      body: method === "POST" ? JSON.stringify({ location: "FRA" }) : undefined,
    }).then((r) => r.status);

  expect(await ask(member, id)).toBe(200);
  expect(await ask(outsider, id)).toBe(403);
  expect(await ask(outsider, `${id}/join`, "POST")).toBe(403);
  expect(await ask(outsider, `${id}/recordings`)).toBe(403);
  expect(await ask(outsider, `${crypto.randomUUID()}/join`, "POST")).toBe(404);
});

test("the sandbox cannot reach the site, its storage, or other servers", async ({ browser }) => {
  const { page } = await openAs(browser, "host");
  await page.goto("/home");
  const run = (code: string, language = "javascript") =>
    page.evaluate(
      ({ code, language }) =>
        new Promise<{ status: string; output: string; error?: string }>((resolve) => {
          const frame = document.createElement("iframe");
          frame.setAttribute("sandbox", "allow-scripts");
          frame.src = "/sandbox/runner.html";
          const id = crypto.randomUUID();
          addEventListener("message", (e) => e.data?.id === id && e.data.type === "done" && resolve(e.data.result));
          frame.onload = () =>
            frame.contentWindow!.postMessage(
              { type: "run", job: { id, language, code, tests: [], compare: "return", unordered: false, timeoutMs: 2000 } },
              "*"
            );
          document.body.append(frame);
        }),
      { code, language }
    );

  expect((await run("console.log(self.origin)")).output).toBe("null");
  expect((await run("try { await fetch('https://example.com'); console.log('out') } catch { console.log('blocked') }")).output).toBe("blocked");
  expect((await run("try { await fetch('http://localhost:3000/home'); console.log('out') } catch { console.log('blocked') }")).output).toBe("blocked");
  expect((await run("while (true) {}")).status).toBe("timeout");
  const python = await run("print(sum(range(5)))", "python");
  expect(python).toMatchObject({ status: "ok", output: "10" });

  // Opened directly, the page still gets a throwaway origin.
  const response = await page.goto("/sandbox/runner.html");
  expect(response!.headers()["content-security-policy"]).toContain("sandbox allow-scripts");
  expect(await page.evaluate(() => self.origin)).toBe("null");
});

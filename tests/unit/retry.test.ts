import { expect, test, vi } from "vitest";
import { retryDelay, withRetries } from "../../src/lib/retry";

test("asks again after an error or an empty answer, and stops at the first real one", async () => {
  const ask = vi.fn<() => Promise<string | null>>();
  ask.mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(null).mockResolvedValue("token");
  expect(await withRetries(ask, 0)).toBe("token");
  expect(ask).toHaveBeenCalledTimes(3);
});

test("gives up after three tries", async () => {
  const ask = vi.fn(() => Promise.reject(new Error("offline")));
  expect(await withRetries(ask, 0)).toBeNull();
  expect(ask).toHaveBeenCalledTimes(3);
});

test("waits longer after each failure, but never more than 30 seconds", () => {
  expect([0, 1, 2, 5, 50].map(retryDelay)).toEqual([1000, 2000, 4000, 30_000, 30_000]);
});

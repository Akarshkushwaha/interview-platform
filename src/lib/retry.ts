/** How long to wait after this many failures: 1s, 2s, 4s and so on, up to 30s. */
export const retryDelay = (failures: number) => Math.min(1000 * 2 ** failures, 30_000);

/** Asks up to three times. Gives null if every try fails or comes back empty. */
export async function withRetries<T>(ask: () => Promise<T | null>, waitMs = 500): Promise<T | null> {
  for (let attempt = 1; ; attempt++) {
    const answer = await ask().catch(() => null);
    if (answer !== null || attempt === 3) return answer;
    await new Promise((resolve) => setTimeout(resolve, waitMs * attempt));
  }
}

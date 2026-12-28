const KEEP_MS = 15_000;
const TIMEOUT_MS = 5_000;

/**
 * Asks the database at most once every 15 seconds, however often the address
 * is opened, so nobody can load the database through it.
 */
export function createHealthCheck(ask: () => PromiseLike<unknown>, now: () => number = Date.now) {
  let askedAt = -Infinity;
  let answer: Promise<boolean> = Promise.resolve(false);

  return function check(): Promise<boolean> {
    if (now() - askedAt >= KEEP_MS) {
      askedAt = now();
      answer = answers(ask);
    }
    return answer;
  };
}

async function answers(ask: () => PromiseLike<unknown>): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const tooLate = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error('no answer in time')), TIMEOUT_MS);
    });
    await Promise.race([ask(), tooLate]);
    return true;
  } catch (error) {
    console.error('Health check failed', error);
    return false;
  } finally {
    clearTimeout(timer);
  }
}

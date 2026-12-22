// One check you write in tests/student/: a name and a function that receives a fresh context
// (the store under test and its fake API). Inside run, use expect as in any Vitest test.
// A failed expect means the check caught a problem.
export interface StudentCase<Ctx> {
  name: string;
  run: (ctx: Ctx) => void | Promise<void>;
}

const CHECK_TIMEOUT_MS = 1000;
const realSetTimeout = globalThis.setTimeout;

// Runs every check on its own fresh context and returns the names of the checks that failed.
// A check that does not finish within a second counts as failed: it waits for an answer nobody sends.
export async function failingCases<Ctx>(cases: StudentCase<Ctx>[], makeCtx: () => Ctx): Promise<string[]> {
  const failed: string[] = [];
  for (const check of cases) {
    try {
      await Promise.race([
        Promise.resolve().then(() => check.run(makeCtx())),
        new Promise((_, reject) => realSetTimeout(() => reject(new Error('timeout')), CHECK_TIMEOUT_MS)),
      ]);
    } catch {
      failed.push(check.name);
    }
  }
  return failed;
}

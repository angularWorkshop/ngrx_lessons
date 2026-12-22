import { makeContext } from './context';
import { cases } from './reviews.cases';

// Runs your checks from reviews.cases.ts against the real effects, one test per check.
describe('your checks on the real review effects', () => {
  if (cases.length === 0) it.todo('add checks to tests/student/reviews.cases.ts');
  for (const check of cases) {
    it(check.name, () => check.run(makeContext()));
  }
});

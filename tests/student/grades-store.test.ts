import { makeContext } from './context';
import { cases } from './grades-store.cases';

// Runs your checks from grades-store.cases.ts against the real store, one test per check.
describe('your checks on the real GradesStore', () => {
  if (cases.length === 0) it.todo('add checks to tests/student/grades-store.cases.ts');
  for (const check of cases) {
    it(check.name, () => check.run(makeContext()));
  }
});

import { makeContext } from './context';
import { cases } from './homework-store.cases';

// Runs your checks from homework-store.cases.ts against the real store, one test per check.
describe('your checks on the real HomeworkStore', () => {
  if (cases.length === 0) it.todo('add checks to tests/student/homework-store.cases.ts');
  for (const check of cases) {
    it(check.name, () => check.run(makeContext()));
  }
});

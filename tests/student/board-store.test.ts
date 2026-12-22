import { cases } from './board-store.cases';
import { makeContext } from './context';

// Runs your checks from board-store.cases.ts against the real store, one test per check.
describe('your checks on the real BoardStore', () => {
  if (cases.length === 0) it.todo('add checks to tests/student/board-store.cases.ts');
  for (const check of cases) {
    it(check.name, () => check.run(makeContext()));
  }
});

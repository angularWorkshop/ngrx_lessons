import { makeContext } from './context';
import { cases } from './webinars.cases';

// Runs your checks from webinars.cases.ts against the real reducer and selectors, one test per check.
describe('your checks on the real webinars feature', () => {
  if (cases.length === 0) it.todo('add checks to tests/student/webinars.cases.ts');
  for (const check of cases) {
    it(check.name, () => check.run(makeContext()));
  }
});

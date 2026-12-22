import type { Grade } from '../../src/grades-api';
import type { StudentCase } from '../student-case';
import type { GradesContext } from './context';

const signals: Grade = { lesson: 'Signals', score: 90 };
const services: Grade = { lesson: 'Services', score: 75 };

export const cases: StudentCase<GradesContext>[] = [
  {
    name: 'select(id) switches to loading and requests that student',
    run: ({ store, api }) => {
      void store.select(1);
      expect(store.status()).toBe('loading');
      expect(store.studentId()).toBe(1);
      expect(api.calls).toHaveLength(1);
      expect(api.call(0).studentId).toBe(1);
    },
  },
  {
    name: 'a response gives success, the grades and a rounded average',
    run: async ({ store, api }) => {
      void store.select(1);
      await api.call(0).resolve([signals, services]);
      expect(store.status()).toBe('success');
      expect(store.grades()).toEqual([signals, services]);
      expect(store.average()).toBe(83);
    },
  },
  // TODO: add checks for the rest of the behavior rules from the task.
  // Each check gets its own fresh { store, api }. They must pass on the real store
  // and catch every broken store in tests/unit/mutants/.
];

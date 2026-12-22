import { getState, patchState } from '@ngrx/signals';
import { unprotected } from '@ngrx/signals/testing';

import type { StudentCase } from '../student-case';
import type { HomeworkContext } from './context';
import { submission } from './fake-api';

const anna = submission(1, 'Anna Petrova', 90);
const boris = submission(2, 'Boris Kim', null);

export const cases: StudentCase<HomeworkContext>[] = [
  {
    name: 'openGroup sends a request for that group and turns loading on',
    run: ({ store, api }) => {
      store.openGroup(1);
      expect(api.requests).toHaveLength(1);
      expect(api.request(0).groupId).toBe(1);
      expect(store.groupId()).toBe(1);
      expect(store.loading()).toBe(true);
    },
  },
  {
    name: 'an answer fills submissions and turns loading off',
    run: ({ store, api }) => {
      store.openGroup(1);
      api.request(0).respond([anna, boris]);
      expect(store.submissions()).toEqual([anna, boris]);
      expect(store.loading()).toBe(false);
    },
  },
  // TODO: add checks for the rest of the behavior rules from the task.
  // Each check gets its own fresh { store, api }. They must pass on the real store
  // and catch every broken store in tests/unit/mutants/.
  // getState(store) and patchState(unprotected(store), { ... }) are imported above for you.
];

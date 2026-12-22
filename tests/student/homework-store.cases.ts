import { getState, patchState } from '@ngrx/signals';
import { unprotected } from '@ngrx/signals/testing';

import type { StudentCase } from '../student-case';
import type { HomeworkContext } from './context';
import { submission } from './fake-api';

const anna = submission(1, 'Anna Petrova', 90);
const boris = submission(2, 'Boris Kim', null);
const maria = submission(3, 'Maria Ivanova', 75);
const olga = submission(5, 'Olga Smirnova', 60);

export const cases: StudentCase<HomeworkContext>[] = [
  {
    name: 'starts empty: no group, no submissions, no loading, no requests',
    run: ({ store, api }) => {
      expect(getState(store)).toEqual({ groupId: null, submissions: [], loading: false, error: null });
      expect(store.averageScore()).toBeNull();
      expect(api.requests).toHaveLength(0);
    },
  },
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
  {
    name: 'opening another group clears the previous submissions at once',
    run: ({ store, api }) => {
      store.openGroup(1);
      api.request(0).respond([anna, boris]);
      store.openGroup(2);
      expect(getState(store)).toEqual({ groupId: 2, submissions: [], loading: true, error: null });
    },
  },
  {
    name: 'an error goes to error and turns loading off',
    run: ({ store, api }) => {
      store.openGroup(9);
      api.request(0).fail(new Error('Group 9 not found'));
      expect(store.error()).toBe('Group 9 not found');
      expect(store.loading()).toBe(false);
    },
  },
  {
    name: 'after an error the next group still loads',
    run: ({ store, api }) => {
      store.openGroup(9);
      api.request(0).fail(new Error('Group 9 not found'));
      store.openGroup(2);
      expect(api.requests).toHaveLength(2);
      expect(store.error()).toBeNull();
      api.request(1).respond([olga]);
      expect(store.submissions()).toEqual([olga]);
    },
  },
  {
    name: 'a late answer for the previous group changes nothing, its request is canceled',
    run: ({ store, api }) => {
      store.openGroup(1);
      store.openGroup(2);
      expect(api.request(0).canceled).toBe(true);
      api.request(1).respond([olga]);
      api.request(0).respond([anna, boris, maria]);
      expect(getState(store)).toEqual({ groupId: 2, submissions: [olga], loading: false, error: null });
    },
  },
  {
    name: 'uncheckedCount and averageScore look only at checked work',
    run: ({ store }) => {
      patchState(unprotected(store), { submissions: [anna, boris, maria] });
      expect(store.uncheckedCount()).toBe(1);
      expect(store.averageScore()).toBe(83);
      patchState(unprotected(store), { submissions: [boris] });
      expect(store.averageScore()).toBeNull();
    },
  },
];

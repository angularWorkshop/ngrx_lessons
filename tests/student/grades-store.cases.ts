import type { Grade } from '../../src/grades-api';
import type { StudentCase } from '../student-case';
import type { GradesContext } from './context';

const signals: Grade = { lesson: 'Signals', score: 90 };
const services: Grade = { lesson: 'Services', score: 75 };
const rxjs: Grade = { lesson: 'RxJS', score: 40 };

export const cases: StudentCase<GradesContext>[] = [
  {
    name: 'starts idle: no student, no grades, no average, no requests',
    run: ({ store, api }) => {
      expect(store.status()).toBe('idle');
      expect(store.studentId()).toBeNull();
      expect(store.grades()).toEqual([]);
      expect(store.average()).toBeNull();
      expect(api.calls).toHaveLength(0);
    },
  },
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
  {
    name: 'switching to another student clears the previous grades at once',
    run: async ({ store, api }) => {
      void store.select(1);
      await api.call(0).resolve([signals]);
      void store.select(2);
      expect(store.grades()).toEqual([]);
      expect(store.average()).toBeNull();
      expect(store.status()).toBe('loading');
    },
  },
  {
    name: 'a failed request ends in error with the message',
    run: async ({ store, api }) => {
      void store.select(9);
      await api.call(0).reject(new Error('Student 9 not found'));
      expect(store.status()).toBe('error');
      expect(store.error()).toBe('Student 9 not found');
    },
  },
  {
    name: 'retry after an error clears it and asks for the same student again',
    run: async ({ store, api }) => {
      void store.select(2);
      await api.call(0).reject(new Error('Server unavailable'));
      void store.retry();
      expect(store.error()).toBeNull();
      expect(store.status()).toBe('loading');
      expect(api.call(1).studentId).toBe(2);
      await api.call(1).resolve([rxjs]);
      expect(store.grades()).toEqual([rxjs]);
    },
  },
  {
    name: 'retry without an error sends nothing',
    run: async ({ store, api }) => {
      void store.retry();
      void store.select(1);
      await api.call(0).resolve([signals]);
      void store.retry();
      expect(api.calls).toHaveLength(1);
      expect(store.status()).toBe('success');
    },
  },
  {
    name: 'a late response for the previous student does not overwrite the current one',
    run: async ({ store, api }) => {
      void store.select(1);
      void store.select(2);
      await api.call(1).resolve([rxjs]);
      await api.call(0).resolve([signals, services]);
      expect(store.studentId()).toBe(2);
      expect(store.grades()).toEqual([rxjs]);
    },
  },
  {
    name: 'a late error for the previous student does not replace the current success',
    run: async ({ store, api }) => {
      void store.select(9);
      void store.select(2);
      await api.call(1).resolve([rxjs]);
      await api.call(0).reject(new Error('Student 9 not found'));
      expect(store.status()).toBe('success');
      expect(store.error()).toBeNull();
    },
  },
];

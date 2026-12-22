import type { StudentCase } from '../student-case';
import type { BoardContext } from './context';
import { webTasks } from './fake-api';

const titles = (tasks: { title: string }[]) => tasks.map((task) => task.title);

export const cases: StudentCase<BoardContext>[] = [
  {
    name: 'open sends one request for that board and turns loading on',
    run: ({ store, api }) => {
      void store.open('web');
      expect(store.boardId()).toBe('web');
      expect(store.loading()).toBe(true);
      expect(api.loads).toHaveLength(1);
      expect(api.loadCall(0).boardId).toBe('web');
    },
  },
  {
    name: 'the answer shows the tasks and turns loading off',
    run: async ({ store, api }) => {
      void store.open('web');
      await api.loadCall(0).resolve(webTasks());
      expect(titles(store.tasks())).toEqual(titles(webTasks()));
      expect(store.loading()).toBe(false);
    },
  },
  // TODO: add checks for the rest of the behavior rules from the task.
  // Each check gets its own fresh { store, api }. They must pass on the real store
  // and catch every broken store in tests/unit/mutants/.
];

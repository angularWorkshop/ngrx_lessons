import type { StudentCase } from '../student-case';
import type { BoardContext } from './context';
import { mobileTasks, statusOf, webTasks } from './fake-api';

const titles = (tasks: { title: string }[]) => tasks.map((task) => task.title);

async function webOpened({ store, api }: BoardContext): Promise<void> {
  void store.open('web');
  await api.loadCall(0).resolve(webTasks());
}

export const cases: StudentCase<BoardContext>[] = [
  {
    name: 'starts empty: no board, no tasks, no requests',
    run: ({ store, api }) => {
      expect(store.boardId()).toBeNull();
      expect(store.tasks()).toEqual([]);
      expect(store.loading()).toBe(false);
      expect(store.saving()).toEqual([]);
      expect(store.error()).toBeNull();
      expect(api.loads).toHaveLength(0);
    },
  },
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
    run: async (ctx) => {
      await webOpened(ctx);
      expect(titles(ctx.store.tasks())).toEqual(titles(webTasks()));
      expect(ctx.store.loading()).toBe(false);
    },
  },
  {
    name: 'a board from the cache opens without a request and without loading',
    run: async (ctx) => {
      const { store, api } = ctx;
      await webOpened(ctx);
      void store.open('mobile');
      await api.loadCall(1).resolve(mobileTasks());
      void store.open('web');
      expect(api.loads).toHaveLength(2);
      expect(store.loading()).toBe(false);
      expect(titles(store.tasks())).toEqual(titles(webTasks()));
    },
  },
  {
    name: 'opening a board that is still loading sends no second request',
    run: ({ store, api }) => {
      void store.open('web');
      void store.open('web');
      expect(api.loads).toHaveLength(1);
    },
  },
  {
    name: 'refresh loads the open board again',
    run: async (ctx) => {
      const { store, api } = ctx;
      await webOpened(ctx);
      void store.refresh();
      expect(api.loads).toHaveLength(2);
      expect(api.loadCall(1).boardId).toBe('web');
      expect(store.loading()).toBe(true);
      await api.loadCall(1).resolve(webTasks().slice(0, 1));
      expect(titles(store.tasks())).toEqual(['Fix login redirect']);
    },
  },
  {
    name: 'a late answer of a left board goes to its cache and does not change the screen',
    run: async ({ store, api }) => {
      void store.open('web');
      void store.open('mobile');
      await api.loadCall(1).resolve(mobileTasks());
      await api.loadCall(0).resolve(webTasks());
      expect(titles(store.tasks())).toEqual(titles(mobileTasks()));
      expect(store.loading()).toBe(false);
      void store.open('web');
      expect(api.loads).toHaveLength(2);
      expect(titles(store.tasks())).toEqual(titles(webTasks()));
    },
  },
  {
    name: 'a load error of the open board is shown, an error of a left board is not',
    run: async ({ store, api }) => {
      void store.open('web');
      void store.open('mobile');
      await api.loadCall(0).reject(new Error('Timeout'));
      expect(store.error()).toBeNull();
      await api.loadCall(1).reject(new Error('Server unavailable'));
      expect(store.error()).toBe('Could not load board: Server unavailable');
      expect(store.loading()).toBe(false);
    },
  },
  {
    name: 'move changes the status at once, marks the task as saving, then takes the server version',
    run: async (ctx) => {
      const { store, api } = ctx;
      await webOpened(ctx);
      void store.move(1, 'done');
      expect(statusOf(store.tasks(), 1)).toBe('done');
      expect(store.saving()).toEqual([1]);
      expect(api.moveCall(0).taskId).toBe(1);
      expect(api.moveCall(0).status).toBe('done');
      await api.moveCall(0).resolve({ id: 1, boardId: 'web', title: 'Fix login redirect!', status: 'done', assignee: 'ann' });
      expect(store.saving()).toEqual([]);
      expect(store.tasks()[0]?.title).toBe('Fix login redirect!');
    },
  },
  {
    name: 'a failed move rolls back only that task and shows the error',
    run: async (ctx) => {
      const { store, api } = ctx;
      await webOpened(ctx);
      void store.move(1, 'done');
      void store.move(3, 'doing');
      await api.moveCall(1).resolve({ id: 3, boardId: 'web', title: 'Search API', status: 'doing', assignee: 'max' });
      await api.moveCall(0).reject(new Error('Server unavailable'));
      expect(statusOf(store.tasks(), 1)).toBe('todo');
      expect(statusOf(store.tasks(), 3)).toBe('doing');
      expect(store.error()).toBe('Could not move "Fix login redirect": Server unavailable');
      expect(store.saving()).toEqual([]);
    },
  },
  {
    name: 'a move that fails after the user left the board rolls back there and shows no error',
    run: async (ctx) => {
      const { store, api } = ctx;
      await webOpened(ctx);
      void store.move(1, 'done');
      void store.open('mobile');
      await api.loadCall(1).resolve(mobileTasks());
      await api.moveCall(0).reject(new Error('Server unavailable'));
      expect(store.error()).toBeNull();
      expect(titles(store.tasks())).toEqual(titles(mobileTasks()));
      void store.open('web');
      expect(statusOf(store.tasks(), 1)).toBe('todo');
    },
  },
];

import { TestBed } from '@angular/core/testing';
import { patchState } from '@ngrx/signals';
import { setAllEntities } from '@ngrx/signals/entities';
import { unprotected } from '@ngrx/signals/testing';

import { TaskListComponent } from '../../src/task-list.component';
import { TasksApi, type Task } from '../../src/tasks-api';
import { TasksStore } from '../../src/tasks-store';

const seed: Task[] = [
  { id: 1, title: 'Record lesson 4', done: false },
  { id: 2, title: 'Review quiz answers', done: true },
  { id: 3, title: 'Write the homework', done: false },
];

function setup(tasks: Task[] = seed) {
  const api = { list: vi.fn(async () => tasks) };
  TestBed.configureTestingModule({ providers: [{ provide: TasksApi, useValue: api }] });
  const store = TestBed.inject(TasksStore);
  patchState(unprotected(store), setAllEntities(tasks));
  return { api, store };
}

const titles = (tasks: Task[]) => tasks.map((task) => task.title);

describe('TasksStore: entities', () => {
  it('starts empty: no ids, no entityMap, no entities', () => {
    TestBed.configureTestingModule({ providers: [{ provide: TasksApi, useValue: { list: async () => [] } }] });
    const store = TestBed.inject(TasksStore);
    expect(store.ids()).toEqual([]);
    expect(store.entityMap()).toEqual({});
    expect(store.entities()).toEqual([]);
  });

  it('load puts the tasks from the API into ids and entityMap in the API order', async () => {
    const api = { list: vi.fn(async () => seed) };
    TestBed.configureTestingModule({ providers: [{ provide: TasksApi, useValue: api }] });
    const store = TestBed.inject(TasksStore);
    await store.load();
    expect(api.list).toHaveBeenCalledTimes(1);
    expect(store.ids()).toEqual([1, 2, 3]);
    expect(store.entityMap()[2]).toEqual({ id: 2, title: 'Review quiz answers', done: true });
    expect(titles(store.entities())).toEqual(['Record lesson 4', 'Review quiz answers', 'Write the homework']);
  });

  it('add appends a trimmed open task with the next id; an empty title changes nothing', () => {
    const { store } = setup();
    const ids = store.ids();
    store.add('   ');
    expect(store.ids()).toBe(ids);
    store.add('  Publish the course ');
    expect(store.entities().at(-1)).toEqual({ id: 4, title: 'Publish the course', done: false });
  });

  it('after a removal add still gets a new id and the task is not lost', () => {
    const { store } = setup();
    store.remove(1);
    store.add('Publish the course');
    expect(store.ids()).toEqual([2, 3, 4]);
    expect(titles(store.entities())).toEqual(['Review quiz answers', 'Write the homework', 'Publish the course']);
  });
});

describe('TasksStore: update and remove', () => {
  it('toggle replaces only that task: ids and other task objects keep their references', () => {
    const { store } = setup();
    const ids = store.ids();
    const before = store.entityMap();
    store.toggle(1);
    expect(store.entityMap()[1]).toEqual({ id: 1, title: 'Record lesson 4', done: true });
    expect(store.entityMap()[1]).not.toBe(before[1]);
    expect(before[1]?.done).toBe(false);
    expect(store.entityMap()[3]).toBe(before[3]);
    expect(store.ids()).toBe(ids);
  });

  it('rename changes the title, an unknown id changes nothing', () => {
    const { store } = setup();
    store.rename(3, ' Write homework 2 ');
    expect(store.entityMap()[3]?.title).toBe('Write homework 2');
    const map = store.entityMap();
    store.toggle(99);
    store.rename(99, 'Ghost');
    expect(store.entityMap()).toBe(map);
  });

  it('remove deletes the task from ids and entityMap', () => {
    const { store } = setup();
    store.remove(2);
    expect(store.ids()).toEqual([1, 3]);
    expect(store.entityMap()[2]).toBeUndefined();
    expect(titles(store.entities())).toEqual(['Record lesson 4', 'Write the homework']);
  });

  it('clearDone removes every done task', () => {
    const { store } = setup();
    store.toggle(3);
    store.clearDone();
    expect(store.ids()).toEqual([1]);
  });

  it('visibleTasks follows the filter, openCount counts open tasks', () => {
    const { store } = setup();
    expect(store.openCount()).toBe(2);
    store.setFilter('done');
    expect(titles(store.visibleTasks())).toEqual(['Review quiz answers']);
    store.setFilter('open');
    expect(titles(store.visibleTasks())).toEqual(['Record lesson 4', 'Write the homework']);
    store.toggle(1);
    expect(titles(store.visibleTasks())).toEqual(['Write the homework']);
    expect(store.openCount()).toBe(1);
  });
});

describe('TaskListComponent', () => {
  function render() {
    const ctx = setup();
    const fixture = TestBed.createComponent(TaskListComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const rows = () => [...el.querySelectorAll('[data-testid="task"]')] as HTMLElement[];
    const rowTitles = () => rows().map((row) => row.querySelector('span')?.textContent?.trim());
    return { ...ctx, fixture, el, rows, rowTitles };
  }

  it('Add adds a task from the input and clears it', () => {
    const { fixture, el, rowTitles } = render();
    const input = el.querySelector('input[aria-label="New task"]') as HTMLInputElement;
    input.value = 'Publish the course';
    (el.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    expect(rowTitles()).toEqual(['Record lesson 4', 'Review quiz answers', 'Write the homework', 'Publish the course']);
    expect(input.value).toBe('');
  });

  it('the checkbox toggles a task, Delete removes it, the open counter follows', () => {
    const { fixture, el, rows, rowTitles } = render();
    (rows()[0]?.querySelector('input[type="checkbox"]') as HTMLInputElement).click();
    fixture.detectChanges();
    expect(rows()[0]?.classList.contains('done')).toBe(true);
    expect(el.querySelector('[data-testid="open"]')?.textContent?.trim()).toBe('Open: 1');
    (rows()[1]?.querySelector('button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(rowTitles()).toEqual(['Record lesson 4', 'Write the homework']);
  });
});

import { computed } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import type { Lesson } from '../../src/lesson';
import { LessonListComponent } from '../../src/lesson-list.component';
import { LessonsApi } from '../../src/lessons-api';
import { LessonsStore } from '../../src/lessons-store';
import { ProgressHeaderComponent } from '../../src/progress-header.component';

const LESSONS: Lesson[] = [
  { id: 1, title: 'Where state lives', done: true },
  { id: 2, title: 'Signal service store', done: true },
  { id: 3, title: 'Request race', done: false },
  { id: 4, title: 'Optimistic update', done: false },
  { id: 5, title: 'SignalStore basics', done: false },
];

/** Fake LessonsApi: like a real server, every answer is made of new objects. */
class FakeLessonsApi implements Pick<LessonsApi, 'list'> {
  data: Lesson[] = LESSONS;
  calls = 0;

  list(): Promise<Lesson[]> {
    this.calls++;
    return Promise.resolve(this.data.map((lesson) => ({ ...lesson })));
  }
}

const renamed = (id: number, title: string): Lesson[] =>
  LESSONS.map((lesson) => (lesson.id === id ? { ...lesson, title } : lesson));

async function setup() {
  const api = new FakeLessonsApi();
  TestBed.configureTestingModule({ providers: [{ provide: LessonsApi, useValue: api }] });
  const store = TestBed.inject(LessonsStore);
  await store.load();
  return { api, store };
}

/** Counts how many times a reader of the signal had to recompute. */
function countReads<T>(read: () => T) {
  let runs = 0;
  const reader = computed(() => {
    runs++;
    return read();
  });
  return {
    get runs() {
      reader();
      return runs;
    },
  };
}

const ids = (lessons: Lesson[]) => lessons.map((lesson) => lesson.id);

describe('LessonsStore', () => {
  it('load() fills the lessons, visible shows all of them, progress counts the done ones', async () => {
    const { store } = await setup();
    expect(ids(store.lessons())).toEqual([1, 2, 3, 4, 5]);
    expect(ids(store.visible())).toEqual([1, 2, 3, 4, 5]);
    expect(store.progress()).toEqual({ done: 2, total: 5, percent: 40 });
  });

  it('visible is up to date right after setQuery and setFilter, without waiting for effects', async () => {
    const { store } = await setup();
    store.setQuery('  STORE ');
    expect(ids(store.visible())).toEqual([2, 5]);
    store.setFilter('todo');
    expect(ids(store.visible())).toEqual([5]);
    store.setQuery('');
    store.setFilter('done');
    expect(ids(store.visible())).toEqual([1, 2]);
  });

  it('toggle(id) replaces only that lesson object, the others keep their references', async () => {
    const { store } = await setup();
    const before = store.lessons();
    store.toggle(3);
    const after = store.lessons();
    expect(after[2]).toEqual({ id: 3, title: 'Request race', done: true });
    expect(after[2]).not.toBe(before[2]);
    expect([0, 1, 3, 4].map((i) => after[i] === before[i])).toEqual([true, true, true, true]);
    expect(ids(store.visible())).toEqual([1, 2, 3, 4, 5]);
    expect(store.progress()).toEqual({ done: 3, total: 5, percent: 60 });
  });

  it('a repeated load() with the same data keeps every lesson object', async () => {
    const { store } = await setup();
    const before = store.lessons();
    await store.load();
    expect(store.lessons().map((lesson, i) => lesson === before[i])).toEqual([true, true, true, true, true]);
  });

  it('a repeated load() with one renamed lesson replaces only that object', async () => {
    const { api, store } = await setup();
    const before = store.lessons();
    api.data = renamed(4, 'Optimistic update with rollback');
    await store.load();
    const after = store.lessons();
    expect(after[3]?.title).toBe('Optimistic update with rollback');
    expect(after.map((lesson, i) => lesson === before[i])).toEqual([true, true, true, false, true]);
  });

  it('progress does not notify its readers when done and total stay the same', async () => {
    const { api, store } = await setup();
    const header = countReads(() => store.progress());
    expect(header.runs).toBe(1);
    api.data = renamed(4, 'Optimistic update with rollback');
    await store.load();
    expect(header.runs).toBe(1);
    store.toggle(4);
    expect(header.runs).toBe(2);
    expect(store.progress()).toEqual({ done: 3, total: 5, percent: 60 });
  });

  it('typing in the search does not notify progress readers', async () => {
    const { store } = await setup();
    const header = countReads(() => store.progress());
    expect(header.runs).toBe(1);
    store.setQuery('sig');
    store.setQuery('signal');
    store.setFilter('todo');
    expect(header.runs).toBe(1);
  });
});

describe('LessonListComponent and ProgressHeaderComponent', () => {
  async function render() {
    const ctx = await setup();
    const list = TestBed.createComponent(LessonListComponent);
    const header = TestBed.createComponent(ProgressHeaderComponent);
    const refresh = () => {
      list.detectChanges();
      header.detectChanges();
    };
    refresh();
    const el = list.nativeElement as HTMLElement;
    const row = (id: number) => el.querySelector(`li[data-id="${id}"]`);
    const progress = () => (header.nativeElement as HTMLElement).querySelector('[data-testid="progress"]')?.textContent?.trim();
    return { ...ctx, el, row, progress, refresh };
  }

  it('renders the lessons, Done marks a lesson, the header follows', async () => {
    const { el, row, progress, refresh } = await render();
    expect(el.querySelectorAll('li')).toHaveLength(5);
    expect(progress()).toBe('Done: 2 of 5 (40%)');
    (row(3)?.querySelector('button') as HTMLButtonElement).click();
    refresh();
    expect(row(3)?.classList.contains('done')).toBe(true);
    expect(row(3)?.querySelector('button')?.textContent?.trim()).toBe('Undo');
    expect(progress()).toBe('Done: 3 of 5 (60%)');
  });

  it('typing in the search filters the list right away', async () => {
    const { el, refresh } = await render();
    const input = el.querySelector('input') as HTMLInputElement;
    input.value = 'race';
    input.dispatchEvent(new Event('input'));
    refresh();
    expect([...el.querySelectorAll('li span')].map((span) => span.textContent)).toEqual(['Request race']);
  });

  it('toggling a lesson keeps its <li> element and the elements of the other lessons', async () => {
    const { el, row, refresh } = await render();
    const before = [...el.querySelectorAll('li')];
    (row(3)?.querySelector('button') as HTMLButtonElement).click();
    refresh();
    expect([...el.querySelectorAll('li')].map((li, i) => li === before[i])).toEqual([true, true, true, true, true]);
  });

  it('a renamed lesson after load() updates the text in the same <li>', async () => {
    const { api, store, row, refresh } = await render();
    const before = row(4);
    api.data = renamed(4, 'Optimistic update with rollback');
    await store.load();
    refresh();
    expect(row(4)).toBe(before);
    expect(row(4)?.querySelector('span')?.textContent).toBe('Optimistic update with rollback');
  });
});

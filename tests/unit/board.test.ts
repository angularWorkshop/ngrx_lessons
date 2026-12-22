import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { appRouter } from '../../src/app.routes';
import { BoardPageComponent } from '../../src/board-page.component';
import { BoardStore } from '../../src/board-store';
import { TasksApi } from '../../src/tasks-api';
import type { Task } from '../../src/task';
import { FakeTasksApi, MOBILE, WEB, copy, flush, nth } from './fake-api';

function setup() {
  const api = new FakeTasksApi();
  TestBed.configureTestingModule({ providers: [appRouter, { provide: TasksApi, useValue: api }] });
  return { api, store: TestBed.inject(BoardStore) };
}

const titles = (tasks: Task[]) => tasks.map((task) => task.title);
const statusOf = (tasks: Task[], id: number) => tasks.find((task) => task.id === id)?.status;

async function opened() {
  const ctx = setup();
  void ctx.store.open('web');
  await nth(ctx.api.lists, 0).resolve(copy(WEB));
  return ctx;
}

describe('BoardStore: loading and cache', () => {
  it('open(boardId) shows loading, then the tasks of that board', async () => {
    const { api, store } = setup();
    void store.open('web');
    expect(store.boardId()).toBe('web');
    expect(store.loading()).toBe(true);
    expect(nth(api.lists, 0).args).toEqual(['web']);
    await nth(api.lists, 0).resolve(copy(WEB));
    expect(store.loading()).toBe(false);
    expect(titles(store.tasks())).toEqual(titles(WEB));
  });

  it('a board from the cache opens without a request; refresh() loads it again', async () => {
    const { api, store } = await opened();
    void store.open('mobile');
    await nth(api.lists, 1).resolve(copy(MOBILE));
    void store.open('web');
    expect(api.lists).toHaveLength(2);
    expect(store.loading()).toBe(false);
    expect(titles(store.tasks())).toEqual(titles(WEB));
    void store.refresh();
    expect(nth(api.lists, 2).args).toEqual(['web']);
    expect(store.loading()).toBe(true);
    await nth(api.lists, 2).resolve(copy(WEB).slice(0, 2));
    expect(store.tasks()).toHaveLength(2);
  });

  it('opening a board that is still loading sends no second request', () => {
    const { api, store } = setup();
    void store.open('web');
    void store.open('web');
    expect(api.lists).toHaveLength(1);
  });

  it('a late answer of the board the user left fills its own cache and does not change the screen', async () => {
    const { api, store } = setup();
    void store.open('web');
    void store.open('mobile');
    await nth(api.lists, 1).resolve(copy(MOBILE));
    await nth(api.lists, 0).resolve(copy(WEB));
    expect(titles(store.tasks())).toEqual(titles(MOBILE));
    expect(store.loading()).toBe(false);
    void store.open('web');
    expect(api.lists).toHaveLength(2);
    expect(titles(store.tasks())).toEqual(titles(WEB));
  });

  it('a load error of the current board goes to error, an error of a board the user left does not', async () => {
    const { api, store } = setup();
    void store.open('web');
    void store.open('mobile');
    await nth(api.lists, 0).reject(new Error('Timeout'));
    expect(store.error()).toBeNull();
    expect(store.loading()).toBe(true);
    await nth(api.lists, 1).reject(new Error('Server unavailable'));
    expect(store.error()).toBe('Could not load board: Server unavailable');
    expect(store.loading()).toBe(false);
  });
});

describe('BoardStore: optimistic move', () => {
  it('move() changes the status at once, marks the task as saving, then takes the server version', async () => {
    const { api, store } = await opened();
    void store.move(1, 'doing');
    expect(statusOf(store.tasks(), 1)).toBe('doing');
    expect(store.saving()).toEqual([1]);
    expect(nth(api.moves, 0).args).toEqual([1, 'doing']);
    await nth(api.moves, 0).resolve({ id: 1, boardId: 'web', title: 'Fix login redirect (v2)', status: 'doing', assignee: 'ann' });
    expect(store.saving()).toEqual([]);
    expect(store.tasks()[0]?.title).toBe('Fix login redirect (v2)');
  });

  it('a failed move rolls back only that task and shows the error; another move keeps its status', async () => {
    const { api, store } = await opened();
    void store.move(1, 'done');
    void store.move(3, 'doing');
    await nth(api.moves, 0).reject(new Error('Server unavailable'));
    expect(statusOf(store.tasks(), 1)).toBe('todo');
    expect(statusOf(store.tasks(), 3)).toBe('doing');
    expect(store.error()).toBe('Could not move "Fix login redirect": Server unavailable');
    expect(store.saving()).toEqual([3]);
  });

  it('a move that fails after the user switched boards rolls back on its own board and shows no error', async () => {
    const { api, store } = await opened();
    void store.move(1, 'done');
    void store.open('mobile');
    await nth(api.lists, 1).resolve(copy(MOBILE));
    await nth(api.moves, 0).reject(new Error('Server unavailable'));
    expect(store.error()).toBeNull();
    expect(titles(store.tasks())).toEqual(titles(MOBILE));
    void store.open('web');
    expect(statusOf(store.tasks(), 1)).toBe('todo');
  });
});

describe('BoardPageComponent: route, URL and screen', () => {
  async function page(url: string) {
    const ctx = setup();
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url, BoardPageComponent);
    const router = TestBed.inject(Router);
    const el = () => harness.routeNativeElement as HTMLElement;
    const settle = async () => {
      await flush();
      await harness.fixture.whenStable();
      harness.detectChanges();
    };
    const column = (status: string) =>
      [...el().querySelectorAll(`[data-column="${status}"] article span`)].map((span) => span.textContent);
    const go = async (target: string) => {
      await harness.navigateByUrl(target);
      await settle();
    };
    return { ...ctx, harness, router, el, settle, column, go };
  }

  async function webPage(url: string) {
    const ctx = await page(url);
    await nth(ctx.api.lists, 0).resolve(copy(WEB));
    await ctx.settle();
    return ctx;
  }

  it('q and assignee from the URL filter the tasks in their columns', async () => {
    const { column, el } = await webPage('/boards/web?q=%20LOGIN&assignee=ann');
    expect(column('todo')).toEqual(['Fix login redirect']);
    expect(column('doing')).toEqual([]);
    expect((el().querySelector('input') as HTMLInputElement).value).toBe(' LOGIN');
  });

  it('typing in the search writes q to the URL and keeps assignee; an empty search removes q', async () => {
    const { router, el, settle, column } = await webPage('/boards/web?assignee=max');
    const input = el().querySelector('input') as HTMLInputElement;
    input.value = 'login';
    input.dispatchEvent(new Event('input'));
    await settle();
    expect(router.url).toBe('/boards/web?assignee=max&q=login');
    expect(column('doing')).toEqual(['Login page layout']);
    input.value = '';
    input.dispatchEvent(new Event('input'));
    await settle();
    expect(router.url).toBe('/boards/web?assignee=max');
  });

  it('choosing an assignee writes it to the URL, Everyone removes it', async () => {
    const { router, el, settle, column } = await webPage('/boards/web?q=re');
    const select = el().querySelector('select') as HTMLSelectElement;
    select.value = 'ann';
    select.dispatchEvent(new Event('change'));
    await settle();
    expect(router.url).toBe('/boards/web?q=re&assignee=ann');
    expect(column('todo')).toEqual(['Fix login redirect']);
    select.value = '';
    select.dispatchEvent(new Event('change'));
    await settle();
    expect(router.url).toBe('/boards/web?q=re');
  });

  it('another board in the URL opens it on the same page, coming back takes the cache', async () => {
    const { api, harness, el, go, settle, column } = await webPage('/boards/web');
    const before = harness.routeDebugElement?.componentInstance;
    await go('/boards/mobile');
    expect(harness.routeDebugElement?.componentInstance).toBe(before);
    expect(nth(api.lists, 1).args).toEqual(['mobile']);
    expect(el().querySelector('[data-testid="loading"]')).not.toBeNull();
    await nth(api.lists, 1).resolve(copy(MOBILE));
    await settle();
    expect(column('todo')).toEqual(['Push notifications']);
    await go('/boards/web');
    expect(api.lists).toHaveLength(2);
    expect(column('todo')).toEqual(['Fix login redirect', 'Search API']);
  });

  it('a move button moves the card at once; after a server error the card is back and the error stays on screen', async () => {
    const { api, el, settle, column } = await webPage('/boards/web');
    (el().querySelector('[data-task="1"] [data-move="done"]') as HTMLButtonElement).click();
    await settle();
    expect(column('done')).toEqual(['Fix login redirect', 'Release notes']);
    expect((el().querySelector('[data-task="1"] button') as HTMLButtonElement).disabled).toBe(true);
    await nth(api.moves, 0).reject(new Error('Server unavailable'));
    await settle();
    await settle();
    expect(column('todo')).toEqual(['Fix login redirect', 'Search API']);
    expect(el().querySelector('[data-testid="error"]')?.textContent).toBe('Could not move "Fix login redirect": Server unavailable');
  });
});

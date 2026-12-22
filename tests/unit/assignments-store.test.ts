import { TestBed } from '@angular/core/testing';

import { AssignmentsApi } from '../../src/assignments-api';
import { AssignmentsPageComponent } from '../../src/assignments-page.component';
import { AssignmentsStore } from '../../src/assignments-store';
import { FakeAssignmentsApi, assignment, flush } from './fake-api';

function setup() {
  const api = new FakeAssignmentsApi();
  TestBed.configureTestingModule({ providers: [{ provide: AssignmentsApi, useValue: api }] });
  return { api, store: TestBed.inject(AssignmentsStore) };
}

const counter = assignment(1, 'Build a counter with signals');
const cart = assignment(2, 'Move the cart into a service');

describe('AssignmentsStore: one status instead of separate flags', () => {
  it('starts idle and sends nothing until load()', () => {
    const { api, store } = setup();
    expect(store.status()).toBe('idle');
    expect(store.isLoading()).toBe(false);
    expect(store.isEmpty()).toBe(false);
    expect(api.calls).toHaveLength(0);
  });

  it('load goes loading → success with the items', async () => {
    const { api, store } = setup();
    void store.load();
    expect(store.status()).toBe('loading');
    expect(store.isLoading()).toBe(true);
    await api.call(0).resolve([counter, cart]);
    expect(store.status()).toBe('success');
    expect(store.items()).toEqual([counter, cart]);
    expect(store.isLoading()).toBe(false);
  });

  it('a failed load ends in error with the message, and loading does not get stuck', async () => {
    const { api, store } = setup();
    void store.load();
    await api.call(0).reject(new Error('Server unavailable'));
    expect(store.status()).toBe('error');
    expect(store.error()).toBe('Server unavailable');
    expect(store.isLoading()).toBe(false);
  });

  it('a rejection that is not an Error still becomes a text error', async () => {
    const { api, store } = setup();
    void store.load();
    await api.call(0).reject('timeout');
    expect(store.error()).toBe('timeout');
  });

  it('a retry clears the error as soon as it starts, and success leaves no error behind', async () => {
    const { api, store } = setup();
    void store.load();
    await api.call(0).reject(new Error('Server unavailable'));
    void store.load();
    expect(store.error()).toBeNull();
    expect(store.status()).toBe('loading');
    await api.call(1).resolve([counter]);
    expect(store.error()).toBeNull();
    expect(store.status()).toBe('success');
  });

  it('a refresh keeps the old items on screen and marks itself as refreshing', async () => {
    const { api, store } = setup();
    void store.load();
    expect(store.isRefreshing()).toBe(false);
    await api.call(0).resolve([counter]);
    void store.load();
    expect(store.items()).toEqual([counter]);
    expect(store.isRefreshing()).toBe(true);
    await api.call(1).resolve([counter, cart]);
    expect(store.items()).toEqual([counter, cart]);
    expect(store.isRefreshing()).toBe(false);
  });

  it('a failed refresh keeps the old items and shows the error', async () => {
    const { api, store } = setup();
    void store.load();
    await api.call(0).resolve([counter]);
    void store.load();
    await api.call(1).reject(new Error('Server unavailable'));
    expect(store.items()).toEqual([counter]);
    expect(store.error()).toBe('Server unavailable');
    expect(store.status()).toBe('error');
  });

  it('load while a load is running sends no second request and both calls finish together', async () => {
    const { api, store } = setup();
    let finished = 0;
    void store.load().then(() => finished++);
    void store.load().then(() => finished++);
    expect(api.calls).toHaveLength(1);
    await api.call(0).resolve([counter]);
    await flush();
    expect(finished).toBe(2);
    void store.load();
    expect(api.calls).toHaveLength(2);
  });

  it('isEmpty is true only after a successful empty answer', async () => {
    const { api, store } = setup();
    void store.load();
    expect(store.isEmpty()).toBe(false);
    await api.call(0).resolve([]);
    expect(store.isEmpty()).toBe(true);
    void store.load();
    await api.call(1).reject(new Error('Server unavailable'));
    expect(store.isEmpty()).toBe(false);
  });
});

describe('AssignmentsPageComponent', () => {
  function render() {
    const ctx = setup();
    const fixture = TestBed.createComponent(AssignmentsPageComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const find = (testId: string) => el.querySelector<HTMLElement>(`[data-testid="${testId}"]`);
    const text = (testId: string) => find(testId)?.textContent?.trim() ?? null;
    const titles = () => [...el.querySelectorAll('[data-testid="assignment"]')].map((li) => li.textContent?.trim());
    const refresh = async () => {
      await flush();
      fixture.detectChanges();
    };
    const click = (testId: string) => {
      find(testId)?.click();
      fixture.detectChanges();
    };
    return { ...ctx, find, text, titles, refresh, click };
  }

  it('loads on open: Loading… first, then the list', async () => {
    const page = render();
    expect(page.api.calls).toHaveLength(1);
    expect(page.text('loading')).toBe('Loading…');
    await page.api.call(0).resolve([counter, cart]);
    await page.refresh();
    expect(page.find('loading')).toBeNull();
    expect(page.titles()).toEqual(['Build a counter with signals', 'Move the cart into a service']);
  });

  it('an error shows Failed to load with Retry; Retry loads again and the error goes away', async () => {
    const page = render();
    await page.api.call(0).reject(new Error('Server unavailable'));
    await page.refresh();
    expect(page.text('error')).toBe('Failed to load: Server unavailable');
    expect(page.find('loading')).toBeNull();
    page.click('retry');
    expect(page.find('error')).toBeNull();
    await page.api.call(1).resolve([counter]);
    await page.refresh();
    expect(page.titles()).toEqual(['Build a counter with signals']);
  });

  it('Refresh shows Refreshing… over the old list and is disabled while loading; an empty answer shows No assignments yet', async () => {
    const page = render();
    expect((page.find('refresh') as HTMLButtonElement).disabled).toBe(true);
    await page.api.call(0).resolve([counter]);
    await page.refresh();
    page.click('refresh');
    expect(page.text('refreshing')).toBe('Refreshing…');
    expect(page.find('loading')).toBeNull();
    expect(page.titles()).toEqual(['Build a counter with signals']);
    await page.api.call(1).resolve([]);
    await page.refresh();
    expect(page.text('empty')).toBe('No assignments yet');
    expect((page.find('refresh') as HTMLButtonElement).disabled).toBe(false);
  });
});

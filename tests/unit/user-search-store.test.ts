import { TestBed } from '@angular/core/testing';

import { UserSearchPageComponent } from '../../src/user-search-page.component';
import { UserSearchStore } from '../../src/user-search-store';
import { UsersApi } from '../../src/users-api';
import { FakeUsersApi, user } from './fake-users-api';

const anna = user(1, 'Anna');
const anton = user(2, 'Anton');

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

function setup() {
  const api = new FakeUsersApi();
  TestBed.configureTestingModule({ providers: [UserSearchStore, { provide: UsersApi, useValue: api }] });
  return { api, store: TestBed.inject(UserSearchStore) };
}

const wait = (ms: number) => vi.advanceTimersByTimeAsync(ms);

describe('UserSearchStore: debounce', () => {
  it('query is updated at once, the request goes out only 300 ms after the last call', async () => {
    const { api, store } = setup();
    store.search('a');
    store.search('an');
    expect(store.query()).toBe('an');
    await wait(299);
    expect(api.calls).toHaveLength(0);
    await wait(1);
    expect(api.calls.map((c) => c.query)).toEqual(['an']);
  });

  it('fast typing sends one request with the last text, trimmed', async () => {
    const { api, store } = setup();
    store.search('a');
    await wait(200);
    store.search('an');
    await wait(200);
    store.search(' ann  ');
    await wait(300);
    expect(api.calls.map((c) => c.query)).toEqual(['ann']);
  });

  it('the same text again (even with other spaces) does not send a second request', async () => {
    const { api, store } = setup();
    store.search('ann');
    await wait(300);
    api.call(0).respond([anna]);
    store.search('ann ');
    await wait(300);
    expect(api.calls).toHaveLength(1);
  });
});

describe('UserSearchStore: loading, results and errors', () => {
  it('loading is true from the request until the response, then users are set', async () => {
    const { api, store } = setup();
    store.search('an');
    expect(store.loading()).toBe(false);
    await wait(300);
    expect(store.loading()).toBe(true);
    api.call(0).respond([anna, anton]);
    expect(store.users()).toEqual([anna, anton]);
    expect(store.loading()).toBe(false);
  });

  it('a new search cancels the request in flight, a late answer of the old one changes nothing', async () => {
    const { api, store } = setup();
    store.search('an');
    await wait(300);
    store.search('anna');
    await wait(300);
    expect(api.call(0).canceled).toBe(true);
    expect(api.call(1).canceled).toBe(false);
    api.call(0).respond([anna, anton]);
    expect(store.users()).toEqual([]);
    api.call(1).respond([anna]);
    expect(store.users()).toEqual([anna]);
  });

  it('an empty query sends nothing, cancels the request in flight and clears the results', async () => {
    const { api, store } = setup();
    store.search('an');
    await wait(300);
    api.call(0).respond([anna, anton]);
    store.search('anna');
    await wait(300);
    store.search('   ');
    await wait(300);
    expect(api.calls).toHaveLength(2);
    expect(api.call(1).canceled).toBe(true);
    expect(store.users()).toEqual([]);
    expect(store.loading()).toBe(false);
  });

  it('an error goes to error and resets loading', async () => {
    const { api, store } = setup();
    store.search('an');
    await wait(300);
    api.call(0).fail(new Error('Server unavailable'));
    expect(store.error()).toBe('Server unavailable');
    expect(store.loading()).toBe(false);
  });

  it('after an error the search keeps working, and the next request clears the error', async () => {
    const { api, store } = setup();
    store.search('an');
    await wait(300);
    api.call(0).fail(new Error('Server unavailable'));
    store.search('anna');
    await wait(300);
    expect(api.calls).toHaveLength(2);
    expect(store.error()).toBeNull();
    api.call(1).respond([anna]);
    expect(store.users()).toEqual([anna]);
  });
});

describe('UserSearchPageComponent', () => {
  function render() {
    const api = new FakeUsersApi();
    TestBed.configureTestingModule({ providers: [{ provide: UsersApi, useValue: api }] });
    const fixture = TestBed.createComponent(UserSearchPageComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const type = (text: string) => {
      const input = el.querySelector('input') as HTMLInputElement;
      input.value = text;
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };
    const text = (id: string) => el.querySelector(`[data-testid="${id}"]`)?.textContent?.trim();
    return { api, fixture, el, type, text };
  }

  it('typing shows Searching… after the delay and the list after the response', async () => {
    const { api, fixture, el, type, text } = render();
    type('an');
    await wait(300);
    fixture.detectChanges();
    expect(text('loading')).toBe('Searching…');
    api.call(0).respond([anna]);
    fixture.detectChanges();
    expect(text('loading')).toBeUndefined();
    expect([...el.querySelectorAll('li')].map((li) => li.textContent?.trim())).toEqual(['Anna · anna@example.com']);
  });

  it('shows the error of the request', async () => {
    const { api, fixture, type, text } = render();
    type('an');
    await wait(300);
    api.call(0).fail(new Error('Server unavailable'));
    fixture.detectChanges();
    expect(text('error')).toBe('Search failed: Server unavailable');
  });

  it('each page gets its own store, and closing the page cancels its request', async () => {
    const { api, fixture, type } = render();
    expect(() => TestBed.inject(UserSearchStore)).toThrow();
    type('an');
    await wait(300);
    fixture.destroy();
    expect(api.call(0).canceled).toBe(true);
  });
});

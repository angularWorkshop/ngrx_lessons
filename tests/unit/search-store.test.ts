import { TestBed } from '@angular/core/testing';

import { ProductsApi } from '../../src/products-api';
import { SearchPageComponent } from '../../src/search-page.component';
import { SearchStore } from '../../src/search-store';
import { FakeProductsApi, flush, product } from './fake-api';

function setup(options: { ignoreAbort?: boolean } = {}) {
  const api = new FakeProductsApi(options);
  TestBed.configureTestingModule({ providers: [{ provide: ProductsApi, useValue: api }] });
  return { api, store: TestBed.inject(SearchStore) };
}

const organizer = product(1, 'Cable organizer');
const cable = product(4, 'USB-C cable');

describe('SearchStore: one request', () => {
  it('loading is true until the response arrives, then results are set and loading is false', async () => {
    const { api, store } = setup();
    void store.search('cab');
    expect(store.loading()).toBe(true);
    expect(store.query()).toBe('cab');
    await api.call(0).resolve([organizer]);
    expect(store.results()).toEqual([organizer]);
    expect(store.loading()).toBe(false);
  });

  it('an error of the latest request goes to error and loading is reset', async () => {
    const { api, store } = setup();
    void store.search('cab');
    await api.call(0).reject(new Error('Server unavailable'));
    expect(store.error()).toBe('Server unavailable');
    expect(store.loading()).toBe(false);
  });

  it('a new search clears the previous error', async () => {
    const { api, store } = setup();
    void store.search('cab');
    await api.call(0).reject(new Error('Server unavailable'));
    void store.search('cable');
    expect(store.error()).toBeNull();
  });

  it('an empty or whitespace-only query is not sent and clears the results', async () => {
    const { api, store } = setup();
    void store.search('cab');
    await api.call(0).resolve([organizer]);
    void store.search('   ');
    expect(api.calls).toHaveLength(1);
    expect(store.results()).toEqual([]);
    expect(store.loading()).toBe(false);
  });

  it('the query is sent without surrounding spaces', () => {
    const { api, store } = setup();
    void store.search('  cab ');
    expect(api.call(0).query).toBe('cab');
  });
});

describe('SearchStore: request race', () => {
  it('a late response to an old request does not overwrite newer results, even if the server cannot cancel', async () => {
    const { api, store } = setup({ ignoreAbort: true });
    void store.search('c');
    void store.search('cable');
    await api.call(1).resolve([cable]);
    await api.call(0).resolve([organizer, cable]);
    expect(store.results()).toEqual([cable]);
  });

  it('the old request is aborted through its AbortSignal, the new one is not', () => {
    const { api, store } = setup();
    void store.search('c');
    void store.search('cable');
    expect(api.call(0).signal.aborted).toBe(true);
    expect(api.call(1).signal.aborted).toBe(false);
  });

  it('cancellation of the old request is not shown as an error', async () => {
    const { api, store } = setup();
    void store.search('c');
    void store.search('cable');
    await flush();
    expect(store.error()).toBeNull();
    expect(store.loading()).toBe(true);
  });

  it('an error of an old request is ignored, even if the server cannot cancel', async () => {
    const { api, store } = setup({ ignoreAbort: true });
    void store.search('c');
    void store.search('cable');
    await api.call(0).reject(new Error('Timeout'));
    await api.call(1).resolve([cable]);
    expect(store.error()).toBeNull();
    expect(store.results()).toEqual([cable]);
  });

  it('loading stays true until the latest request answers', async () => {
    const { api, store } = setup({ ignoreAbort: true });
    void store.search('c');
    void store.search('cable');
    await api.call(0).resolve([organizer]);
    expect(store.loading()).toBe(true);
    await api.call(1).resolve([cable]);
    expect(store.loading()).toBe(false);
  });

  it('an empty query aborts the request in flight and its late response changes nothing', async () => {
    const { api, store } = setup({ ignoreAbort: true });
    void store.search('cab');
    void store.search('');
    expect(api.call(0).signal.aborted).toBe(true);
    await api.call(0).resolve([organizer]);
    expect(store.results()).toEqual([]);
    expect(store.loading()).toBe(false);
  });
});

describe('SearchPageComponent', () => {
  async function render(options: { ignoreAbort?: boolean } = {}) {
    const ctx = setup(options);
    const fixture = TestBed.createComponent(SearchPageComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const type = async (text: string) => {
      const input = el.querySelector('input') as HTMLInputElement;
      input.value = text;
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };
    const refresh = async () => {
      await flush();
      fixture.detectChanges();
    };
    return { ...ctx, el, type, refresh };
  }

  it('shows Loading… while the request runs and the list after the response', async () => {
    const { api, el, type, refresh } = await render();
    await type('cab');
    expect(el.querySelector('[data-testid="loading"]')?.textContent).toContain('Loading…');
    await api.call(0).resolve([organizer]);
    await refresh();
    expect(el.querySelector('[data-testid="loading"]')).toBeNull();
    expect([...el.querySelectorAll('li')].map((li) => li.textContent?.trim())).toEqual(['Cable organizer']);
  });

  it('shows the error text of the latest request', async () => {
    const { api, el, type, refresh } = await render();
    await type('cab');
    await api.call(0).reject(new Error('Server unavailable'));
    await refresh();
    expect(el.querySelector('[data-testid="error"]')?.textContent).toContain('Failed to load: Server unavailable');
  });

  it('with fast typing the screen keeps the results of the latest request', async () => {
    const { api, el, type, refresh } = await render({ ignoreAbort: true });
    await type('c');
    await type('cable');
    await api.call(1).resolve([cable]);
    await api.call(0).resolve([organizer, cable]);
    await refresh();
    expect([...el.querySelectorAll('li')].map((li) => li.textContent?.trim())).toEqual(['USB-C cable']);
  });
});

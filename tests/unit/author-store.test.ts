import { TestBed } from '@angular/core/testing';

import { AuthorStore } from '../../src/author-store';
import { AuthorsApi, type Author } from '../../src/authors-api';
import { CourseListComponent } from '../../src/course-cards.component';
import { InFlightRequests } from '../../src/in-flight';
import { FakeAuthorsApi, flush } from './fake-api';

/** A request the test settles by hand. */
function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<T>((ok, fail) => {
    resolve = ok;
    reject = fail;
  });
  return { promise, resolve, reject };
}

describe('InFlightRequests', () => {
  it('a second run with the same key while the first is in flight gets the same promise, start is called once', async () => {
    const requests = new InFlightRequests<string, number>();
    const request = deferred<number>();
    const start = vi.fn(() => request.promise);
    const first = requests.run('a', start);
    const second = requests.run('a', start);
    expect(start).toHaveBeenCalledTimes(1);
    expect(second).toBe(first);
    request.resolve(7);
    await expect(first).resolves.toBe(7);
    await expect(second).resolves.toBe(7);
  });

  it('different keys start different requests', () => {
    const requests = new InFlightRequests<string, number>();
    const start = vi.fn(() => deferred<number>().promise);
    void requests.run('a', start);
    void requests.run('b', start);
    expect(start).toHaveBeenCalledTimes(2);
    expect(requests.size).toBe(2);
  });

  it('after a success the key is free: the next run starts a new request', async () => {
    const requests = new InFlightRequests<string, number>();
    const first = deferred<number>();
    await (async () => {
      const running = requests.run('a', () => first.promise);
      first.resolve(1);
      await running;
    })();
    expect(requests.size).toBe(0);
    const start = vi.fn(() => Promise.resolve(2));
    await expect(requests.run('a', start)).resolves.toBe(2);
    expect(start).toHaveBeenCalledTimes(1);
  });

  it('an error reaches every caller and frees the key for a retry', async () => {
    const requests = new InFlightRequests<string, number>();
    const request = deferred<number>();
    const first = requests.run('a', () => request.promise);
    const second = requests.run('a', () => request.promise);
    const error = new Error('Server unavailable');
    request.reject(error);
    await expect(first).rejects.toBe(error);
    await expect(second).rejects.toBe(error);
    expect(requests.size).toBe(0);
    await expect(requests.run('a', () => Promise.resolve(3))).resolves.toBe(3);
  });
});

function setup() {
  const api = new FakeAuthorsApi();
  TestBed.configureTestingModule({ providers: [{ provide: AuthorsApi, useValue: api }] });
  return { api, store: TestBed.inject(AuthorStore) };
}

const irina: Author = { id: 10, name: 'Irina Volkova' };
const pavel: Author = { id: 20, name: 'Pavel Orlov' };

describe('AuthorStore', () => {
  it('three loads of the same author at once send one request, and everyone gets the author', async () => {
    const { api, store } = setup();
    const loads = [store.load(10), store.load(10), store.load(10)];
    expect(api.calls).toHaveLength(1);
    await api.call(0).resolve(irina);
    await Promise.all(loads);
    expect(store.authors()[10]).toEqual(irina);
  });

  it('different authors are loaded with separate requests', () => {
    const { api, store } = setup();
    void store.load(10);
    void store.load(20);
    void store.load(10);
    expect(api.calls.map((call) => call.id)).toEqual([10, 20]);
  });

  it('an author that is already loaded is not requested again', async () => {
    const { api, store } = setup();
    void store.load(10);
    await api.call(0).resolve(irina);
    await store.load(10);
    expect(api.calls).toHaveLength(1);
  });

  it('answers in any order: each author lands in the store, none is lost', async () => {
    const { api, store } = setup();
    void store.load(10);
    void store.load(20);
    await api.call(1).resolve(pavel);
    await api.call(0).resolve(irina);
    expect(store.authors()).toEqual({ 10: irina, 20: pavel });
  });

  it('a failed request sets the error for that author; load does not reject', async () => {
    const { api, store } = setup();
    const loads = [store.load(10), store.load(10)];
    await api.call(0).reject(new Error('Server unavailable'));
    await expect(Promise.all(loads)).resolves.toEqual([undefined, undefined]);
    expect(store.errors()[10]).toBe('Server unavailable');
    expect(store.authors()[10]).toBeUndefined();
  });

  it('after an error the next load sends a new request and clears the error', async () => {
    const { api, store } = setup();
    void store.load(10);
    await api.call(0).reject(new Error('Server unavailable'));
    void store.load(10);
    void store.load(10);
    expect(api.calls).toHaveLength(2);
    expect(store.errors()[10]).toBeUndefined();
    await api.call(1).resolve(irina);
    expect(store.authors()[10]).toEqual(irina);
  });
});

describe('CourseListComponent', () => {
  it('three cards with two authors make two requests and show the author names', async () => {
    const { api } = setup();
    const fixture = TestBed.createComponent(CourseListComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(api.calls.map((call) => call.id)).toEqual([10, 20]);
    expect(el.querySelectorAll('[data-testid="author-loading"]')).toHaveLength(3);
    await api.call(0).resolve(irina);
    await api.call(1).resolve(pavel);
    await flush();
    fixture.detectChanges();
    expect([...el.querySelectorAll('[data-testid="author"]')].map((s) => s.textContent?.trim())).toEqual([
      'Irina Volkova',
      'Pavel Orlov',
      'Irina Volkova',
    ]);
  });
});

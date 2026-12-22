import { TestBed } from '@angular/core/testing';

import { LessonPageComponent } from '../../src/lesson-page.component';
import { LESSON_TTL_MS, LessonStore } from '../../src/lesson-store';
import { LessonsApi } from '../../src/lessons-api';
import { TtlCache } from '../../src/ttl-cache';
import { FakeLessonsApi, flush, lesson } from './fake-api';

const signals = lesson(1, 'Signals and computed');
const store2 = lesson(2, 'Service store');

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-12-01T10:00:00Z'));
});

afterEach(() => {
  vi.useRealTimers();
});

describe('TtlCache', () => {
  it('returns the stored value, the same object, until the time to live runs out', () => {
    const cache = new TtlCache<string, { title: string }>(1000);
    const value = { title: 'Signals' };
    cache.set('a', value);
    vi.advanceTimersByTime(999);
    expect(cache.get('a')).toBe(value);
    expect(cache.get('b')).toBeUndefined();
  });

  it('an entry is stale exactly when its age reaches the time to live', () => {
    const cache = new TtlCache<string, number>(1000);
    cache.set('a', 1);
    vi.advanceTimersByTime(1000);
    expect(cache.get('a')).toBeUndefined();
  });

  it('set on an existing key starts its time to live again', () => {
    const cache = new TtlCache<string, number>(1000);
    cache.set('a', 1);
    vi.advanceTimersByTime(800);
    cache.set('a', 2);
    vi.advanceTimersByTime(800);
    expect(cache.get('a')).toBe(2);
  });

  it('invalidate removes one key, clear removes all', () => {
    const cache = new TtlCache<string, number>(1000);
    cache.set('a', 1);
    cache.set('b', 2);
    cache.invalidate('a');
    expect(cache.get('a')).toBeUndefined();
    expect(cache.get('b')).toBe(2);
    cache.clear();
    expect(cache.get('b')).toBeUndefined();
  });
});

function setup() {
  const api = new FakeLessonsApi();
  TestBed.configureTestingModule({ providers: [{ provide: LessonsApi, useValue: api }] });
  const store = TestBed.inject(LessonStore);
  /** Opens a lesson and lets the resource run its loader (effects run on tick). */
  const open = async (id: number) => {
    store.open(id);
    TestBed.tick();
    await flush();
  };
  return { api, store, open };
}

describe('LessonStore: cache', () => {
  it('the time to live is 60 seconds', () => {
    expect(LESSON_TTL_MS).toBe(60_000);
  });

  it('going back to a lesson within the time to live sends no request and shows it without loading', async () => {
    const { api, store, open } = setup();
    await open(1);
    await api.call(0).resolve(signals);
    await open(2);
    await api.call(1).resolve(store2);
    vi.advanceTimersByTime(30_000);
    await open(1);
    expect(api.calls).toHaveLength(2);
    expect(store.lesson()).toEqual(signals);
    expect(store.loading()).toBe(false);
  });

  it('after the time to live the lesson is requested again', async () => {
    const { api, open } = setup();
    await open(1);
    await api.call(0).resolve(signals);
    await open(2);
    vi.advanceTimersByTime(LESSON_TTL_MS);
    await open(1);
    expect(api.calls).toHaveLength(3);
    expect(api.last().id).toBe(1);
  });

  it('the time to live counts from the response, not from the request', async () => {
    const { api, open } = setup();
    await open(1);
    vi.advanceTimersByTime(5_000);
    await api.call(0).resolve(signals);
    await open(2);
    vi.advanceTimersByTime(57_000);
    await open(1);
    expect(api.calls).toHaveLength(2);
    vi.advanceTimersByTime(3_000);
    await open(2);
    await open(1);
    expect(api.calls.map((call) => call.id)).toEqual([1, 2, 2, 1]);
  });

  it('a failed or canceled request is not cached', async () => {
    const { api, store, open } = setup();
    await open(1);
    await api.call(0).reject(new Error('Server unavailable'));
    expect(store.error()).toBe('Server unavailable');
    await open(2);
    await open(1);
    expect(api.calls).toHaveLength(3);
    expect(api.call(1).signal.aborted).toBe(true);
    await open(2);
    expect(api.calls).toHaveLength(4);
  });
});

describe('LessonStore: manual invalidation', () => {
  it('refresh() requests the open lesson again even within the time to live and caches the new answer', async () => {
    const { api, store, open } = setup();
    await open(1);
    await api.call(0).resolve(signals);
    store.refresh();
    TestBed.tick();
    await flush();
    expect(api.calls).toHaveLength(2);
    const renamed = lesson(1, 'Signals, computed and effect');
    await api.call(1).resolve(renamed);
    expect(store.lesson()).toEqual(renamed);
    await open(2);
    await open(1);
    expect(api.calls).toHaveLength(3);
    expect(store.lesson()).toEqual(renamed);
  });

  it('invalidate(id) of another lesson drops it from the cache without a request now', async () => {
    const { api, store, open } = setup();
    await open(1);
    await api.call(0).resolve(signals);
    await open(2);
    await api.call(1).resolve(store2);
    store.invalidate(1);
    TestBed.tick();
    await flush();
    expect(api.calls).toHaveLength(2);
    await open(1);
    expect(api.calls).toHaveLength(3);
  });

  it('invalidate(id) of the open lesson reloads it at once', async () => {
    const { api, store, open } = setup();
    await open(1);
    await api.call(0).resolve(signals);
    store.invalidate(1);
    TestBed.tick();
    await flush();
    expect(api.calls).toHaveLength(2);
    expect(api.last().id).toBe(1);
  });
});

describe('LessonPageComponent', () => {
  it('a lesson opened again within the time to live appears without a request', async () => {
    const { api } = setup();
    const fixture = TestBed.createComponent(LessonPageComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const click = async (id: string) => {
      el.querySelector<HTMLButtonElement>(`[data-testid="${id}"]`)?.click();
      fixture.detectChanges();
      await flush();
      fixture.detectChanges();
    };
    const title = () => el.querySelector('[data-testid="title"]')?.textContent?.trim();
    await click('open-1');
    await api.call(0).resolve(signals);
    fixture.detectChanges();
    await click('open-2');
    expect(el.querySelector('[data-testid="loading"]')).not.toBeNull();
    await api.call(1).resolve(store2);
    await click('open-1');
    expect(title()).toBe('Signals and computed');
    expect(el.querySelector('[data-testid="loading"]')).toBeNull();
    expect(api.calls).toHaveLength(2);
  });
});

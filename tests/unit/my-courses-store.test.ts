import { TestBed } from '@angular/core/testing';

import { CoursesApi } from '../../src/courses-api';
import { MyCoursesPageComponent } from '../../src/my-courses-page.component';
import { MyCoursesStore } from '../../src/my-courses-store';
import { FakeCoursesApi, course, flush } from './fake-api';

function setup() {
  const api = new FakeCoursesApi();
  TestBed.configureTestingModule({ providers: [{ provide: CoursesApi, useValue: api }] });
  const store = TestBed.inject(MyCoursesStore);
  // Effects run on tick: this is when the resource sends its first request.
  TestBed.tick();
  return { api, store };
}

const basics = course(1, 'Angular basics', 100);
const rxjs = course(2, 'RxJS in practice', 40);
const generics = course(3, 'TypeScript generics', 0);

describe('MyCoursesStore: first load', () => {
  it('sends one request when the store is created; while it runs loading is true and courses is empty', () => {
    const { api, store } = setup();
    expect(api.calls).toHaveLength(1);
    expect(store.loading()).toBe(true);
    expect(store.refreshing()).toBe(false);
    expect(store.courses()).toEqual([]);
    expect(store.error()).toBeNull();
  });

  it('after the response courses are set, loading is false and reading the store sends nothing new', async () => {
    const { api, store } = setup();
    await api.call(0).resolve([basics, rxjs]);
    expect(store.courses()).toEqual([basics, rxjs]);
    expect(store.loading()).toBe(false);
    store.courses();
    TestBed.tick();
    expect(api.calls).toHaveLength(1);
  });

  it('completedCount counts courses with progress 100', async () => {
    const { api, store } = setup();
    expect(store.completedCount()).toBe(0);
    await api.call(0).resolve([basics, rxjs, course(4, 'Signals', 100)]);
    expect(store.completedCount()).toBe(2);
  });

  it('an error goes to error, loading is false, courses is empty instead of throwing', async () => {
    const { api, store } = setup();
    await api.call(0).reject(new Error('Server unavailable'));
    expect(store.error()).toBe('Server unavailable');
    expect(store.loading()).toBe(false);
    expect(() => store.courses()).not.toThrow();
    expect(store.courses()).toEqual([]);
    expect(store.completedCount()).toBe(0);
  });
});

describe('MyCoursesStore: reload', () => {
  it('reload keeps the current list: refreshing is true, loading is false, then the new list replaces it', async () => {
    const { api, store } = setup();
    await api.call(0).resolve([basics]);
    store.reload();
    TestBed.tick();
    expect(api.calls).toHaveLength(2);
    expect(store.refreshing()).toBe(true);
    expect(store.loading()).toBe(false);
    expect(store.courses()).toEqual([basics]);
    await api.call(1).resolve([basics, rxjs]);
    expect(store.refreshing()).toBe(false);
    expect(store.courses()).toEqual([basics, rxjs]);
  });

  it('reload while a request is running sends no second request and aborts nothing', async () => {
    const { api, store } = setup();
    store.reload();
    TestBed.tick();
    expect(api.calls).toHaveLength(1);
    await api.call(0).resolve([basics]);
    store.reload();
    TestBed.tick();
    store.reload();
    TestBed.tick();
    expect(api.calls).toHaveLength(2);
    expect(api.call(1).signal.aborted).toBe(false);
  });

  it('retry after an error hides the error at once and shows loading until the answer', async () => {
    const { api, store } = setup();
    await api.call(0).reject(new Error('Server unavailable'));
    store.reload();
    TestBed.tick();
    expect(api.calls).toHaveLength(2);
    expect(store.error()).toBeNull();
    expect(store.loading()).toBe(true);
    expect(store.refreshing()).toBe(false);
    await api.call(1).resolve([rxjs]);
    expect(store.loading()).toBe(false);
    expect(store.courses()).toEqual([rxjs]);
  });

  it('a failed reload shows the error, the list is empty and nothing throws', async () => {
    const { api, store } = setup();
    await api.call(0).resolve([basics]);
    store.reload();
    TestBed.tick();
    await api.call(1).reject(new Error('Timeout'));
    expect(store.error()).toBe('Timeout');
    expect(store.refreshing()).toBe(false);
    expect(store.courses()).toEqual([]);
  });
});

describe('MyCoursesPageComponent', () => {
  function render() {
    const ctx = setup();
    const fixture = TestBed.createComponent(MyCoursesPageComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const byId = (id: string) => el.querySelector<HTMLElement>(`[data-testid="${id}"]`);
    const items = () => [...el.querySelectorAll('li')].map((li) => li.textContent?.trim());
    const click = (id: string) => {
      const button = byId(id);
      if (!button) throw new Error(`No element with data-testid="${id}" on the page`);
      button.click();
      fixture.detectChanges();
    };
    const refresh = async () => {
      await flush();
      fixture.detectChanges();
    };
    return { ...ctx, el, byId, items, click, refresh };
  }

  it('shows Loading… first, then the list with progress and the completed counter', async () => {
    const { api, byId, items, refresh } = render();
    expect(byId('loading')?.textContent).toContain('Loading…');
    await api.call(0).resolve([basics, rxjs, generics]);
    await refresh();
    expect(byId('loading')).toBeNull();
    expect(items()).toEqual(['Angular basics — 100%', 'RxJS in practice — 40%', 'TypeScript generics — 0%']);
    expect(byId('completed')?.textContent).toContain('Completed: 1');
  });

  it('shows the error with a Retry button; Retry sends a new request and hides the error', async () => {
    const { api, byId, click, refresh } = render();
    await api.call(0).reject(new Error('Server unavailable'));
    await refresh();
    expect(byId('error')?.textContent).toContain('Failed to load: Server unavailable');
    click('retry');
    await refresh();
    expect(api.calls).toHaveLength(2);
    expect(byId('error')).toBeNull();
    expect(byId('loading')).not.toBeNull();
  });

  it('Refresh keeps the list on screen with Refreshing…, the button is disabled while a request runs', async () => {
    const { api, byId, items, click, refresh } = render();
    expect((byId('refresh') as HTMLButtonElement).disabled).toBe(true);
    await api.call(0).resolve([basics]);
    await refresh();
    expect((byId('refresh') as HTMLButtonElement).disabled).toBe(false);
    click('refresh');
    await refresh();
    expect(api.calls).toHaveLength(2);
    expect(byId('refreshing')?.textContent).toContain('Refreshing…');
    expect(byId('loading')).toBeNull();
    expect(items()).toEqual(['Angular basics — 100%']);
    expect((byId('refresh') as HTMLButtonElement).disabled).toBe(true);
  });

  it('an empty list shows No courses yet, but not while loading or after an error', async () => {
    const { api, byId, click, refresh } = render();
    expect(byId('empty')).toBeNull();
    await api.call(0).reject(new Error('Server unavailable'));
    await refresh();
    expect(byId('empty')).toBeNull();
    click('retry');
    await refresh();
    await api.call(1).resolve([]);
    await refresh();
    expect(byId('empty')?.textContent).toContain('No courses yet');
  });
});

import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting, type TestRequest } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import type { Student, StudentsPage } from '../../src/student';
import { StudentsPageComponent } from '../../src/students-page.component';
import { StudentsStore } from '../../src/students-store';

async function flush(): Promise<void> {
  for (let i = 0; i < 10; i++) await Promise.resolve();
}

function setup() {
  TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
  const store = TestBed.inject(StudentsStore);
  const http = TestBed.inject(HttpTestingController);
  const sent: TestRequest[] = [];
  /** Every request the store has sent so far, in order. Effects run on tick: that is when httpResource sends. */
  const requests = () => {
    TestBed.tick();
    sent.push(...http.match(() => true));
    return sent;
  };
  const last = () => {
    const request = requests().at(-1);
    if (!request) throw new Error('The store has sent no request yet');
    return request;
  };
  const params = (request: TestRequest) => ({
    url: request.request.url,
    q: request.request.params.get('q'),
    page: request.request.params.get('page'),
    size: request.request.params.get('size'),
  });
  const respond = async (request: TestRequest, body: StudentsPage) => {
    request.flush(body);
    await flush();
  };
  const fail = async (request: TestRequest) => {
    request.flush('Server error', { status: 500, statusText: 'Server Error' });
    await flush();
  };
  return { store, requests, last, params, respond, fail };
}

const anna: Student = { id: 1, name: 'Anna Petrova', group: 'FE-12' };
const andrew: Student = { id: 2, name: 'Andrew Kim', group: 'FE-14' };
const page = (items: Student[], total: number): StudentsPage => ({ items, total });

describe('StudentsStore: request params', () => {
  it('a query shorter than 2 characters sends nothing; students is empty and loading is false', () => {
    const { store, requests } = setup();
    store.setQuery(' a ');
    expect(requests()).toHaveLength(0);
    expect(store.queryTooShort()).toBe(true);
    expect(store.students()).toEqual([]);
    expect(store.loading()).toBe(false);
  });

  it('a query sends GET /api/students with the trimmed query, page 1 and size 10', () => {
    const { store, requests, last, params } = setup();
    store.setQuery('  an ');
    expect(requests()).toHaveLength(1);
    expect(last().request.method).toBe('GET');
    expect(params(last())).toEqual({ url: '/api/students', q: 'an', page: '1', size: '10' });
    expect(store.loading()).toBe(true);
  });

  it('the response fills students and pageCount', async () => {
    const { store, last, respond } = setup();
    store.setQuery('an');
    await respond(last(), page([anna, andrew], 25));
    expect(store.students()).toEqual([anna, andrew]);
    expect(store.pageCount()).toBe(3);
    expect(store.loading()).toBe(false);
  });

  it('nextPage and prevPage move between 1 and pageCount and send the new page', async () => {
    const { store, requests, last, params, respond } = setup();
    store.setQuery('an');
    store.prevPage();
    expect(store.page()).toBe(1);
    await respond(last(), page([anna], 15));
    store.nextPage();
    expect(params(last()).page).toBe('2');
    expect(store.pageCount()).toBe(2);
    await respond(last(), page([andrew], 15));
    store.nextPage();
    expect(store.page()).toBe(2);
    expect(requests()).toHaveLength(2);
    store.prevPage();
    expect(params(last()).page).toBe('1');
  });

  it('a new query while on page 3 sends one request, with page 1', async () => {
    const { store, requests, last, params, respond } = setup();
    store.setQuery('an');
    await respond(last(), page([anna], 30));
    store.nextPage();
    await respond(last(), page([anna], 30));
    store.nextPage();
    await respond(last(), page([anna], 30));
    expect(requests()).toHaveLength(3);
    store.setQuery('and');
    expect(requests()).toHaveLength(4);
    expect(params(last())).toMatchObject({ q: 'and', page: '1' });
    expect(store.page()).toBe(1);
  });

  it('a trailing space does not send the same request again', async () => {
    const { store, requests, last, respond } = setup();
    store.setQuery('an');
    await respond(last(), page([anna], 1));
    store.setQuery('an ');
    expect(requests()).toHaveLength(1);
    expect(store.students()).toEqual([anna]);
  });
});

describe('StudentsStore: cancellation', () => {
  it('changing the query while a request runs cancels it; the new request stays open', () => {
    const { store, requests } = setup();
    store.setQuery('an');
    requests();
    store.setQuery('and');
    const [first, second] = requests();
    expect(first?.cancelled).toBe(true);
    expect(second?.cancelled).toBe(false);
    expect(store.loading()).toBe(true);
  });

  it('shortening the query below 2 characters cancels the request in flight and clears the list', async () => {
    const { store, requests, last, respond } = setup();
    store.setQuery('an');
    await respond(last(), page([anna], 1));
    store.setQuery('and');
    const inFlight = last();
    store.setQuery('a');
    expect(requests()).toHaveLength(2);
    expect(inFlight.cancelled).toBe(true);
    expect(store.students()).toEqual([]);
    expect(store.loading()).toBe(false);
  });

  it('a server error sets failed, students is empty and nothing throws; the next query clears failed', async () => {
    const { store, last, fail } = setup();
    store.setQuery('an');
    await fail(last());
    expect(store.failed()).toBe(true);
    expect(() => store.students()).not.toThrow();
    expect(store.students()).toEqual([]);
    expect(store.pageCount()).toBe(0);
    store.setQuery('ann');
    last();
    expect(store.failed()).toBe(false);
  });
});

describe('StudentsPageComponent', () => {
  function render() {
    const ctx = setup();
    const fixture = TestBed.createComponent(StudentsPageComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const byId = (id: string) => el.querySelector<HTMLElement>(`[data-testid="${id}"]`);
    const button = (id: string) => {
      const found = byId(id);
      if (!found) throw new Error(`No element with data-testid="${id}" on the page`);
      return found as HTMLButtonElement;
    };
    const type = (text: string) => {
      const input = el.querySelector('input') as HTMLInputElement;
      input.value = text;
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };
    const refresh = async () => {
      await flush();
      fixture.detectChanges();
    };
    return { ...ctx, el, byId, button, type, refresh, fixture };
  }

  it('shows the hint until the query is long enough, then Loading… and the list', async () => {
    const { el, byId, type, last, respond, refresh } = render();
    expect(byId('hint')?.textContent).toContain('Type at least 2 characters');
    type('a');
    expect(byId('hint')).not.toBeNull();
    type('an');
    expect(byId('hint')).toBeNull();
    await respond(last(), page([anna, andrew], 2));
    await refresh();
    expect(byId('loading')).toBeNull();
    expect([...el.querySelectorAll('li')].map((li) => li.textContent?.trim())).toEqual([
      'Anna Petrova (FE-12)',
      'Andrew Kim (FE-14)',
    ]);
  });

  it('shows Page 1 of 3; Prev is disabled on the first page, Next on the last', async () => {
    const { byId, button, type, last, params, respond, refresh, fixture } = render();
    type('an');
    expect(byId('loading')?.textContent).toContain('Loading…');
    await respond(last(), page([anna], 25));
    await refresh();
    expect(byId('page')?.textContent).toContain('Page 1 of 3');
    expect(button('prev').disabled).toBe(true);
    button('next').click();
    fixture.detectChanges();
    expect(byId('page')?.textContent).toContain('Page 2 of 3');
    await respond(last(), page([anna], 25));
    await refresh();
    button('next').click();
    fixture.detectChanges();
    expect(params(last()).page).toBe('3');
    await respond(last(), page([andrew], 25));
    await refresh();
    expect(byId('page')?.textContent).toContain('Page 3 of 3');
    expect(button('next').disabled).toBe(true);
    expect(button('prev').disabled).toBe(false);
  });

  it('shows Failed to load students when the server answers with an error', async () => {
    const { byId, type, last, fail, refresh } = render();
    type('an');
    await fail(last());
    await refresh();
    expect(byId('error')?.textContent).toContain('Failed to load students');
  });
});

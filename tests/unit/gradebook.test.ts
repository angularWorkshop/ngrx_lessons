import { TestBed } from '@angular/core/testing';
import { Store, provideStore } from '@ngxs/store';
import type { Observable } from 'rxjs';

import { ClearGroup, SelectGroup } from '../../src/gradebook.actions';
import { GradebookPageComponent } from '../../src/gradebook-page.component';
import { GradebookState, type GradebookStateModel } from '../../src/gradebook.state';
import { StudentsApi } from '../../src/students-api';
import { FakeStudentsApi, GROUP_A, GROUP_B } from './fake-api';

function setup() {
  const api = new FakeStudentsApi();
  TestBed.configureTestingModule({
    providers: [provideStore([GradebookState]), { provide: StudentsApi, useValue: api }],
  });
  const store = TestBed.inject(Store);
  const gradebook = () => store.snapshot().gradebook as GradebookStateModel;
  return { api, store, gradebook };
}

/** Subscribes to the result of dispatch and records what it emitted and how it ended. */
function watch(result: Observable<void>) {
  const outcome = { emitted: false, completed: false };
  result.subscribe({ next: () => (outcome.emitted = true), complete: () => (outcome.completed = true) });
  return outcome;
}

const names = (students: { name: string }[]) => students.map((s) => s.name);

describe('GradebookState: one request', () => {
  it('SelectGroup sets the group, status "loading", clears the old list and requests the students', () => {
    const { api, store, gradebook } = setup();
    store.dispatch(new SelectGroup(1));
    api.respond(0, GROUP_A);
    store.dispatch(new SelectGroup(2));
    expect(gradebook()).toEqual({ groupId: 2, students: [], status: 'loading', error: null });
    expect(api.call(1).groupId).toBe(2);
  });

  it('a response sets the students and status "loaded"', () => {
    const { api, store, gradebook } = setup();
    store.dispatch(new SelectGroup(1));
    api.respond(0, GROUP_A);
    expect(names(gradebook().students)).toEqual(['Anna Petrova', 'Ivan Sokolov']);
    expect(gradebook().status).toBe('loaded');
  });

  it('an error sets status "error" and the message', () => {
    const { api, store, gradebook } = setup();
    store.dispatch(new SelectGroup(1));
    api.fail(0, new Error('Server unavailable'));
    expect(gradebook().status).toBe('error');
    expect(gradebook().error).toBe('Server unavailable');
  });
});

describe('GradebookState: fast switching', () => {
  it('a new SelectGroup cancels the request in flight, the new one stays', () => {
    const { api, store } = setup();
    store.dispatch(new SelectGroup(1));
    store.dispatch(new SelectGroup(2));
    expect(api.call(0).canceled).toBe(true);
    expect(api.call(1).canceled).toBe(false);
  });

  it('the screen keeps the students of the last group', () => {
    const { api, store, gradebook } = setup();
    store.dispatch(new SelectGroup(1));
    store.dispatch(new SelectGroup(2));
    api.respond(1, GROUP_B);
    api.respond(0, GROUP_A);
    expect(gradebook().groupId).toBe(2);
    expect(names(gradebook().students)).toEqual(['Oleg Smirnov']);
  });

  it('a canceled SelectGroup completes without emitting, the last one emits', () => {
    const { api, store } = setup();
    const first = watch(store.dispatch(new SelectGroup(1)));
    const second = watch(store.dispatch(new SelectGroup(2)));
    expect(first).toEqual({ emitted: false, completed: true });
    api.respond(1, GROUP_B);
    expect(second).toEqual({ emitted: true, completed: true });
  });

  it('ClearGroup resets the gradebook, and the late response of the group in flight changes nothing', () => {
    const { api, store, gradebook } = setup();
    store.dispatch(new SelectGroup(1));
    store.dispatch(new ClearGroup());
    expect(gradebook()).toEqual({ groupId: null, students: [], status: 'idle', error: null });
    api.respond(0, GROUP_A);
    expect(gradebook()).toEqual({ groupId: null, students: [], status: 'idle', error: null });
  });

  it('a late error of a cleared group changes nothing', () => {
    const { api, store, gradebook } = setup();
    store.dispatch(new SelectGroup(1));
    store.dispatch(new ClearGroup());
    api.fail(0, new Error('Timeout'));
    expect(gradebook().status).toBe('idle');
    expect(gradebook().error).toBeNull();
  });

  it('ClearGroup after an error clears the error', () => {
    const { api, store, gradebook } = setup();
    store.dispatch(new SelectGroup(1));
    api.fail(0, new Error('Server unavailable'));
    store.dispatch(new ClearGroup());
    expect(gradebook().error).toBeNull();
    expect(gradebook().status).toBe('idle');
  });
});

describe('GradebookPageComponent', () => {
  function render() {
    const ctx = setup();
    const fixture = TestBed.createComponent(GradebookPageComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const click = (selector: string) => {
      (el.querySelector(selector) as HTMLButtonElement | null)?.click();
      fixture.detectChanges();
    };
    const items = () => [...el.querySelectorAll('li')].map((li) => li.textContent?.trim());
    return { ...ctx, fixture, el, click, items };
  }

  it('a group button loads its students: Loading… first, then the list', () => {
    const { api, fixture, el, click, items } = render();
    click('[data-group="1"]');
    expect(el.querySelector('[data-testid="loading"]')?.textContent).toBe('Loading…');
    expect(el.querySelector('[data-group="1"]')?.classList.contains('active')).toBe(true);
    api.respond(0, GROUP_A);
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="loading"]')).toBeNull();
    expect(items()).toEqual(['Anna Petrova', 'Ivan Sokolov']);
  });

  it('fast clicks show the students of the last group only', () => {
    const { api, fixture, click, items } = render();
    click('[data-group="1"]');
    click('[data-group="2"]');
    api.respond(1, GROUP_B);
    api.respond(0, GROUP_A);
    fixture.detectChanges();
    expect(items()).toEqual(['Oleg Smirnov']);
  });

  it('Clear empties the list and shows no error', () => {
    const { api, fixture, el, click, items } = render();
    click('[data-group="2"]');
    api.fail(0, new Error('Server unavailable'));
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="error"]')?.textContent).toBe('Failed to load: Server unavailable');
    click('[data-testid="clear"]');
    expect(el.querySelector('[data-testid="error"]')).toBeNull();
    expect(items()).toEqual([]);
  });
});

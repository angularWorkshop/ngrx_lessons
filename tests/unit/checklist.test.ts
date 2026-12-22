import { TestBed } from '@angular/core/testing';
import { getState } from '@ngrx/signals';
import { ActionsSubject, type Action } from '@ngrx/store';

import { CHECKLIST, type Checklist } from '../../src/checklist';
import { ChecklistComponent } from '../../src/checklist.component';
import { provideServiceChecklist, provideSignalChecklist, provideStoreChecklist } from '../../src/providers';
import { SignalChecklist } from '../../src/signal-checklist';

const IMPLEMENTATIONS = [
  { name: 'service store', provide: provideServiceChecklist },
  { name: 'SignalStore', provide: provideSignalChecklist },
  { name: 'NgRx Store', provide: provideStoreChecklist },
];

const ids = (checklist: Checklist) => checklist.visible().map((lesson) => lesson.id);

describe.each(IMPLEMENTATIONS)('$name', ({ provide }) => {
  function setup(): Checklist {
    TestBed.configureTestingModule({ providers: provide() });
    return TestBed.inject(CHECKLIST);
  }

  it('starts with every lesson, filter "all" and 3 lessons left', () => {
    const checklist = setup();
    expect(ids(checklist)).toEqual([1, 2, 3, 4]);
    expect(checklist.filter()).toBe('all');
    expect(checklist.remaining()).toBe(3);
  });

  it('toggle(id) flips one lesson and the counter follows, the other lessons keep their objects', () => {
    const checklist = setup();
    const before = checklist.lessons();
    checklist.toggle(2);
    expect(checklist.lessons()[1]?.done).toBe(true);
    expect(checklist.remaining()).toBe(2);
    expect(checklist.lessons()[0]).toBe(before[0]);
    checklist.toggle(2);
    expect(checklist.remaining()).toBe(3);
  });

  it('setFilter shows only unfinished or only finished lessons, and the list follows toggles', () => {
    const checklist = setup();
    checklist.setFilter('todo');
    expect(ids(checklist)).toEqual([2, 3, 4]);
    checklist.setFilter('done');
    expect(ids(checklist)).toEqual([1]);
    checklist.toggle(3);
    expect(ids(checklist)).toEqual([1, 3]);
    expect(checklist.filter()).toBe('done');
  });

  it('the same component works on top of it', () => {
    TestBed.configureTestingModule({ providers: provide() });
    const fixture = TestBed.createComponent(ChecklistComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const remaining = () => el.querySelector('[data-testid="remaining"]')?.textContent?.trim();
    expect(remaining()).toBe('3 left');
    (el.querySelectorAll('input[type="checkbox"]')[1] as HTMLInputElement).click();
    fixture.detectChanges();
    expect(remaining()).toBe('2 left');
    (el.querySelector('[data-filter="done"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect([...el.querySelectorAll('li')].map((li) => li.textContent?.trim())).toEqual(['Signals', 'Service store']);
  });
});

describe('what differs', () => {
  it('SignalStore keeps only lessons and filter as state, the rest is computed', () => {
    TestBed.configureTestingModule({ providers: provideSignalChecklist() });
    const store = TestBed.inject(SignalChecklist);
    store.toggle(4);
    expect(Object.keys(getState(store)).sort()).toEqual(['filter', 'lessons']);
    expect(getState(store).lessons[3]?.done).toBe(true);
  });

  it('NgRx Store: every change is an action in the stream', () => {
    TestBed.configureTestingModule({ providers: provideStoreChecklist() });
    const checklist = TestBed.inject(CHECKLIST);
    const actions: Action[] = [];
    TestBed.inject(ActionsSubject).subscribe((action) => actions.push(action));
    checklist.toggle(3);
    checklist.setFilter('todo');
    expect(actions.slice(-2)).toEqual([
      { type: '[Checklist] Lesson Toggled', id: 3 },
      { type: '[Checklist] Filter Changed', filter: 'todo' },
    ]);
  });
});

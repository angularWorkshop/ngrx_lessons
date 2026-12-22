import { computed, type Signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { RosterPageComponent } from '../../src/roster-page.component';
import { RosterStore } from '../../src/roster-store';

const names = (list: readonly { name: string }[]) => list.map((s) => s.name);

/** A computed that reads `source` and counts how many times it had to run. */
function watch<T>(source: Signal<T>) {
  let runs = 0;
  const reader = computed(() => {
    runs++;
    return source();
  });
  reader();
  return { read: () => reader(), runs: () => runs };
}

function setup() {
  return TestBed.inject(RosterStore);
}

describe('RosterStore: derived data', () => {
  it('starts with every student by name, counters over everyone, the groups and the average', () => {
    const roster = setup();
    expect(names(roster.visible())).toEqual([
      'Anna Petrova', 'Boris Ivanov', 'Chen Wei', 'Daria Smirnova',
      'Elena Kuznetsova', 'Farid Aliyev', 'Gleb Orlov', 'Hanna Mueller',
    ]);
    expect(roster.counts()).toEqual({ total: 8, completed: 1, atRisk: 3, inProgress: 4 });
    expect(roster.groups()).toEqual(['A', 'B', 'C']);
    expect(roster.averageProgress()).toBe(48);
  });

  it('the group filter limits visible and the average, but not the counters', () => {
    const roster = setup();
    roster.setGroup('B');
    expect(names(roster.visible())).toEqual(['Boris Ivanov', 'Daria Smirnova', 'Hanna Mueller']);
    expect(roster.averageProgress()).toBe(49);
    expect(roster.counts().total).toBe(8);
  });

  it('search ignores case and surrounding spaces and works together with the group', () => {
    const roster = setup();
    roster.setQuery('  OV ');
    expect(names(roster.visible())).toEqual(['Anna Petrova', 'Boris Ivanov', 'Daria Smirnova', 'Elena Kuznetsova', 'Gleb Orlov']);
    roster.setGroup('A');
    roster.setQuery('an');
    expect(names(roster.visible())).toEqual(['Anna Petrova']);
  });

  it('sorting by progress puts the highest first, equal progress goes by name', () => {
    const roster = setup();
    roster.setProgress(7, 92);
    roster.setSort('progress');
    expect(names(roster.visible())).toEqual([
      'Daria Smirnova', 'Anna Petrova', 'Gleb Orlov', 'Chen Wei',
      'Hanna Mueller', 'Elena Kuznetsova', 'Boris Ivanov', 'Farid Aliyev',
    ]);
  });

  it('nothing matches: visible is empty and the average is 0, not NaN', () => {
    const roster = setup();
    roster.setQuery('zzz');
    expect(roster.visible()).toEqual([]);
    expect(roster.averageProgress()).toBe(0);
  });

  it('setProgress clamps to 0..100 and updates counters, visible and the average', () => {
    const roster = setup();
    roster.setProgress(2, 140);
    roster.setProgress(6, -5);
    expect(roster.students().find((s) => s.id === 2)?.progress).toBe(100);
    expect(roster.counts()).toEqual({ total: 8, completed: 2, atRisk: 2, inProgress: 4 });
    expect(roster.averageProgress()).toBe(58);
  });
});

describe('RosterStore: each derived value depends only on what it needs', () => {
  it('a reader of counts does not run again on search, group or sort changes, and runs after setProgress', () => {
    const roster = setup();
    const counts = watch(roster.counts);
    roster.setQuery('an');
    roster.setGroup('A');
    roster.setSort('progress');
    counts.read();
    expect(counts.runs()).toBe(1);
    roster.setProgress(3, 100);
    expect(counts.read().completed).toBe(2);
    expect(counts.runs()).toBe(2);
  });

  it('a reader of groups does not run again on filter changes', () => {
    const roster = setup();
    const groups = watch(roster.groups);
    roster.setQuery('chen');
    roster.setGroup('C');
    roster.setSort('progress');
    groups.read();
    expect(groups.runs()).toBe(1);
  });

  it('a reader of visible does not run again when the query changes only in case or spaces', () => {
    const roster = setup();
    roster.setQuery('ann');
    const visible = watch(roster.visible);
    roster.setQuery('Ann ');
    roster.setQuery(' ANN');
    visible.read();
    expect(visible.runs()).toBe(1);
    roster.setQuery('anna');
    visible.read();
    expect(visible.runs()).toBe(2);
  });
});

describe('RosterPageComponent', () => {
  function render() {
    const fixture = TestBed.createComponent(RosterPageComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const find = <T extends HTMLElement>(testId: string) => el.querySelector<T>(`[data-testid="${testId}"]`);
    const text = (testId: string) => find(testId)?.textContent?.replace(/\s+/g, ' ').trim() ?? null;
    const rows = () => [...el.querySelectorAll('[data-testid="student"] td:first-child')].map((td) => td.textContent?.trim());
    const fire = (testId: string, value: string, event: string) => {
      const field = find<HTMLInputElement | HTMLSelectElement>(testId);
      if (!field) throw new Error(`No field with data-testid="${testId}"`);
      field.value = value;
      field.dispatchEvent(new Event(event));
      fixture.detectChanges();
    };
    const click = (testId: string) => {
      find(testId)?.click();
      fixture.detectChanges();
    };
    return { find, text, rows, fire, click };
  }

  it('shows the counters, the rows, the group options and the footer', () => {
    const page = render();
    expect(page.text('completed')).toBe('Completed: 1');
    expect(page.text('at-risk')).toBe('At risk: 3');
    expect(page.rows()).toHaveLength(8);
    const options = [...(page.find<HTMLSelectElement>('group')?.options ?? [])].map((o) => o.value);
    expect(options).toEqual(['all', 'A', 'B', 'C']);
    expect(page.text('footer')).toBe('Showing 8 of 8 · average 48%');
  });

  it('search, group and sort change the rows and the footer, the counters stay', () => {
    const page = render();
    page.fire('group', 'C', 'change');
    page.click('sort-progress');
    expect(page.rows()).toEqual(['Gleb Orlov', 'Elena Kuznetsova']);
    expect(page.text('footer')).toBe('Showing 2 of 8 · average 46%');
    page.fire('search', 'gleb', 'input');
    expect(page.rows()).toEqual(['Gleb Orlov']);
    expect(page.text('at-risk')).toBe('At risk: 3');
  });

  it('when nothing matches the table is replaced by No students match', () => {
    const page = render();
    page.fire('search', 'nobody', 'input');
    expect(page.rows()).toEqual([]);
    expect(page.text('empty')).toBe('No students match');
    expect(page.text('footer')).toBe('Showing 0 of 8 · average 0%');
  });
});

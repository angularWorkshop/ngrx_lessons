import { TestBed } from '@angular/core/testing';
import { getState, patchState, signalStore } from '@ngrx/signals';
import { removeEntity, setAllEntities, updateEntity, withEntities } from '@ngrx/signals/entities';
import { unprotected } from '@ngrx/signals/testing';

import { setSelectedId, withSelectedEntity } from '../../src/selected-entity.feature';
import { StudentsApi, type Student } from '../../src/students-api';
import { StudentsPageComponent } from '../../src/students-page.component';
import { StudentsStore } from '../../src/students-store';

interface Course {
  id: string;
  title: string;
}

const courses: Course[] = [
  { id: 'ng', title: 'Angular Basics' },
  { id: 'rx', title: 'RxJS in Practice' },
];

const students: Student[] = [
  { id: 11, name: 'Anna Petrova', email: 'anna@example.com', progress: 80 },
  { id: 12, name: 'Boris Kim', email: 'boris@example.com', progress: 45 },
  { id: 13, name: 'Maria Ivanova', email: 'maria@example.com', progress: 100 },
];

describe('withSelectedEntity on any entity store', () => {
  const CoursesStore = signalStore(withEntities<Course>(), withSelectedEntity<Course>());

  function setup() {
    TestBed.configureTestingModule({ providers: [CoursesStore] });
    const store = TestBed.inject(CoursesStore);
    patchState(unprotected(store), setAllEntities(courses));
    return store;
  }

  it('adds selectedId: null to the state, selectedEntity is null', () => {
    const store = setup();
    expect(getState(store)).toEqual({ ids: ['ng', 'rx'], entityMap: { ng: courses[0], rx: courses[1] }, selectedId: null });
    expect(store.selectedEntity()).toBeNull();
  });

  it('setSelectedId returns a part of the state; selectedEntity is the entity from entityMap', () => {
    const store = setup();
    expect(setSelectedId('rx')).toEqual({ selectedId: 'rx' });
    patchState(unprotected(store), setSelectedId('rx'));
    expect(store.selectedEntity()).toBe(store.entityMap()['rx']);
    patchState(unprotected(store), setSelectedId(null));
    expect(store.selectedEntity()).toBeNull();
  });

  it('selectedEntity follows updates of the selected entity', () => {
    const store = setup();
    patchState(unprotected(store), setSelectedId('ng'));
    patchState(unprotected(store), updateEntity({ id: 'ng', changes: { title: 'Angular Essentials' } }));
    expect(store.selectedEntity()).toEqual({ id: 'ng', title: 'Angular Essentials' });
  });

  it('selectedEntity is null when the selected id is not in the collection', () => {
    const store = setup();
    patchState(unprotected(store), setSelectedId('rx'));
    patchState(unprotected(store), removeEntity('rx'));
    expect(store.selectedEntity()).toBeNull();
  });
});

describe('StudentsStore', () => {
  function setup() {
    const api = { listGroup: vi.fn(async () => students) };
    TestBed.configureTestingModule({ providers: [{ provide: StudentsApi, useValue: api }] });
    const store = TestBed.inject(StudentsStore);
    patchState(unprotected(store), setAllEntities(students));
    return { api, store };
  }

  it('select picks a student, an unknown id keeps the current selection', () => {
    const { store } = setup();
    store.select(12);
    expect(store.selectedEntity()?.name).toBe('Boris Kim');
    store.select(99);
    expect(store.selectedId()).toBe(12);
  });

  it('selectNext and selectPrevious move in list order and stop at the ends', () => {
    const { store } = setup();
    store.selectNext();
    expect(store.selectedId()).toBe(11);
    store.selectNext();
    store.selectNext();
    store.selectNext();
    expect(store.selectedId()).toBe(13);
    store.selectPrevious();
    expect(store.selectedId()).toBe(12);
  });

  it('removing the selected student clears the selection, removing another keeps it', () => {
    const { store } = setup();
    store.select(12);
    store.remove(11);
    expect(store.selectedId()).toBe(12);
    store.remove(12);
    expect(store.selectedId()).toBeNull();
    expect(store.ids()).toEqual([13]);
  });

  it('load replaces the students and clears the selection', async () => {
    const { api, store } = setup();
    store.select(13);
    await store.load(2);
    expect(api.listGroup).toHaveBeenCalledWith(2);
    expect(store.selectedId()).toBeNull();
    expect(store.ids()).toEqual([11, 12, 13]);
  });
});

describe('StudentsPageComponent', () => {
  it('click selects a student: the row gets the selected class and the details show', () => {
    const api = { listGroup: async () => students };
    TestBed.configureTestingModule({ providers: [{ provide: StudentsApi, useValue: api }] });
    const store = TestBed.inject(StudentsStore);
    patchState(unprotected(store), setAllEntities(students));
    const fixture = TestBed.createComponent(StudentsPageComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="empty"]')?.textContent?.trim()).toBe('No student selected');

    const rows = [...el.querySelectorAll('[data-testid="student"]')] as HTMLElement[];
    rows[1]?.click();
    fixture.detectChanges();
    expect(rows[1]?.classList.contains('selected')).toBe(true);
    expect(el.querySelectorAll('.selected')).toHaveLength(1);
    expect(el.querySelector('[data-testid="details"] h2')?.textContent?.trim()).toBe('Boris Kim');
    expect(el.querySelector('[data-testid="details"] p')?.textContent?.trim()).toBe('boris@example.com · 45%');
    expect(el.querySelector('[data-testid="empty"]')).toBeNull();
  });
});

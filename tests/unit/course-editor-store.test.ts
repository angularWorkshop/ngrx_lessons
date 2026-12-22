import { TestBed } from '@angular/core/testing';
import { getState, patchState } from '@ngrx/signals';
import { setAllEntities } from '@ngrx/signals/entities';
import { unprotected } from '@ngrx/signals/testing';

import { CourseApi, type Lesson, type Section } from '../../src/course-api';
import { CourseEditorStore, lessonConfig, sectionConfig } from '../../src/course-editor-store';
import { CourseOutlineComponent } from '../../src/course-outline.component';

const sections: Section[] = [
  { id: 1, title: 'Basics' },
  { id: 2, title: 'Signals' },
];
const lessons: Lesson[] = [
  { id: 1, sectionId: 1, title: 'Setup' },
  { id: 2, sectionId: 2, title: 'signal and computed' },
  { id: 3, sectionId: 2, title: 'effect' },
];

function setup(seed = true) {
  const api = { loadOutline: vi.fn(async () => ({ sections, lessons })) };
  TestBed.configureTestingModule({ providers: [{ provide: CourseApi, useValue: api }] });
  const store = TestBed.inject(CourseEditorStore);
  if (seed) patchState(unprotected(store), setAllEntities(sections, sectionConfig), setAllEntities(lessons, lessonConfig));
  return { api, store };
}

const outlineTitles = (store: ReturnType<typeof setup>['store']) =>
  store.outline().map((s) => [s.title, s.lessons.map((l) => l.title)]);

describe('CourseEditorStore: two named collections', () => {
  it('the state has two collections with prefixed names and nothing else', () => {
    const { store } = setup(false);
    expect(getState(store)).toEqual({ sectionEntityMap: {}, sectionIds: [], lessonEntityMap: {}, lessonIds: [] });
  });

  it('load fills both collections from the API', async () => {
    const { api, store } = setup(false);
    await store.load(5);
    expect(api.loadOutline).toHaveBeenCalledWith(5);
    expect(store.sectionIds()).toEqual([1, 2]);
    expect(store.lessonIds()).toEqual([1, 2, 3]);
    expect(store.sectionEntityMap()[1]?.title).toBe('Basics');
    expect(store.lessonEntityMap()[1]?.title).toBe('Setup');
  });

  it('outline groups lessons under their sections, in collection order', () => {
    const { store } = setup();
    expect(outlineTitles(store)).toEqual([
      ['Basics', ['Setup']],
      ['Signals', ['signal and computed', 'effect']],
    ]);
  });

  it('addSection and addLesson take the next id inside their own collection', () => {
    const { store } = setup();
    store.addSection('Stores');
    store.addLesson(3, 'Service store');
    expect(store.sectionEntityMap()[3]).toEqual({ id: 3, title: 'Stores' });
    expect(store.lessonEntityMap()[4]).toEqual({ id: 4, sectionId: 3, title: 'Service store' });
    expect(outlineTitles(store).at(-1)).toEqual(['Stores', ['Service store']]);
  });

  it('addLesson and moveLesson to a missing section change nothing', () => {
    const { store } = setup();
    const lessonMap = store.lessonEntityMap();
    store.addLesson(99, 'Lost lesson');
    store.moveLesson(1, 99);
    expect(store.lessonEntityMap()).toBe(lessonMap);
  });
});

describe('CourseEditorStore: updates touch only their collection', () => {
  it('renameLesson changes the lesson and leaves the section with the same id alone', () => {
    const { store } = setup();
    const sectionMap = store.sectionEntityMap();
    const lessonIds = store.lessonIds();
    store.renameLesson(1, 'Project setup');
    expect(store.lessonEntityMap()[1]?.title).toBe('Project setup');
    expect(store.sectionEntityMap()).toBe(sectionMap);
    expect(store.sectionEntityMap()[1]?.title).toBe('Basics');
    expect(store.lessonIds()).toBe(lessonIds);
  });

  it('moveLesson moves a lesson to another section', () => {
    const { store } = setup();
    store.moveLesson(3, 1);
    expect(outlineTitles(store)).toEqual([
      ['Basics', ['Setup', 'effect']],
      ['Signals', ['signal and computed']],
    ]);
  });

  it('removeSection removes the section together with its lessons', () => {
    const { store } = setup();
    store.removeSection(2);
    expect(store.sectionIds()).toEqual([1]);
    expect(store.lessonIds()).toEqual([1]);
    expect(store.lessonEntityMap()[2]).toBeUndefined();
    expect(store.lessonEntityMap()[3]).toBeUndefined();
  });

  it('removeSection does not remove a lesson whose id equals the section id', () => {
    const { store } = setup();
    store.removeSection(1);
    expect(store.lessonIds()).toEqual([2, 3]);
    expect(store.sectionIds()).toEqual([2]);
  });
});

describe('CourseOutlineComponent', () => {
  it('shows sections with lesson counts and lessons, Remove section removes a section with its lessons', () => {
    const { store } = setup();
    const fixture = TestBed.createComponent(CourseOutlineComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const headings = () => [...el.querySelectorAll('[data-testid="section"] h2')].map((h) => h.textContent?.trim());
    expect(headings()).toEqual(['Basics (1)', 'Signals (2)']);
    expect([...el.querySelectorAll('li')].map((li) => li.textContent?.trim())).toEqual(['Setup', 'signal and computed', 'effect']);
    expect(el.querySelector('[data-testid="totals"]')?.textContent?.trim()).toBe('Sections: 2 · Lessons: 3');

    const remove = el.querySelectorAll('[data-testid="section"]')[1]?.querySelector('button') as HTMLButtonElement;
    remove.click();
    fixture.detectChanges();
    expect(headings()).toEqual(['Basics (1)']);
    expect(el.querySelector('[data-testid="totals"]')?.textContent?.trim()).toBe('Sections: 1 · Lessons: 1');
    expect(store.lessonIds()).toEqual([1]);
  });
});

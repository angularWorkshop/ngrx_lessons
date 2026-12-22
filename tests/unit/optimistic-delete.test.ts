import { TestBed } from '@angular/core/testing';
import { provideEffects } from '@ngrx/effects';
import { type Action, ScannedActionsSubject, Store, provideState, provideStore } from '@ngrx/store';
import { Subject } from 'rxjs';

import { MaterialsApi } from '../../src/materials-api';
import { MaterialsPageActions } from '../../src/materials.actions';
import * as materialsEffects from '../../src/materials.effects';
import { materialsFeature } from '../../src/materials.feature';
import type { Material } from '../../src/materials.models';
import { MaterialsPageComponent } from '../../src/materials-page.component';

/** One request to the fake API: the test answers or fails it when it wants. */
class Call<T> {
  readonly response = new Subject<T>();
  constructor(readonly id?: number) {}
  /** Someone still waits for the answer: the request was not canceled. */
  get active(): boolean {
    return this.response.observed;
  }
  answer(value: T): void {
    this.response.next(value);
    this.response.complete();
  }
  fail(message: string): void {
    this.response.error(new Error(message));
  }
}

class FakeMaterialsApi implements MaterialsApi {
  readonly loads: Call<Material[]>[] = [];
  readonly deletes: Call<void>[] = [];

  load() {
    const call = new Call<Material[]>();
    this.loads.push(call);
    return call.response.asObservable();
  }

  delete(id: number) {
    const call = new Call<void>(id);
    this.deletes.push(call);
    return call.response.asObservable();
  }
}

function at<T>(list: T[], index: number, what: string): T {
  const item = list[index];
  if (!item) throw new Error(`Expected ${what} #${index + 1}, but there were only ${list.length}`);
  return item;
}

const intro: Material = { id: 1, title: 'Intro slides', kind: 'pdf' };
const lecture: Material = { id: 2, title: 'Lecture recording', kind: 'video' };
const reading: Material = { id: 3, title: 'Further reading', kind: 'link' };
const homework: Material = { id: 4, title: 'Homework checklist', kind: 'pdf' };

function setup() {
  const api = new FakeMaterialsApi();
  TestBed.configureTestingModule({
    providers: [
      provideStore(),
      provideState(materialsFeature),
      provideEffects(materialsEffects),
      { provide: MaterialsApi, useValue: api },
    ],
  });
  const store = TestBed.inject(Store);
  const results: Action[] = [];
  TestBed.inject(ScannedActionsSubject).subscribe((action) => {
    if (action.type.startsWith('[Materials API]')) results.push(action);
  });
  const all = store.selectSignal(materialsFeature.selectAllMaterials);
  const list = () => all().map((material) => material.title);
  const error = store.selectSignal(materialsFeature.selectError);
  const deletingIds = store.selectSignal(materialsFeature.selectDeletingIds);
  const remove = (material: Material) => store.dispatch(MaterialsPageActions.deleteClicked({ material }));
  return { api, store, results, list, error, deletingIds, remove };
}

function loaded() {
  const env = setup();
  env.store.dispatch(MaterialsPageActions.opened());
  at(env.api.loads, 0, 'load request').answer([intro, lecture, reading, homework]);
  return env;
}

const ALL = ['Further reading', 'Homework checklist', 'Intro slides', 'Lecture recording'];

describe('optimistic delete', () => {
  it('Delete Clicked removes the material at once, before the server answers, and sends the request', () => {
    const { api, list, deletingIds, remove } = loaded();
    remove(intro);
    expect(list()).toEqual(['Further reading', 'Homework checklist', 'Lecture recording']);
    expect(api.deletes.map((call) => call.id)).toEqual([1]);
    expect(deletingIds()).toEqual([1]);
  });

  it('when the server confirms, Material Deleted is dispatched and the material stays gone', () => {
    const { api, results, list, deletingIds, error, remove } = loaded();
    remove(intro);
    at(api.deletes, 0, 'delete request').answer();
    expect(results.map((action) => action.type)).toContain('[Materials API] Material Deleted');
    expect(list()).not.toContain('Intro slides');
    expect(deletingIds()).toEqual([]);
    expect(error()).toBeNull();
  });

  it('when the server fails, Material Delete Failed carries the material and the error text', () => {
    const { api, results, remove } = loaded();
    remove(intro);
    at(api.deletes, 0, 'delete request').fail('Server unavailable');
    expect(results.at(-1)).toEqual({
      type: '[Materials API] Material Delete Failed',
      material: intro,
      error: 'Server unavailable',
    });
  });
});

describe('rollback', () => {
  it('a failed delete puts the material back in its place by title and shows the error', () => {
    const { api, list, error, deletingIds, remove } = loaded();
    remove(intro);
    at(api.deletes, 0, 'delete request').fail('Server unavailable');
    expect(list()).toEqual(ALL);
    expect(error()).toBe('Could not delete "Intro slides": Server unavailable');
    expect(deletingIds()).toEqual([]);
  });

  it('the rollback returns only its own material: a delete that succeeded meanwhile stays done', () => {
    const { api, list, remove } = loaded();
    remove(intro);
    remove(lecture);
    at(api.deletes, 1, 'delete request').answer();
    at(api.deletes, 0, 'delete request').fail('Server unavailable');
    expect(list()).toEqual(['Further reading', 'Homework checklist', 'Intro slides']);
  });

  it('a new Delete Clicked clears the previous error', () => {
    const { api, error, remove } = loaded();
    remove(intro);
    at(api.deletes, 0, 'delete request').fail('Server unavailable');
    remove(reading);
    expect(error()).toBeNull();
  });
});

describe('several deletes at once', () => {
  it('a second delete while the first is in flight sends its own request at once', () => {
    const { api, list, deletingIds, remove } = loaded();
    remove(intro);
    remove(lecture);
    expect(api.deletes.map((call) => call.id)).toEqual([1, 2]);
    expect(list()).toEqual(['Further reading', 'Homework checklist']);
    expect(deletingIds()).toEqual([1, 2]);
  });

  it('the first request is not canceled by the second, and both results arrive in any order', () => {
    const { api, results, remove } = loaded();
    remove(intro);
    remove(lecture);
    expect(at(api.deletes, 0, 'delete request').active).toBe(true);
    at(api.deletes, 1, 'delete request').answer();
    at(api.deletes, 0, 'delete request').answer();
    expect(results.filter((action) => action.type === '[Materials API] Material Deleted')).toEqual([
      { type: '[Materials API] Material Deleted', id: 2 },
      { type: '[Materials API] Material Deleted', id: 1 },
    ]);
  });

  it('after a failed delete the effect keeps working for the next one', () => {
    const { api, list, remove } = loaded();
    remove(intro);
    at(api.deletes, 0, 'delete request').fail('Server unavailable');
    remove(reading);
    expect(api.deletes).toHaveLength(2);
    at(api.deletes, 1, 'delete request').answer();
    expect(list()).toEqual(['Homework checklist', 'Intro slides', 'Lecture recording']);
  });
});

describe('reload during a delete', () => {
  it('Materials Loaded that still has a material being deleted does not bring it back', () => {
    const { api, store, list, remove } = loaded();
    remove(intro);
    store.dispatch(MaterialsPageActions.opened());
    at(api.loads, 1, 'load request').answer([intro, lecture, reading, homework]);
    expect(list()).toEqual(['Further reading', 'Homework checklist', 'Lecture recording']);
    at(api.deletes, 0, 'delete request').answer();
    expect(list()).toEqual(['Further reading', 'Homework checklist', 'Lecture recording']);
  });
});

describe('MaterialsPageComponent', () => {
  it('Delete removes the row at once; a failed delete brings it back with the error', () => {
    const { api } = setup();
    const fixture = TestBed.createComponent(MaterialsPageComponent);
    fixture.detectChanges();
    at(api.loads, 0, 'load request').answer([intro, lecture, reading]);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    const rows = () => [...page.querySelectorAll('[data-testid="material"]')].map((row) => row.textContent?.replace('Delete', '').trim());
    expect(rows()).toEqual(['Further reading', 'Intro slides', 'Lecture recording']);

    page.querySelectorAll('button')[1]?.click();
    fixture.detectChanges();
    expect(rows()).toEqual(['Further reading', 'Lecture recording']);

    at(api.deletes, 0, 'delete request').fail('Server unavailable');
    fixture.detectChanges();
    expect(rows()).toEqual(['Further reading', 'Intro slides', 'Lecture recording']);
    expect(page.querySelector('[data-testid="error"]')?.textContent?.trim()).toBe(
      'Could not delete "Intro slides": Server unavailable',
    );
  });
});

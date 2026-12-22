import { TestBed } from '@angular/core/testing';

import { LessonsApi } from '../../src/lessons-api';
import { LessonsEditorComponent } from '../../src/lessons-editor.component';
import { LessonsStore } from '../../src/lessons-store';
import { FakeLessonsApi, flush, row } from './fake-api';

const SERVER_LIST = [row(1, 'What is state'), row(2, 'Service store'), row(3, 'Request race')];

/** Store with the first list already loaded. */
async function setup() {
  const api = new FakeLessonsApi();
  TestBed.configureTestingModule({ providers: [{ provide: LessonsApi, useValue: api }] });
  const store = TestBed.inject(LessonsStore);
  TestBed.tick();
  await api.listCall(0).resolve(SERVER_LIST);
  /** Effects run on tick: this is when a reloaded resource sends its request. */
  const listLoads = () => {
    TestBed.tick();
    return api.lists.length;
  };
  const titles = () => store.lessons().map((lesson) => lesson.title);
  return { api, store, listLoads, titles };
}

describe('LessonsStore: optimistic rename', () => {
  it('the new title is in the list at once, before the server answers; the trimmed title is sent', async () => {
    const { api, store, titles } = await setup();
    void store.rename(2, '  Signal store  ');
    expect(titles()).toEqual(['What is state', 'Signal store', 'Request race']);
    expect(store.isSaving(2)).toBe(true);
    expect(store.savingIds()).toEqual([2]);
    expect(api.renames.map((call) => [call.id, call.title])).toEqual([[2, 'Signal store']]);
  });

  it('an empty title, the same title or an unknown lesson send nothing and change nothing', async () => {
    const { api, store, titles } = await setup();
    await store.rename(2, '   ');
    await store.rename(2, ' Service store ');
    await store.rename(99, 'Ghost');
    expect(api.renames).toHaveLength(0);
    expect(titles()).toEqual(['What is state', 'Service store', 'Request race']);
    expect(store.savingIds()).toEqual([]);
  });

  it('a failed save puts the old title back and shows the error; the list is not reloaded', async () => {
    const { api, store, listLoads, titles } = await setup();
    void store.rename(2, 'fail');
    await api.renameCall(0).reject(new Error('Title rejected by the server'));
    expect(titles()).toEqual(['What is state', 'Service store', 'Request race']);
    expect(store.saveError()).toBe('Title rejected by the server');
    expect(store.isSaving(2)).toBe(false);
    expect(listLoads()).toBe(1);
  });

  it('a failed save rolls back only its own lesson', async () => {
    const { api, store, titles } = await setup();
    void store.rename(2, 'fail');
    void store.rename(1, 'State kinds');
    await api.renameCall(0).reject(new Error('Title rejected by the server'));
    expect(titles()).toEqual(['State kinds', 'Service store', 'Request race']);
    expect(store.isSaving(1)).toBe(true);
  });

  it('a new rename clears the previous save error', async () => {
    const { api, store } = await setup();
    void store.rename(2, 'fail');
    await api.renameCall(0).reject(new Error('Title rejected by the server'));
    void store.rename(3, 'Races');
    expect(store.saveError()).toBeNull();
  });
});

describe('LessonsStore: list invalidation', () => {
  it('a successful save reloads the list once, and the server list replaces the local one', async () => {
    const { api, store, listLoads, titles } = await setup();
    void store.rename(2, 'Signal store');
    await api.renameCall(0).resolve(row(2, 'Signal store', '2026-12-22T09:00:00Z'));
    expect(store.isSaving(2)).toBe(false);
    expect(listLoads()).toBe(2);
    expect(titles()).toEqual(['What is state', 'Signal store', 'Request race']);
    const fresh = [row(1, 'What is state'), row(2, 'Signal store', '2026-12-22T09:00:00Z'), row(3, 'Request race')];
    await api.listCall(1).resolve(fresh);
    expect(store.lessons()).toEqual(fresh);
  });

  it('with two saves in flight the list is reloaded once, after the last one finishes', async () => {
    const { api, store, listLoads, titles } = await setup();
    void store.rename(1, 'State kinds');
    void store.rename(3, 'Races');
    await api.renameCall(0).resolve(row(1, 'State kinds'));
    expect(listLoads()).toBe(1);
    expect(titles()).toEqual(['State kinds', 'Service store', 'Races']);
    await api.renameCall(1).resolve(row(3, 'Races'));
    expect(listLoads()).toBe(2);
  });

  it('the list is reloaded when the last save fails but an earlier one succeeded', async () => {
    const { api, store, listLoads } = await setup();
    void store.rename(1, 'State kinds');
    void store.rename(2, 'fail');
    await api.renameCall(0).resolve(row(1, 'State kinds'));
    await api.renameCall(1).reject(new Error('Title rejected by the server'));
    expect(listLoads()).toBe(2);
  });
});

describe('LessonsEditorComponent', () => {
  async function render() {
    const ctx = await setup();
    const fixture = TestBed.createComponent(LessonsEditorComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const lessonRow = (id: number) => {
      const found = el.querySelector<HTMLElement>(`[data-testid="lesson-${id}"]`);
      if (!found) throw new Error(`No row with data-testid="lesson-${id}" on the page`);
      return found;
    };
    const edit = (id: number, text: string) => {
      const input = lessonRow(id).querySelector('input') as HTMLInputElement;
      input.value = text;
      input.dispatchEvent(new Event('change'));
      fixture.detectChanges();
    };
    const refresh = async () => {
      await flush();
      fixture.detectChanges();
    };
    return { ...ctx, el, lessonRow, edit, refresh };
  }

  it('editing a title shows it at once with Saving… until the server answers', async () => {
    const { api, lessonRow, edit, refresh } = await render();
    edit(2, 'Signal store');
    expect(lessonRow(2).querySelector('[data-testid="title"]')?.textContent).toBe('Signal store');
    expect(lessonRow(2).querySelector('[data-testid="saving"]')?.textContent).toContain('Saving…');
    expect(lessonRow(1).querySelector('[data-testid="saving"]')).toBeNull();
    await api.renameCall(0).resolve(row(2, 'Signal store'));
    await refresh();
    expect(lessonRow(2).querySelector('[data-testid="saving"]')).toBeNull();
  });

  it('a failed save shows Could not save with the error and the old title', async () => {
    const { api, el, lessonRow, edit, refresh } = await render();
    edit(2, 'fail');
    await api.renameCall(0).reject(new Error('Title rejected by the server'));
    await refresh();
    expect(el.querySelector('[data-testid="save-error"]')?.textContent).toContain(
      'Could not save: Title rejected by the server',
    );
    expect(lessonRow(2).querySelector('[data-testid="title"]')?.textContent).toBe('Service store');
  });
});

import { TestBed } from '@angular/core/testing';

import { CommentsApi } from '../../src/comments-api';
import { CommentsStore } from '../../src/comments-store';
import { ThreadComponent } from '../../src/thread.component';
import { FakeCommentsApi, flush } from './fake-api';

function setup() {
  const api = new FakeCommentsApi();
  TestBed.configureTestingModule({ providers: [{ provide: CommentsApi, useValue: api }] });
  return { api, store: TestBed.inject(CommentsStore) };
}

function likeState(store: CommentsStore, id: number) {
  const comment = store.comments().find((c) => c.id === id);
  return comment ? { likes: comment.likes, likedByMe: comment.likedByMe } : null;
}
const ids = (store: CommentsStore) => store.comments().map((c) => c.id);

describe('CommentsStore: optimistic like', () => {
  it('the like shows at once, before the server answers, and the request carries the new value', () => {
    const { api, store } = setup();
    void store.like(1);
    expect(likeState(store, 1)).toEqual({ likes: 5, likedByMe: true });
    expect(store.isPending(1)).toBe(true);
    expect(api.calls).toHaveLength(1);
    expect(api.call(0)).toMatchObject({ method: 'setLike', id: 1, liked: true });
  });

  it('after success the like stays and the comment is no longer pending', async () => {
    const { api, store } = setup();
    void store.like(1);
    await api.call(0).resolve();
    expect(likeState(store, 1)).toEqual({ likes: 5, likedByMe: true });
    expect(store.isPending(1)).toBe(false);
    expect(store.error()).toBeNull();
  });

  it('a failed like is rolled back and reported', async () => {
    const { api, store } = setup();
    void store.like(1);
    await api.call(0).reject();
    expect(likeState(store, 1)).toEqual({ likes: 4, likedByMe: false });
    expect(store.error()).toBe('Could not save the like');
    expect(store.isPending(1)).toBe(false);
  });

  it('a failed unlike brings the like back', async () => {
    const { api, store } = setup();
    void store.like(2);
    expect(likeState(store, 2)).toEqual({ likes: 0, likedByMe: false });
    expect(api.call(0).liked).toBe(false);
    await api.call(0).reject();
    expect(likeState(store, 2)).toEqual({ likes: 1, likedByMe: true });
  });

  it('a second click while the like is pending sends nothing and changes nothing', () => {
    const { api, store } = setup();
    void store.like(1);
    void store.like(1);
    expect(api.calls).toHaveLength(1);
    expect(likeState(store, 1)).toEqual({ likes: 5, likedByMe: true });
  });
});

describe('CommentsStore: optimistic delete', () => {
  it('the comment disappears at once and stays gone after success', async () => {
    const { api, store } = setup();
    void store.remove(2);
    expect(ids(store)).toEqual([1, 3]);
    expect(api.call(0)).toMatchObject({ method: 'remove', id: 2 });
    await api.call(0).resolve();
    expect(ids(store)).toEqual([1, 3]);
  });

  it('a failed delete puts the comment back in its place and reports it', async () => {
    const { api, store } = setup();
    void store.remove(2);
    await api.call(0).reject();
    expect(ids(store)).toEqual([1, 2, 3]);
    expect(store.comments()[1]).toMatchObject({ id: 2, author: 'Ivan', likes: 1, likedByMe: true });
    expect(store.error()).toBe('Could not delete the comment');
  });

  it('the next action clears the error', async () => {
    const { api, store } = setup();
    void store.remove(2);
    await api.call(0).reject();
    void store.like(3);
    expect(store.error()).toBeNull();
  });
});

describe('CommentsStore: a rollback undoes only its own change', () => {
  it('a failed like does not bring back a comment deleted meanwhile, nor drop another like', async () => {
    const { api, store } = setup();
    void store.like(1);
    void store.remove(3);
    void store.like(2);
    await api.call(1).resolve();
    await api.call(2).resolve();
    await api.call(0).reject();
    expect(ids(store)).toEqual([1, 2]);
    expect(likeState(store, 1)).toEqual({ likes: 4, likedByMe: false });
    expect(likeState(store, 2)).toEqual({ likes: 0, likedByMe: false });
  });

  it('a failed delete does not undo a like made meanwhile and keeps the order by id', async () => {
    const { api, store } = setup();
    void store.remove(1);
    void store.like(3);
    void store.remove(2);
    await api.call(1).resolve();
    await api.call(2).resolve();
    await api.call(0).reject();
    expect(ids(store)).toEqual([1, 3]);
    expect(likeState(store, 3)).toEqual({ likes: 1, likedByMe: true });
  });
});

describe('ThreadComponent', () => {
  function render() {
    const ctx = setup();
    const fixture = TestBed.createComponent(ThreadComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const find = (testId: string) => el.querySelector<HTMLButtonElement>(`[data-testid="${testId}"]`);
    const click = (testId: string) => {
      find(testId)?.click();
      fixture.detectChanges();
    };
    const refresh = async () => {
      await flush();
      fixture.detectChanges();
    };
    const rows = () => el.querySelectorAll('[data-testid="comment"]').length;
    const error = () => el.querySelector('[data-testid="error"]')?.textContent?.trim() ?? null;
    return { ...ctx, find, click, refresh, rows, error };
  }

  it('the like button changes at once, is disabled while pending and rolls back with an error on failure', async () => {
    const page = render();
    page.click('like-1');
    expect(page.find('like-1')?.textContent?.trim()).toBe('♥ 5');
    expect(page.find('like-1')?.getAttribute('aria-pressed')).toBe('true');
    expect(page.find('like-1')?.disabled).toBe(true);
    await page.api.call(0).reject();
    await page.refresh();
    expect(page.find('like-1')?.textContent?.trim()).toBe('♥ 4');
    expect(page.find('like-1')?.getAttribute('aria-pressed')).toBe('false');
    expect(page.find('like-1')?.disabled).toBe(false);
    expect(page.error()).toBe('Could not save the like');
  });

  it('Delete removes the row at once; a failure brings it back', async () => {
    const page = render();
    page.click('delete-3');
    expect(page.rows()).toBe(2);
    await page.api.call(0).reject();
    await page.refresh();
    expect(page.rows()).toBe(3);
    expect(page.error()).toBe('Could not delete the comment');
  });
});

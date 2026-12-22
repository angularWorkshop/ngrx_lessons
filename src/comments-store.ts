import { Injectable, inject, signal } from '@angular/core';

import { CommentsApi, createComments, type Comment } from './comments-api';

@Injectable({ providedIn: 'root' })
export class CommentsStore {
  private readonly api = inject(CommentsApi);

  private readonly _comments = signal<Comment[]>(createComments());
  private readonly _pending = signal<ReadonlySet<number>>(new Set());
  private readonly _error = signal<string | null>(null);

  readonly comments = this._comments.asReadonly();
  readonly error = this._error.asReadonly();

  isPending(id: number): boolean {
    return this._pending().has(id);
  }

  async like(id: number): Promise<void> {
    const comment = this._comments().find((c) => c.id === id);
    if (!comment || this.isPending(id)) return;
    const liked = !comment.likedByMe;
    const delta = liked ? 1 : -1;

    this._error.set(null);
    this.patch(id, (c) => ({ ...c, likedByMe: liked, likes: c.likes + delta }));
    this.setPending(id, true);
    try {
      await this.api.setLike(id, liked);
    } catch {
      this.patch(id, (c) => ({ ...c, likedByMe: !liked, likes: c.likes - delta }));
      this._error.set('Could not save the like');
    } finally {
      this.setPending(id, false);
    }
  }

  async remove(id: number): Promise<void> {
    const comment = this._comments().find((c) => c.id === id);
    if (!comment || this.isPending(id)) return;

    this._error.set(null);
    this._comments.update((list) => list.filter((c) => c.id !== id));
    this.setPending(id, true);
    try {
      await this.api.remove(id);
    } catch {
      this._comments.update((list) => [...list, comment].sort((a, b) => a.id - b.id));
      this._error.set('Could not delete the comment');
    } finally {
      this.setPending(id, false);
    }
  }

  private patch(id: number, change: (comment: Comment) => Comment): void {
    this._comments.update((list) => list.map((c) => (c.id === id ? change(c) : c)));
  }

  private setPending(id: number, pending: boolean): void {
    this._pending.update((ids) => {
      const next = new Set(ids);
      if (pending) next.add(id);
      else next.delete(id);
      return next;
    });
  }
}

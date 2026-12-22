import { Injectable, inject, signal } from '@angular/core';

import { CommentsApi, createComments, type Comment } from './comments-api';

/**
 * Стор обсуждения под уроком: лайки и удаление комментариев.
 *
 * TODO: изменения показываются сразу, а при ошибке сервера стор возвращает снимок всего списка.
 * Если за это время успело пройти другое действие, откат стирает и его. Двойной клик шлёт
 * два запроса, а пользователь не узнаёт, что сохранить не удалось. Правила — в задании к уроку.
 */
@Injectable({ providedIn: 'root' })
export class CommentsStore {
  private readonly api = inject(CommentsApi);

  private readonly _comments = signal<Comment[]>(createComments());
  private readonly _error = signal<string | null>(null);

  readonly comments = this._comments.asReadonly();
  readonly error = this._error.asReadonly();

  isPending(id: number): boolean {
    return false;
  }

  async like(id: number): Promise<void> {
    const snapshot = this._comments();
    const comment = snapshot.find((c) => c.id === id);
    if (!comment) return;
    const liked = !comment.likedByMe;
    this._comments.update((list) =>
      list.map((c) => (c.id === id ? { ...c, likedByMe: liked, likes: c.likes + (liked ? 1 : -1) } : c)),
    );
    try {
      await this.api.setLike(id, liked);
    } catch {
      this._comments.set(snapshot);
    }
  }

  async remove(id: number): Promise<void> {
    const snapshot = this._comments();
    this._comments.update((list) => list.filter((c) => c.id !== id));
    try {
      await this.api.remove(id);
    } catch {
      this._comments.set(snapshot);
    }
  }
}

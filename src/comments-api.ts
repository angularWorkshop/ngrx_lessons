import { Injectable } from '@angular/core';

export interface Comment {
  id: number;
  author: string;
  text: string;
  likes: number;
  likedByMe: boolean;
}

/**
 * Комментарии под уроком, с которыми открывается обсуждение. Каждый вызов возвращает новые объекты.
 */
export function createComments(): Comment[] {
  return [
    { id: 1, author: 'Mila', text: 'Great explanation of signals', likes: 4, likedByMe: false },
    { id: 2, author: 'Ivan', text: 'Why not use a BehaviorSubject?', likes: 1, likedByMe: true },
    { id: 3, author: 'Olga', text: 'The race example helped a lot', likes: 0, likedByMe: false },
  ];
}

/**
 * API обсуждения. Сервера в StackBlitz нет: ответ приходит через 700 мс,
 * а каждый четвёртый запрос падает, чтобы было видно откат.
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class CommentsApi {
  private calls = 0;

  setLike(commentId: number, liked: boolean): Promise<void> {
    return this.answer();
  }

  remove(commentId: number): Promise<void> {
    return this.answer();
  }

  private answer(): Promise<void> {
    this.calls++;
    const fail = this.calls % 4 === 0;
    return new Promise((resolve, reject) => {
      setTimeout(() => (fail ? reject(new Error('Server unavailable')) : resolve()), 700);
    });
  }
}

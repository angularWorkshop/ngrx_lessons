import { Component, inject } from '@angular/core';

import { CommentsStore } from './comments-store';

/**
 * Обсуждение под уроком.
 *
 * TODO: покажи ошибку стора, отметь лайк через aria-pressed и выключай кнопки комментария,
 * пока его запрос в полёте. Тексты и data-testid — в задании к уроку.
 */
@Component({
  selector: 'app-thread',
  template: `
    <ul>
      @for (comment of store.comments(); track comment.id) {
        <li data-testid="comment">
          <b>{{ comment.author }}</b> {{ comment.text }}
          <button [attr.data-testid]="'like-' + comment.id" (click)="store.like(comment.id)">♥ {{ comment.likes }}</button>
          <button [attr.data-testid]="'delete-' + comment.id" (click)="store.remove(comment.id)">Delete</button>
        </li>
      }
    </ul>
  `,
})
export class ThreadComponent {
  protected readonly store = inject(CommentsStore);
}

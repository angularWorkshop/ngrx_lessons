import { Component, inject } from '@angular/core';

import { CommentsStore } from './comments-store';

@Component({
  selector: 'app-thread',
  template: `
    @if (store.error(); as error) {
      <p data-testid="error">{{ error }}</p>
    }
    <ul>
      @for (comment of store.comments(); track comment.id) {
        <li data-testid="comment">
          <b>{{ comment.author }}</b> {{ comment.text }}
          <button
            [attr.data-testid]="'like-' + comment.id"
            [attr.aria-pressed]="comment.likedByMe"
            [disabled]="store.isPending(comment.id)"
            (click)="store.like(comment.id)"
          >
            ♥ {{ comment.likes }}
          </button>
          <button
            [attr.data-testid]="'delete-' + comment.id"
            [disabled]="store.isPending(comment.id)"
            (click)="store.remove(comment.id)"
          >
            Delete
          </button>
        </li>
      }
    </ul>
  `,
})
export class ThreadComponent {
  protected readonly store = inject(CommentsStore);
}

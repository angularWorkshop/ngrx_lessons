import { Component, inject } from '@angular/core';

import { LessonStore } from './lesson-store';

/**
 * Страница урока: три кнопки переключают урок, «Refresh» загружает открытый урок заново.
 *
 * Этот файл менять не нужно.
 */
@Component({
  selector: 'app-lesson-page',
  template: `
    <nav>
      @for (id of lessonIds; track id) {
        <button type="button" [attr.data-testid]="'open-' + id" (click)="store.open(id)">Lesson {{ id }}</button>
      }
    </nav>
    <button type="button" data-testid="refresh" (click)="store.refresh()">Refresh</button>
    @if (store.loading()) {
      <p data-testid="loading">Loading…</p>
    }
    @if (store.error(); as error) {
      <p data-testid="error">Failed to load: {{ error }}</p>
    }
    @if (store.lesson(); as lesson) {
      <h2 data-testid="title">{{ lesson.title }}</h2>
      <p>{{ lesson.minutes }} min</p>
    }
  `,
})
export class LessonPageComponent {
  protected readonly store = inject(LessonStore);
  protected readonly lessonIds = [1, 2, 3];
}

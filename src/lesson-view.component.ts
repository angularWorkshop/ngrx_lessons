import { Component, computed, signal } from '@angular/core';

import { LESSONS } from './lessons';

/**
 * Открытый урок справа.
 *
 * TODO: компонент сам помнит, какой урок открыт и какие пройдены. Список слева об этом не знает,
 * а после пересоздания компонента всё начинается с первого урока.
 */
@Component({
  selector: 'app-lesson-view',
  template: `
    @if (lesson(); as lesson) {
      <h2 data-testid="lesson-title">{{ lesson.title }}</h2>
      <button data-testid="complete" (click)="toggleComplete(lesson.id)">
        {{ completedIds().includes(lesson.id) ? 'Completed' : 'Mark as complete' }}
      </button>
      <button data-testid="next" [disabled]="isLast()" (click)="next()">Next lesson</button>
    }
  `,
})
export class LessonViewComponent {
  private readonly currentIndex = signal(0);
  private readonly completedIds = signal<number[]>([]);

  protected readonly lesson = computed(() => LESSONS[this.currentIndex()] ?? null);
  protected readonly isLast = computed(() => this.currentIndex() === LESSONS.length - 1);

  protected toggleComplete(id: number): void {
    this.completedIds.update((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  }

  protected next(): void {
    if (!this.isLast()) this.currentIndex.update((index) => index + 1);
  }
}

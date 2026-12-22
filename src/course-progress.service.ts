import { Injectable, computed, signal } from '@angular/core';

import { LESSONS, type Lesson } from './lessons';

@Injectable({ providedIn: 'root' })
export class CourseProgressService {
  readonly lessons: readonly Lesson[] = LESSONS;

  private readonly _currentId = signal(LESSONS[0]?.id ?? 0);
  private readonly _completedIds = signal<readonly number[]>([]);

  readonly currentId = this._currentId.asReadonly();
  readonly completedIds = this._completedIds.asReadonly();

  readonly currentLesson = computed(() => this.lessons.find((lesson) => lesson.id === this._currentId()) ?? null);
  readonly completedCount = computed(() => this._completedIds().length);
  readonly isLast = computed(() => this.lessons.at(-1)?.id === this._currentId());

  isCompleted(id: number): boolean {
    return this._completedIds().includes(id);
  }

  select(id: number): void {
    if (this.lessons.some((lesson) => lesson.id === id)) this._currentId.set(id);
  }

  toggleComplete(id: number): void {
    this._completedIds.update((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  }

  next(): void {
    const index = this.lessons.findIndex((lesson) => lesson.id === this._currentId());
    const next = this.lessons[index + 1];
    if (next) this._currentId.set(next.id);
  }
}

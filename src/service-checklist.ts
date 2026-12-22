import { Injectable, computed, signal } from '@angular/core';

import { LESSONS, filterLessons, toggleLesson, type Checklist, type Lesson, type LessonFilter } from './checklist';

/**
 * Реализация 1: сервис-стор из S02. Готова, это образец поведения.
 *
 * Этот файл менять не нужно.
 */
@Injectable()
export class ServiceChecklist implements Checklist {
  private readonly _lessons = signal<Lesson[]>(LESSONS);
  private readonly _filter = signal<LessonFilter>('all');

  readonly lessons = this._lessons.asReadonly();
  readonly filter = this._filter.asReadonly();
  readonly visible = computed(() => filterLessons(this._lessons(), this._filter()));
  readonly remaining = computed(() => this._lessons().filter((lesson) => !lesson.done).length);

  toggle(id: number): void {
    this._lessons.update((lessons) => toggleLesson(lessons, id));
  }

  setFilter(filter: LessonFilter): void {
    this._filter.set(filter);
  }
}

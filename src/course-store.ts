import { Injectable, inject, signal } from '@angular/core';

import { LessonsApi, type CourseId, type Lesson } from './lessons-api';

/**
 * Стор страницы курса: выбранный курс и его уроки.
 *
 * TODO: каждый компонент сам вызывает load(), поэтому на одну страницу уходит два запроса.
 * Старый ответ может перезаписать новый курс, ошибка роняет загрузку, а наружу открыт
 * записываемый сигнал. Собери поток «курс → запрос» один раз в сторе и отдай его сигналом.
 * Правила — в задании к уроку.
 */
@Injectable({ providedIn: 'root' })
export class CourseStore {
  private readonly api = inject(LessonsApi);

  private readonly _courseId = signal<CourseId>('angular');

  readonly courseId = this._courseId.asReadonly();
  readonly lessons = signal<Lesson[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  load(): void {
    this.loading.set(true);
    this.api.lessons(this._courseId()).subscribe((lessons) => {
      this.lessons.set(lessons);
      this.loading.set(false);
    });
  }

  selectCourse(courseId: CourseId): void {
    this._courseId.set(courseId);
    this.load();
  }
}

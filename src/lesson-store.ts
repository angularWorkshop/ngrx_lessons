import { Injectable, computed, inject, resource, signal } from '@angular/core';

import { LessonsApi } from './lessons-api';

export const LESSON_TTL_MS = 60_000;

/**
 * Стор страницы урока.
 *
 * TODO: каждый переход между уроками заново грузит урок с сервера. Добавь кэш со временем
 * жизни LESSON_TTL_MS (TtlCache из ./ttl-cache) и ручной сброс: refresh() и invalidate(id)
 * должны получать свежие данные, даже если в кэше что-то есть.
 */
@Injectable({ providedIn: 'root' })
export class LessonStore {
  private readonly api = inject(LessonsApi);

  private readonly _lessonId = signal<number | null>(null);
  readonly lessonId = this._lessonId.asReadonly();

  private readonly lessonResource = resource({
    params: () => this._lessonId() ?? undefined,
    loader: ({ params: id, abortSignal }) => this.api.lesson(id, abortSignal),
  });

  readonly lesson = computed(() => (this.lessonResource.hasValue() ? this.lessonResource.value() : null));
  readonly loading = computed(() => this.lessonResource.isLoading());
  readonly error = computed(() =>
    this.lessonResource.status() === 'error' ? (this.lessonResource.error()?.message ?? 'Unknown error') : null,
  );

  open(id: number): void {
    this._lessonId.set(id);
  }

  invalidate(id: number): void {}

  refresh(): void {}
}

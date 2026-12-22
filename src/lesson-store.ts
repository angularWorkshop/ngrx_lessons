import { Injectable, computed, inject, resource, signal } from '@angular/core';

import { LessonsApi, type Lesson } from './lessons-api';
import { TtlCache } from './ttl-cache';

export const LESSON_TTL_MS = 60_000;

@Injectable({ providedIn: 'root' })
export class LessonStore {
  private readonly api = inject(LessonsApi);
  private readonly cache = new TtlCache<number, Lesson>(LESSON_TTL_MS);

  private readonly _lessonId = signal<number | null>(null);
  readonly lessonId = this._lessonId.asReadonly();

  private readonly lessonResource = resource({
    params: () => this._lessonId() ?? undefined,
    loader: async ({ params: id, abortSignal }) => {
      const cached = this.cache.get(id);
      if (cached) return cached;
      const lesson = await this.api.lesson(id, abortSignal);
      this.cache.set(id, lesson);
      return lesson;
    },
  });

  readonly lesson = computed(() => (this.lessonResource.hasValue() ? this.lessonResource.value() : null));
  readonly loading = computed(() => this.lessonResource.isLoading());
  readonly error = computed(() =>
    this.lessonResource.status() === 'error' ? (this.lessonResource.error()?.message ?? 'Unknown error') : null,
  );

  open(id: number): void {
    this._lessonId.set(id);
  }

  invalidate(id: number): void {
    this.cache.invalidate(id);
    if (id === this._lessonId()) this.lessonResource.reload();
  }

  refresh(): void {
    const id = this._lessonId();
    if (id !== null) this.invalidate(id);
  }
}

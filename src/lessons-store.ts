import { Injectable, computed, inject, resource, signal } from '@angular/core';

import { LessonsApi } from './lessons-api';

@Injectable({ providedIn: 'root' })
export class LessonsStore {
  private readonly api = inject(LessonsApi);

  private readonly lessonsResource = resource({
    loader: ({ abortSignal }) => this.api.list(abortSignal),
  });

  private readonly _savingIds = signal<readonly number[]>([]);
  private readonly _saveError = signal<string | null>(null);
  private listIsStale = false;

  readonly lessons = computed(() => (this.lessonsResource.hasValue() ? this.lessonsResource.value() : []));
  readonly loading = computed(() => this.lessonsResource.isLoading());
  readonly savingIds = this._savingIds.asReadonly();
  readonly saveError = this._saveError.asReadonly();

  isSaving(id: number): boolean {
    return this._savingIds().includes(id);
  }

  async rename(id: number, title: string): Promise<void> {
    const text = title.trim();
    const current = this.lessons().find((lesson) => lesson.id === id);
    if (!current || !text || text === current.title) return;

    const previousTitle = current.title;
    this.setTitle(id, text);
    this._savingIds.update((ids) => [...ids, id]);
    this._saveError.set(null);

    try {
      await this.api.rename(id, text);
      this.listIsStale = true;
    } catch (error) {
      this.setTitle(id, previousTitle);
      this._saveError.set(error instanceof Error ? error.message : String(error));
    } finally {
      this._savingIds.update((ids) => ids.filter((savingId) => savingId !== id));
      if (this._savingIds().length === 0 && this.listIsStale) {
        this.listIsStale = false;
        this.lessonsResource.reload();
      }
    }
  }

  private setTitle(id: number, title: string): void {
    this.lessonsResource.update((lessons) =>
      lessons?.map((lesson) => (lesson.id === id ? { ...lesson, title } : lesson)),
    );
  }
}

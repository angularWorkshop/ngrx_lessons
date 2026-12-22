import { Injectable, computed, inject, resource, signal } from '@angular/core';

import { LessonsApi } from './lessons-api';

/**
 * Стор редактора уроков: список с сервера и переименование.
 *
 * TODO: сейчас rename только отправляет запрос, а список на экране не меняется до перезагрузки
 * страницы. Покажи новое название сразу, откати его при ошибке, отметь сохраняемые уроки
 * и после удачных сохранений загрузи список с сервера заново. Правила — в задании.
 */
@Injectable({ providedIn: 'root' })
export class LessonsStore {
  private readonly api = inject(LessonsApi);

  private readonly lessonsResource = resource({
    loader: ({ abortSignal }) => this.api.list(abortSignal),
  });

  private readonly _savingIds = signal<readonly number[]>([]);
  private readonly _saveError = signal<string | null>(null);

  readonly lessons = computed(() => (this.lessonsResource.hasValue() ? this.lessonsResource.value() : []));
  readonly loading = computed(() => this.lessonsResource.isLoading());
  readonly savingIds = this._savingIds.asReadonly();
  readonly saveError = this._saveError.asReadonly();

  isSaving(id: number): boolean {
    return false;
  }

  async rename(id: number, title: string): Promise<void> {
    await this.api.rename(id, title);
  }
}

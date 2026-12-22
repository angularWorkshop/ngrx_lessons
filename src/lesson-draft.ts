import { Injectable, computed, inject, signal } from '@angular/core';

import { LessonsApi, type LessonText } from './lesson-text';

const EMPTY: LessonText = { title: '', body: '' };

/**
 * Черновик урока: сохранённый текст и то, что автор успел поменять.
 *
 * TODO: dirty всегда false, а save не помнит, что сохранилось. Считай черновик изменённым,
 * пока он отличается от сохранённого текста, и доведи save до конца: saving, ошибка,
 * новый сохранённый текст. Правила — в задании.
 */
@Injectable()
export class LessonDraft {
  private readonly api = inject(LessonsApi);

  private readonly _saved = signal<LessonText>(EMPTY);
  private readonly _draft = signal<LessonText>(EMPTY);
  private readonly _saving = signal(false);
  private readonly _saveError = signal<string | null>(null);

  readonly saved = this._saved.asReadonly();
  readonly draft = this._draft.asReadonly();
  readonly saving = this._saving.asReadonly();
  readonly saveError = this._saveError.asReadonly();

  readonly dirty = computed(() => false);

  load(text: LessonText): void {
    this._saved.set(text);
    this._draft.set(text);
  }

  edit(patch: Partial<LessonText>): void {
    this._draft.update((draft) => ({ ...draft, ...patch }));
  }

  discard(): void {
    this._draft.set(this._saved());
  }

  async save(): Promise<void> {
    await this.api.save(this._draft());
  }
}

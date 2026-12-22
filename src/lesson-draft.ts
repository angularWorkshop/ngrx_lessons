import { Injectable, computed, inject, signal } from '@angular/core';

import { LessonsApi, type LessonText } from './lesson-text';

const EMPTY: LessonText = { title: '', body: '' };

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

  readonly dirty = computed(() => {
    const draft = this._draft();
    const saved = this._saved();
    return draft.title !== saved.title || draft.body !== saved.body;
  });

  load(text: LessonText): void {
    this._saved.set(text);
    this._draft.set(text);
    this._saveError.set(null);
  }

  edit(patch: Partial<LessonText>): void {
    this._draft.update((draft) => ({ ...draft, ...patch }));
  }

  discard(): void {
    this._draft.set(this._saved());
  }

  async save(): Promise<void> {
    if (!this.dirty() || this._saving()) return;
    const sent = this._draft();
    this._saving.set(true);
    this._saveError.set(null);
    try {
      await this.api.save(sent);
      this._saved.set(sent);
    } catch (error) {
      this._saveError.set(error instanceof Error ? error.message : String(error));
    } finally {
      this._saving.set(false);
    }
  }
}

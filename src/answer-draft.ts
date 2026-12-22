import { Injectable, computed, inject, signal } from '@angular/core';

import { AnswersApi } from './answers-api';

export const AUTOSAVE_DELAY_MS = 1000;

export type SaveStatus = 'saved' | 'pending' | 'saving' | 'error';

/**
 * Черновик ответа на домашнее задание с автосохранением.
 *
 * TODO: сейчас каждое нажатие клавиши сразу уходит на сервер, а запросы идут параллельно.
 * Сохраняй через AUTOSAVE_DELAY_MS после последней правки, не запускай второе сохранение,
 * пока идёт первое, и не теряй правки при закрытии редактора. Правила — в задании.
 */
@Injectable()
export class AnswerDraft {
  private readonly api = inject(AnswersApi);

  private readonly _text = signal('');
  private readonly _savedText = signal('');
  private readonly _saving = signal(false);
  private readonly _saveError = signal<string | null>(null);

  readonly text = this._text.asReadonly();
  readonly savedText = this._savedText.asReadonly();
  readonly saveError = this._saveError.asReadonly();
  readonly dirty = computed(() => this._text() !== this._savedText());

  readonly status = computed<SaveStatus>(() => {
    if (this._saving()) return 'saving';
    if (this._saveError()) return 'error';
    return this.dirty() ? 'pending' : 'saved';
  });

  load(text: string): void {
    this._text.set(text);
    this._savedText.set(text);
  }

  edit(text: string): void {
    this._text.set(text);
    void this.save();
  }

  saveNow(): Promise<void> {
    return this.save();
  }

  private async save(): Promise<void> {
    this._saving.set(true);
    try {
      await this.api.save(this._text());
      this._savedText.set(this._text());
    } catch (error) {
      this._saveError.set(error instanceof Error ? error.message : String(error));
    } finally {
      this._saving.set(false);
    }
  }
}

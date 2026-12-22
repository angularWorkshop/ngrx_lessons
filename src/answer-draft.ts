import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';

import { AnswersApi } from './answers-api';

export const AUTOSAVE_DELAY_MS = 1000;

export type SaveStatus = 'saved' | 'pending' | 'saving' | 'error';

@Injectable()
export class AnswerDraft {
  private readonly api = inject(AnswersApi);

  private readonly _text = signal('');
  private readonly _savedText = signal('');
  private readonly _saving = signal(false);
  private readonly _saveError = signal<string | null>(null);

  private timer: ReturnType<typeof setTimeout> | undefined;
  private saveAgain = false;

  readonly text = this._text.asReadonly();
  readonly savedText = this._savedText.asReadonly();
  readonly saveError = this._saveError.asReadonly();
  readonly dirty = computed(() => this._text() !== this._savedText());

  readonly status = computed<SaveStatus>(() => {
    if (this._saving()) return 'saving';
    if (this._saveError()) return 'error';
    return this.dirty() ? 'pending' : 'saved';
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      if (this.dirty()) void this.saveNow();
    });
  }

  load(text: string): void {
    this._text.set(text);
    this._savedText.set(text);
  }

  edit(text: string): void {
    this._text.set(text);
    this._saveError.set(null);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.save(), AUTOSAVE_DELAY_MS);
  }

  saveNow(): Promise<void> {
    clearTimeout(this.timer);
    return this.save();
  }

  private async save(): Promise<void> {
    this.timer = undefined;
    if (this._saving()) {
      this.saveAgain = true;
      return;
    }
    if (!this.dirty()) return;

    const sent = this._text();
    this._saving.set(true);
    try {
      await this.api.save(sent);
      this._savedText.set(sent);
    } catch (error) {
      this._saveError.set(error instanceof Error ? error.message : String(error));
    } finally {
      this._saving.set(false);
    }

    if (this.saveAgain) {
      this.saveAgain = false;
      await this.save();
    }
  }
}

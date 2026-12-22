import { Component, Input, inject } from '@angular/core';

import { AnswerDraft } from './answer-draft';

/**
 * Редактор ответа. Текст приходит во вход answer.
 *
 * TODO: строка статуса показывает только «Saving…». Покажи все четыре состояния черновика
 * и выключи «Save now», когда сохранять нечего. Тексты — в задании.
 */
@Component({
  selector: 'app-answer-editor',
  providers: [AnswerDraft],
  template: `
    <textarea aria-label="Answer" [value]="draft.text()" (input)="draft.edit($any($event.target).value)"></textarea>
    <p data-testid="status">
      @if (draft.status() === 'saving') {
        Saving…
      }
    </p>
    <button type="button" data-testid="save-now" (click)="draft.saveNow()">Save now</button>
  `,
})
export class AnswerEditorComponent {
  protected readonly draft = inject(AnswerDraft);

  @Input()
  set answer(value: string | undefined) {
    this.draft.load(value ?? '');
  }
}

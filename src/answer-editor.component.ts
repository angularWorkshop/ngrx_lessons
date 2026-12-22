import { Component, Input, inject } from '@angular/core';

import { AnswerDraft } from './answer-draft';

@Component({
  selector: 'app-answer-editor',
  providers: [AnswerDraft],
  template: `
    <textarea aria-label="Answer" [value]="draft.text()" (input)="draft.edit($any($event.target).value)"></textarea>
    <p data-testid="status">
      @switch (draft.status()) {
        @case ('pending') { Unsaved changes… }
        @case ('saving') { Saving… }
        @case ('error') { Could not save: {{ draft.saveError() }} }
        @default { All changes saved }
      }
    </p>
    <button type="button" data-testid="save-now" [disabled]="!draft.dirty()" (click)="draft.saveNow()">Save now</button>
  `,
})
export class AnswerEditorComponent {
  protected readonly draft = inject(AnswerDraft);

  @Input()
  set answer(value: string | undefined) {
    this.draft.load(value ?? '');
  }
}

import { Component, HostListener, Input, inject } from '@angular/core';

import { LessonDraft } from './lesson-draft';
import type { LessonText } from './lesson-text';
import type { HasUnsavedChanges } from './unsaved-changes.guard';

@Component({
  selector: 'app-lesson-editor',
  providers: [LessonDraft],
  template: `
    <input
      aria-label="Title"
      [value]="store.draft().title"
      (input)="store.edit({ title: $any($event.target).value })"
    />
    <textarea aria-label="Body" [value]="store.draft().body" (input)="store.edit({ body: $any($event.target).value })"></textarea>
    @if (store.dirty()) {
      <p data-testid="unsaved">Unsaved changes</p>
    }
    @if (store.saveError(); as error) {
      <p data-testid="save-error">Could not save: {{ error }}</p>
    }
    <button type="button" data-testid="save" [disabled]="!store.dirty() || store.saving()" (click)="store.save()">
      Save
    </button>
    <button type="button" data-testid="discard" [disabled]="!store.dirty()" (click)="store.discard()">Discard</button>
  `,
})
export class LessonEditorComponent implements HasUnsavedChanges {
  protected readonly store = inject(LessonDraft);

  @Input()
  set lesson(value: LessonText | undefined) {
    if (value) this.store.load(value);
  }

  hasUnsavedChanges(): boolean {
    return this.store.dirty();
  }

  @HostListener('window:beforeunload', ['$event'])
  protected warnBeforeUnload(event: BeforeUnloadEvent): void {
    if (this.store.dirty()) event.preventDefault();
  }
}
